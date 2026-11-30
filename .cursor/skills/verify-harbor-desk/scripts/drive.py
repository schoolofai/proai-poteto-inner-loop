#!/usr/bin/env python3
"""Drive the Harbor Desk page held open by a verification run's Chrome.

Usage: drive.py <run-id> <command> [options]

Every command reattaches over CDP to the same tab, so in-memory app state
persists between commands until `goto` reloads the page.
"""
import argparse
import datetime
import json
import os
import sys
from pathlib import Path

from playwright.sync_api import Error as PlaywrightError
from playwright.sync_api import sync_playwright

ROOT = Path(os.environ.get("VERIFY_HD_ROOT", "/tmp/verify-harbor-desk"))


def load_env(run):
    env_file = ROOT / "runs" / run / "env"
    if not env_file.exists():
        sys.exit(f"no such run: {env_file} missing")
    return dict(line.split("=", 1) for line in env_file.read_text().splitlines() if "=" in line)


def add_locator_args(p):
    p.add_argument("--role", help="ARIA role, e.g. button, searchbox, navigation, status, heading")
    p.add_argument("--name", help="exact accessible name (used with --role)")
    p.add_argument("--testid", help="data-testid value")
    p.add_argument("--within", metavar="TESTID", help="scope the lookup inside this data-testid")


def locate(page, args):
    scope = page.get_by_test_id(args.within) if args.within else page
    if args.testid:
        return scope.get_by_test_id(args.testid)
    if args.role:
        if args.name is None:
            return scope.get_by_role(args.role)
        return scope.get_by_role(args.role, name=args.name, exact=True)
    sys.exit("give --role [--name] or --testid")


def evidence_path(env, raw, default):
    path = Path(raw or default)
    if not path.is_absolute():
        path = Path(env["EVIDENCE"]) / path
    path.parent.mkdir(parents=True, exist_ok=True)
    return path


def describe(loc, styles):
    count = loc.count()
    if count != 1:
        return {"count": count}
    info = loc.evaluate(
        """(el, styles) => {
            const cs = getComputedStyle(el);
            const attr = (n) => el.getAttribute(n);
            return {
              count: 1,
              tag: el.tagName.toLowerCase(),
              text: el.textContent,
              value: el.matches('input, textarea') ? el.value : undefined,
              class: attr('class'),
              ariaPressed: attr('aria-pressed'),
              ariaCurrent: attr('aria-current'),
              focused: document.activeElement === el,
              styles: Object.fromEntries(styles.map((s) => [s, cs.getPropertyValue(s)])),
            };
        }""",
        styles,
    )
    return {k: v for k, v in info.items() if v is not None}


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("run")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("goto", help="load the app (fresh in-memory state)")
    p.add_argument("path", nargs="?", default="/")

    p = sub.add_parser("click", help="click one element like a user")
    add_locator_args(p)

    p = sub.add_parser("fill", help="type into a field (replaces its value)")
    add_locator_args(p)
    p.add_argument("--value", required=True)

    p = sub.add_parser("press", help="press a key on the focused element")
    p.add_argument("--key", required=True)

    p = sub.add_parser("inspect", help="print state of one element; optional expectations exit 1 on mismatch")
    add_locator_args(p)
    p.add_argument("--style", action="append", default=[], help="computed style property to report")
    p.add_argument("--expect-class", action="append", default=[])
    p.add_argument("--expect-no-class", action="append", default=[])
    p.add_argument("--expect-text", help="exact textContent")
    p.add_argument("--expect-attr", action="append", default=[], metavar="NAME=VALUE",
                   help="attribute equality; use NAME= to require the attribute be absent")

    p = sub.add_parser("snapshot", help="ARIA snapshot of the page")
    p.add_argument("--path", help="file (relative paths go under the run's evidence dir)")

    p = sub.add_parser("screenshot", help="PNG of the viewport")
    p.add_argument("--path", help="file (relative paths go under the run's evidence dir)")

    sub.add_parser("doctor", help="read-only: tab is on the app and the sidebar rendered")

    args = parser.parse_args()
    env = load_env(args.run)
    result, code = {}, 0

    with sync_playwright() as pw:
        browser = pw.chromium.connect_over_cdp(f"http://127.0.0.1:{env['CDP_PORT']}")
        context = browser.contexts[0]
        page = context.pages[0] if context.pages else context.new_page()

        if args.cmd == "doctor":
            if not page.url.startswith(env["APP_URL"]):
                print(f"FAIL tab is at {page.url}, not {env['APP_URL']} (run: drive.py {args.run} goto /)", file=sys.stderr)
                return 1
            if page.get_by_role("navigation", name="Folders").count() != 1:
                print("FAIL Folders sidebar not rendered", file=sys.stderr)
                return 1
            print(f"ok   page renders Harbor Desk at {page.url}")
            return 0

        if args.cmd in ("goto", "click", "fill"):
            try:
                if args.cmd == "goto":
                    page.goto(env["APP_URL"].rstrip("/") + args.path, wait_until="load")
                    page.get_by_role("navigation", name="Folders").wait_for(timeout=10000)
                    result = {"url": page.url, "title": page.title()}
                elif args.cmd == "click":
                    loc = locate(page, args)
                    loc.click(timeout=5000)
                    result = {"clicked": describe(loc, [])}
                else:
                    loc = locate(page, args)
                    loc.fill(args.value, timeout=5000)
                    result = {"filled": describe(loc, [])}
            except PlaywrightError as err:
                lines = str(err).splitlines()
                blockers = sorted({line.strip() for line in lines if "intercepts pointer events" in line})
                result = {"error": lines[0], "blockers": blockers}
                code = 1
        elif args.cmd == "press":
            page.keyboard.press(args.key)
            result = {"pressed": args.key}
        elif args.cmd == "inspect":
            info = describe(locate(page, args), args.style)
            failures = []
            if info["count"] != 1:
                failures.append(f"expected exactly 1 match, got {info['count']}")
            else:
                classes = (info.get("class") or "").split()
                failures += [f"missing class {c}" for c in args.expect_class if c not in classes]
                failures += [f"unexpected class {c}" for c in args.expect_no_class if c in classes]
                if args.expect_text is not None and info.get("text") != args.expect_text:
                    failures.append(f"text {info.get('text')!r} != {args.expect_text!r}")
                for pair in args.expect_attr:
                    name, want = pair.split("=", 1)
                    got = locate(page, args).get_attribute(name)
                    if (got or "") != want:
                        failures.append(f"attr {name}={got!r}, wanted {want!r}")
            result = {"element": info, "failures": failures}
            code = 1 if failures else 0
        elif args.cmd == "snapshot":
            text = page.locator("body").aria_snapshot()
            out = evidence_path(env, args.path, "snapshot.aria.yml")
            out.write_text(text + "\n")
            result = {"path": str(out), "snapshot": text}
        elif args.cmd == "screenshot":
            out = evidence_path(env, args.path, "screenshot.png")
            page.screenshot(path=str(out))
            result = {"path": str(out)}

    print(json.dumps(result, indent=2, ensure_ascii=False))
    log = Path(env["EVIDENCE"]) / "actions.jsonl"
    log.parent.mkdir(parents=True, exist_ok=True)
    with log.open("a") as fh:
        entry = {"at": datetime.datetime.now().isoformat(timespec="seconds"), "argv": sys.argv[2:], "exit": code}
        entry.update({k: v for k, v in result.items() if k != "snapshot"})
        fh.write(json.dumps(entry, ensure_ascii=False) + "\n")
    return code


if __name__ == "__main__":
    sys.exit(main())
