# Unread badges

Each sidebar folder shows a yellow pill with its unread count. Folders with no unread mail show an empty, transparent badge. Counts above nine read `9+`. When new mail raises a count, that badge plays a short pulse animation.

## Sub-features

- `badge-count` shows the count in a highlighted badge (Inbox `3`, Drafts `1` at baseline).
- `badge-empty` renders folders with zero unread (Sent) as an empty badge with no highlight.
- `badge-pulse` pulses a badge each time its count rises.
- `badge-cap` displays counts above 9 as `9+`.

## How to get to it (user POV)

- Look at the sidebar. Badges are always visible.
- New mail arriving raises the Inbox count. In dev builds the toolbar's dashed `Simulate new message` button stands in for incoming mail.

## Driving it with drive.py

Preconditions:

- Baseline state after `$D goto /` on the Vite dev server (doctor's dev-build check passed).

- **Baseline counts.** Run `$D inspect --testid unread-badge --within folder-inbox --style background-color --expect-text 3 --expect-class has-unread --expect-no-class pulse`. Background `rgb(244, 196, 48)`.
- **Empty badge.** Run `$D inspect --testid unread-badge --within folder-sent --style background-color --expect-text "" --expect-no-class has-unread`. Background `rgba(0, 0, 0, 0)`.
- **New mail pulses.** Click `Simulate new message`. Run `$D click --role button --name "Simulate new message"`, then `$D inspect --testid unread-badge --within folder-inbox --style animation-name --expect-text 4 --expect-class has-unread --expect-class pulse`. Animation name `badge-pulse`.
- **Pulse repeats.** Click it again and inspect again. The text reads `5` and `pulse` is still present. The badge is re-created on each rise, so the animation restarts. Capture `$D screenshot --path unread-badges/pulse.png` right after a click to catch the pulse mid-scale.
- **Cap.** Click `Simulate new message` until the Inbox count passes 9 (seven clicks from baseline). Run `$D inspect --testid unread-badge --within folder-inbox --expect-text 9+`.
- **Other folders untouched.** Run `$D inspect --testid unread-badge --within folder-drafts --expect-text 1 --expect-no-class pulse`.
- **Proof.** Run `$D snapshot --path unread-badges/final.aria.yml`. It shows `button "Inbox 9+"`.

## Gotchas

- `Simulate new message` exists only on the dev server. A preview or production build hides it, and nothing else in the UI raises a count.
- Only Inbox can be raised from the UI, and counts never go down (reading mail isn't implemented). Drafts and Sent pulses are unreachable from the UI.
- The pulse is a 600 ms CSS animation, but the `pulse` class stays on afterwards. The class proves the trigger. Only a screenshot taken immediately after the click shows the animation itself.
- The main panel's `N unread in this folder.` sentence follows the count only while Inbox is selected.
