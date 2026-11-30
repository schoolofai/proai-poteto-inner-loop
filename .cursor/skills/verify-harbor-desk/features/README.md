# Harbor Desk verification map

This directory is the maintained source for verifying Harbor Desk's user-facing behavior. Read this index before driving the app, then use the matching feature file as the recipe.

## Baseline preconditions

- A run launched with `.cursor/skills/verify-harbor-desk/scripts/launch.sh "$RUN"` printed `READY`.
- `scripts/doctor.sh "$RUN"` passes and reports the checkout and commit under test.
- `D=".cursor/skills/verify-harbor-desk/scripts/drive.py $RUN"` is set in the shell.
- `$D goto /` has just loaded fresh state: `Inbox` selected, badges Inbox `3`, Sent empty, Drafts `1`, `List` view, no toggles pressed, empty search, `Synced` status.
- The viewport is the launch default: 1280px wide (1280x713 page from a 1280x800 window). Toolbar layout, and therefore which controls are covered by other elements, depends on width.
- Never drive an instance this run did not start.

## Driving conventions

- Start every recipe with `$D goto /`. There is no persistence, so reloading is the full reset and there is no seed data to restore.
- Prefer roles with exact accessible names. Use `data-testid` handles where names change with state (folders, badges).
- Assert each visual state with `inspect`, using `--expect-class` or `--expect-no-class` together with a `--style` that shows the CSS actually applied.
- Check every toggle in both directions, on and back off.
- Treat commands as literal. Keep quoted names unchanged.

## Proof and skip reporting

- Record the state before and after each action (`inspect` output is logged to `actions.jsonl`), then save a `snapshot` and a `screenshot` of the end state under `<feature-id>/`.
- A click that returns `blockers` is a failure of that entry point. Report the blocking element. Do not report the entry point as verified through a different one.
- Report an unreachable state with the path you tried and the missing precondition.

## Feature entry contract

Each feature file starts with an H1 and one paragraph describing the user-visible behavior. It then uses exactly four H2 sections, in order: `Sub-features`, `How to get to it (user POV)`, `Driving it with drive.py` (starting with `Preconditions:`), and `Gotchas`.

## Features

- [Folder navigation](./folder-navigation.md) covers selecting a folder from the sidebar, its active styling, and the heading and unread copy.
- [Unread badges](./unread-badges.md) covers badge counts, empty badges, the `9+` cap, and the pulse when new mail arrives.
- [Search and priority filter](./search-and-priority.md) covers the search field's focus styling and filter copy, and the `Priority only` toggle.
- [Display options](./display-options.md) covers `Compact` density and the `List`/`Preview` view toggle.
- [Sync indicator](./sync-indicator.md) covers the `Synced` status pinned to the top-right of the toolbar.
