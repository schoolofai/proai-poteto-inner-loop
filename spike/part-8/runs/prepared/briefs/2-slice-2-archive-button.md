# Brief: Slice 2: Archive button

model: claude-opus-5-5-high

You are one worker in a 3-worker swarm. Implement ONE toolbar feature in a small React 19 + Vite + TypeScript app ("Harbor Desk", a folder sidebar + toolbar).

## Your workspace (isolated)
- Work ONLY in: ~/harbor-desk-wt/archive (git worktree, branch `feat/archive`, created from `swarm-base` at SHA b9c4d84fe805a7bb5b7d565f57c93005f56915f6). node_modules is already installed there.
- Do NOT touch ~/harbor-desk or any other worktree. There is no git remote: commit on your branch, never push.
- Dev server port for you: 5182 (`npx vite --port 5182 --strictPort`). Kill it when done.

## Feature: "Archive" button in the toolbar
- A button labelled "Archive" in the toolbar (`<header className="toolbar">` in src/App.tsx).
- The app has no message model; each folder only has an unread count (src/folders.ts: inbox 3, sent 0, drafts 1; `unread` state in App.tsx). The agreed interpretation of "moves the current folder's messages to Archive": add an `archive` folder (label "Archive", initial unread 0) to FOLDERS / FolderId so it appears in the sidebar, and clicking Archive moves the currently selected folder's unread count into Archive (Archive += current; current = 0). Archiving while Archive itself is selected should be a no-op (or the button disabled) - pick one, keep it simple, and say which.
- Shows a pressed style while active. The action is a synchronous state update, so the agreed interpretation: on click, set a React state flag that keeps `aria-pressed="true"` and the `is-active` class (matching other toolbar buttons) for a short fixed window (~600 ms), then clear it. Clear any pending timer on unmount. State these interpretations in your report.
- Check that adding a folder does not break existing tests/assumptions (e.g. tests iterating badges, `Record<FolderId, number>` initial state).

## Repo conventions you MUST follow (read these files first)
- AGENTS.md, CONTRIBUTING.md, .oxlintrc.json, src/App.tsx, src/folders.ts, src/Sidebar.tsx, src/PriorityFilter.tsx, src/styles.css, src/visualState.test.tsx.
- Visual classes are derived from React props/state in JSX `className`; never touch DOM `classList` (oxlint bans it). Follow the existing pattern: `className={x ? 'name is-active' : 'name'}`, `aria-pressed`, `type="button"`, a `data-testid`.
- Small components live in their own file in src/ (like PriorityFilter.tsx). Keep changes tight; do not refactor unrelated code. If a file would exceed 500 lines, put logic in a utility file and import it.
- Add styles in src/styles.css alongside the existing toolbar button rules.
- Add behaviour tests in src/visualState.test.tsx (or a sibling test file in the same style) covering: initial unpressed style, pressed style + aria-pressed immediately after click, cleared after the window (vitest fake timers), and counts moving (Inbox 3 -> 0, Archive 0 -> 3) with the sidebar showing the Archive folder.
- Comments: only where they state a constraint the code cannot show; match the repo's sparse comment density.

## Verify
1. `npm run check` (lint + tests + build) must pass. Capture the tail of the output.
2. User-level check in the running app: start the dev server on port 5182, then drive it with headless Chrome (`/usr/bin/google-chrome --headless=new --remote-debugging-port=<free port>`) via the Chrome DevTools Protocol from a throwaway Node 24 script (built-in WebSocket/fetch) placed OUTSIDE the repo, e.g. /tmp/archive-e2e/. Do NOT add dependencies to package.json. In the real page: confirm the Archive folder is in the sidebar, with Inbox selected click "Archive", confirm aria-pressed/is-active right after the click and cleared after the window, Inbox badge cleared, Archive badge shows 3; then select Drafts and archive again (Archive becomes 4). Save screenshots to /tmp/archive-e2e/ (before, during, after).
3. Commit on `feat/archive` with a clear message. `git status` must be clean afterwards (no stray files in the repo; dist/ is gitignored).

## Report (final message)
Start with `PASS`, `ISSUES`, or `BLOCKED`. Include: branch name, commit SHA, base SHA b9c4d84, files changed (`git diff --stat swarm-base`), the `npm run check` result summary (test count, lint, build), the user-level check method and observed results with screenshot paths, and any assumptions. If you can prove defects, report ISSUES and list every one, not just the first.