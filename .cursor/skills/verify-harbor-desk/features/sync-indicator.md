# Sync indicator

A small pill at the top-right of the toolbar reports sync status. In the shipped app it always reads `Synced` with green styling, and it is exposed to assistive technology as a status.

## Sub-features

- `sync-online` shows `Synced` on a green pill with the `is-online` class.
- `sync-position` keeps the pill pinned to the top-right of the toolbar, vertically centered on the toolbar row.
- `sync-offline` would show `Offline` in grey. It is unreachable from the UI (see Gotchas).

## How to get to it (user POV)

- Look at the right end of the toolbar. It isn't interactive.

## Driving it with drive.py

Preconditions:

- Baseline state after `$D goto /` at the default 1280px-wide viewport.

- **Online state.** Run `$D inspect --role status --style background-color --style color --expect-text Synced --expect-class is-online`. Background `rgb(183, 228, 199)`, color `rgb(12, 74, 45)`.
- **Position.** Run `$D screenshot --path sync-indicator/toolbar.png`. The pill sits at the right end of the toolbar row, level with the other controls, and nothing overlaps it visually.
- **Stays put across state changes.** Run `$D click --role button --name Compact` and `$D click --testid folder-sent`, then repeat the online-state inspect. It is unchanged.
- **Proof.** Run `$D snapshot --path sync-indicator/final.aria.yml`. It contains `status: Synced`.

## Gotchas

- `sync-offline` is verified-unreachable: the app always renders the indicator online, and no user path makes it go offline. The offline styling is covered only by the unit test that re-renders the component with `online={false}`.
- The pill's invisible hit area reaches well beyond what you can see and blocks clicks on the `View` buttons (see [Display options](./display-options.md)). A screenshot alone won't show this. Check click reachability of nearby controls.
