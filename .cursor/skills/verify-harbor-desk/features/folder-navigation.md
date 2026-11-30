# Folder navigation

The `Folders` sidebar lets a user switch between Inbox, Sent, and Drafts. The selected folder is highlighted and marked as the current page, and the main panel's heading and unread sentence follow the selection.

## Sub-features

- `nav-initial` loads with Inbox highlighted and current, with heading `Inbox` and `3 unread in this folder.`
- `nav-select` highlights the clicked folder, un-highlights the previous one, and updates the heading.
- `nav-unread-copy` shows `N unread in this folder.` or `No unread messages.` for the selected folder.
- `nav-return` moves the selection back to a previously selected folder.

## How to get to it (user POV)

- Click a folder button in the left sidebar (`Inbox`, `Sent`, `Drafts`).
- Press Tab to reach a folder button, then Enter or Space.

## Driving it with drive.py

Preconditions:

- Baseline state after `$D goto /`.

- **Initial state.** Load the app. Run `$D inspect --testid folder-inbox --style background-color --expect-class is-active --expect-attr aria-current=page`. Exit 0, background `rgb(47, 111, 173)`. Run `$D inspect --testid folder-sent --style background-color --expect-no-class is-active --expect-attr aria-current=`. Background `rgba(0, 0, 0, 0)`.
- **Initial copy.** Run `$D inspect --role heading --name Inbox` and `$D snapshot --path folder-navigation/initial.aria.yml`. The snapshot has `heading "Inbox"` and the paragraph `3 unread in this folder.`
- **Select Sent.** Click `Sent`. Run `$D click --testid folder-sent`, then `$D inspect --testid folder-sent --style background-color --expect-class is-active --expect-attr aria-current=page` and `$D inspect --testid folder-inbox --expect-no-class is-active --expect-attr aria-current=`. Both exit 0.
- **Zero-unread copy.** Run `$D snapshot --path folder-navigation/sent.aria.yml`. It shows `heading "Sent"` and `No unread messages.`
- **Select Drafts.** Run `$D click --testid folder-drafts`, then `$D inspect --testid folder-drafts --expect-class is-active`. The snapshot shows `heading "Drafts"` and `1 unread in this folder.`
- **Return to Inbox.** Run `$D click --testid folder-inbox`, then `$D inspect --testid folder-inbox --expect-class is-active` and `$D inspect --testid folder-drafts --expect-no-class is-active`. Both exit 0.
- **Keyboard entry.** Run `$D goto /`, then `$D click --role searchbox --name "Search this folder"` and `$D press --key Shift+Tab`. `$D inspect --testid folder-drafts` reports `"focused": true` (Drafts is the last folder, directly before the search field). Run `$D press --key Enter`. Drafts becomes active.
- **Proof.** Run `$D screenshot --path folder-navigation/final.png` with a folder other than Inbox selected. The highlighted sidebar row and the heading agree.

## Gotchas

- Folder accessible names include the badge count (`Inbox 3`, `Drafts 1`) and change when counts change. Use the `folder-<id>` test ids.
- Selecting a folder doesn't clear the search, `Priority only`, `Compact`, or view state. Reload before a clean recipe.
- `aria-current` is absent, not `false`, on unselected folders. Assert it with `--expect-attr aria-current=`.
