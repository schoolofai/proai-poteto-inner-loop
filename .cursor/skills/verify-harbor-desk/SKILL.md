---
name: verify-harbor-desk
description: Launch and drive the real Harbor Desk web UI (Vite + React folder sidebar and toolbar) in headless Chrome to prove user-visible behavior with ARIA snapshots, screenshots, and computed styles. Use when verifying a change to Harbor Desk's sidebar, unread badges, toolbar controls, or visual-state classes in a real browser rather than jsdom.
---

# Verify Harbor Desk

Harbor Desk is a single-page Vite + React app with no backend: a `Folders` sidebar with unread badges and a toolbar (search, `Priority only`, `Compact`, `List`/`Preview` view toggle, `Synced` status). All state is in memory, so reloading the page resets it. The only surface is the browser. `npm test` runs jsdom unit tests, but those do no layout and cannot see things like one element sitting on top of another. This skill drives a real Chrome.

Each run owns one Vite dev server and one headless Chrome. Both use free ports and their own profile directory, so several runs can work side by side and none of them touches the user's own browser or dev server. Run every command from the repo root.

Requirements: Node + `npm` (the repo's `node_modules`, installed by launch if missing), `python3` with the `playwright` package (`pip install playwright`; no browser download needed), and a system Chrome or Chromium (`CHROME=/path` to override). The scripts also use `ss`, `curl`, and `setsid`.

## Launch

```bash
S=.cursor/skills/verify-harbor-desk/scripts
RUN=hd-$(date +%H%M%S)          # any unused id
$S/launch.sh "$RUN"
D="$S/drive.py $RUN"            # shorthand used by every feature recipe
```

`launch.sh` runs the repo's own `npm run dev -- --host 127.0.0.1 --port <free> --strictPort` and starts headless Chrome with remote debugging and a 1280x800 window. That gives a 1280x713 page viewport, because headless Chrome still reserves space for the window frame. It then waits for Vite's `Local:` line, for the page HTML to contain `<title>Harbor Desk</title>`, and for Chrome's CDP endpoint. It loads the app and requires the `Folders` navigation to render. It prints `READY` with `APP_URL` and `EVIDENCE` only once the app is usable. If launch fails, read `/tmp/verify-harbor-desk/runs/$RUN/*.log` and then run cleanup anyway.

The dev server is required: the `Simulate new message` control exists only in dev builds (`import.meta.env.DEV`). Don't verify against `npm run preview`.

## Doctor

```bash
$S/doctor.sh "$RUN"
```

This check is read-only. It verifies that both process groups are alive, that the app and CDP ports belong to this run's processes, and that Vite's working directory is this checkout (it prints the HEAD commit and whether `src` is dirty). It also checks that the URL serves Harbor Desk from a Vite dev server and that the tab shows the rendered `Folders` sidebar. Run it before the first drive, after any failed drive, and whenever something looks off. If doctor says the tab is somewhere else, run `$D goto /`. If any other check fails, run cleanup and launch again rather than driving a half-dead instance.

## Drive

`drive.py <run> <command>` reattaches to the run's single Chrome tab on every call. That means app state carries over between commands until `goto` reloads the page. Locate elements by `--role R --name "exact accessible name"` or `--testid T`, and narrow with `--within TESTID`.

| Command | What it does |
| --- | --- |
| `$D goto [/]` | Load the app with fresh in-memory state (Inbox selected, unread Inbox 3 / Sent 0 / Drafts 1). |
| `$D click --role button --name "Compact"` | Real mouse click (Playwright actionability checks included). Exits 1 with `error` and `blockers` if another element intercepts the click. |
| `$D fill --role searchbox --name "Search this folder" --value inv` | Types into the field. |
| `$D press --key Tab` | Key press on whatever has focus. Use it for keyboard paths. |
| `$D inspect --testid folder-sent --style background-color --expect-class is-active --expect-attr aria-current=page` | Prints JSON with the element's text, value, class, `aria-pressed`, `aria-current`, focus, and the requested computed styles. `--expect-class`, `--expect-no-class`, `--expect-text`, and `--expect-attr NAME=VALUE` make it exit 1 on a mismatch (`NAME=` means the attribute must be absent). It reads state immediately, without waiting, so a class that shows up late counts as a failure. |
| `$D snapshot --path <feature>/x.aria.yml` | ARIA snapshot of the whole page. |
| `$D screenshot --path <feature>/x.png` | Viewport PNG. |

Stable handles in this app:

- Folders: `--testid folder-inbox`, `folder-sent`, `folder-drafts`. Their accessible names include the count (`Inbox 3`), so don't locate them by name.
- Badges: `--testid unread-badge --within folder-<id>`.
- Toolbar: role `searchbox` named `Search this folder`. Buttons named `Priority only`, `Compact`, `List`, `Preview`, and `Simulate new message`. Role `status` (testid `sync-indicator`).
- Content: role `heading` with the folder name, and `--testid view-copy`.

Per-feature recipes live in [`features/`](features/README.md). Read the index first.

## Evidence

Everything for a run goes under `/tmp/verify-harbor-desk/evidence/$RUN/` (set `VERIFY_HD_ROOT` to move the whole tree). Relative `--path` values resolve there. `drive.py` appends every command it runs to `actions.jsonl`, with its argv, exit code, and resulting element state. Cleanup copies `vite.log` and `chrome.log` into `logs/`. Chrome's log includes the page's console output. Filter it to the app with `grep CONSOLE logs/chrome.log | grep "$APP_URL"`, because an installed extension also writes there.

Proof standards:

- Drive the real user path: mouse clicks and keyboard input on visible controls. Never call React internals or set classes from the page. The `Simulate new message` button is the app's own dev control for new mail, so it counts as a user path for badge behavior.
- Capture the action and the resulting state. `inspect` before and after the action, then take a `snapshot` (and a `screenshot` when layout matters) of the end state.
- Visual-state claims need the class and the computed style. A class name alone doesn't prove the CSS applies.
- A click that fails with `blockers` is a product failure on the mouse path. Don't work around it with `force`, the keyboard, or JavaScript and then report it as verified. Report the blocker. You may test the keyboard path separately and label it as the keyboard path.

## Cleanup

```bash
$S/cleanup.sh "$RUN"
```

Cleanup stops only the two process groups recorded for this run (SIGTERM, then SIGKILL), copies the logs into the evidence dir, and deletes `/tmp/verify-harbor-desk/runs/$RUN` (pid files, Chrome profile). It never touches `evidence/`. Never kill by process name: other Chrome instances and dev servers on the machine belong to the user. Run cleanup after failed iterations too, then check that `ls /tmp/verify-harbor-desk/runs` no longer lists the run.

## Helpers

All helpers are in `scripts/` and are executable. `common.sh` is sourced by the others and is not run directly.

- `launch.sh [run-id]` starts the run and waits until it is usable.
- `doctor.sh <run-id>` runs the read-only health check.
- `drive.py <run-id> <command> [...]` drives the tab and captures evidence. `drive.py <run-id> --help` lists the commands, and `drive.py <run-id> <command> --help` lists a command's flags.
- `cleanup.sh <run-id>` tears the run down and keeps the evidence.
