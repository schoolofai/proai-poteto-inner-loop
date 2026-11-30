# Display options

Two toolbar controls change how the panel is presented. `Compact` toggles a denser panel. The `View` group switches between `List` and `Preview`, highlights the active option, and updates the description to `Showing a list of messages.` or `Showing the preview pane.`

## Sub-features

- `compact-toggle` sets the button pressed and highlighted, adds `compact` to the main panel, and reverses both on a second click.
- `view-preview` makes `Preview` pressed and highlighted, un-highlights `List`, and shows `Showing the preview pane.`
- `view-list` returns to `List` and `Showing a list of messages.`

## How to get to it (user POV)

- Click `Compact` in the toolbar.
- Click `List` or `Preview` in the toolbar's `View` group.
- Keyboard: Tab to any of these buttons and press Enter or Space.

## Driving it with drive.py

Preconditions:

- Baseline state after `$D goto /` at the default 1280px-wide viewport.

- **Compact on.** Run `$D click --role button --name Compact`, then `$D inspect --role button --name Compact --style background-color --expect-class is-active --expect-attr aria-pressed=true` and `$D inspect --role main --expect-class compact`.
- **Compact off.** Click again, then `$D inspect --role button --name Compact --expect-no-class is-active --expect-attr aria-pressed=false` and `$D inspect --role main --expect-no-class compact`.
- **Initial view.** Run `$D inspect --role button --name List --style background-color --expect-class is-active --expect-attr aria-pressed=true`.
- **Switch to Preview (mouse).** Run `$D click --role button --name Preview`. Expected: exit 0, then `$D inspect --role button --name Preview --expect-class is-active`, `$D inspect --role button --name List --expect-no-class is-active`, and `$D inspect --testid view-copy --expect-text "Showing the preview pane."`.
- **Back to List (mouse).** Run `$D click --role button --name List`, then `$D inspect --testid view-copy --expect-text "Showing a list of messages."`.
- **Keyboard path (label it as such).** Run `$D goto /` and `$D click --role searchbox --name "Search this folder"`, then press Tab four times (`$D press --key Tab`) until `$D inspect --role button --name Preview` reports `"focused": true`. Run `$D press --key Enter`. Preview becomes active and the description switches.
- **Proof.** Run `$D snapshot --path display-options/final.aria.yml` and `$D screenshot --path display-options/final.png`.

## Gotchas

- At 1280px wide (commit `83bcef2`) the mouse clicks on `List` and `Preview` fail. `drive.py` returns `blockers` naming `<span role="status" data-testid="sync-indicator" ...>Synced</span> intercepts pointer events`. The sync indicator's invisible `::before` area extends 160px to its left and covers the `View` group. This is a product bug, so report the mouse path as failing. Don't force the click. The keyboard path still works and must be reported separately.
- jsdom unit tests pass despite this because jsdom does no layout or hit-testing. Only a real browser catches it.
- `Compact` changes only the main panel's class. With no density CSS, the computed layout barely changes, so prove it with the `compact` class on `main` plus the pressed button styling.
