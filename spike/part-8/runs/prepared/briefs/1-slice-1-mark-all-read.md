# Brief: Slice 1: Mark all read

model: claude-opus-5-5-high

You are one worker in a 3-worker swarm. Implement ONE toolbar feature in a small React 19 + Vite + TypeScript app ("Harbor Desk", a folder sidebar + toolbar).

## Your workspace (isolated)
- Work ONLY in: ~/harbor-desk-wt/mark-all-read (git worktree, branch `feat/mark-all-read`, created from `swarm-base` at SHA b9c4d84fe805a7bb5b7d565f57c93005f56915f6). node_modules is already installed there.
- Do NOT touch ~/harbor-desk or any other worktree. There is no git remote: commit on your branch, never push.
- Dev server port for you: 5181 (`npx vite --port 5181 --strictPort`). Kill it when done.

## Feature: "Mark all read" button in the toolbar
- A button labelled "Mark all read" in the toolbar (`<header className="toolbar">` in src/App.tsx).
- Clicking it sets EVERY folder's unread count to 0 (the `unread` state in App.tsx; sidebar badges must update).
- The button shows a selected style while the action applies. The action is a synchronous state update, so the agreed interpretation: on click, set a React state flag that keeps the button's selected style (`is-active` class, matching the other toolbar buttons) for a short fixed window (~600 ms), then clear it. Clear any pending timer on unmount. State this interpretation in your report.

## Repo conventions you MUST follow (read these files first)
- AGENTS.md, CONTRIBUTING.md, .oxlintrc.json, src/App.tsx, src/PriorityFilter.tsx, src/ViewToggle.tsx, src/styles.css, src/visualState.test.tsx.
- Visual classes are derived from React props/state in JSX `className`; never touch DOM `classList` (oxlint bans it). Follow the existing pattern: `className={x ? 'name is-active' : 'name'}` plus matching aria where sensible, `type="button"`, a `data-testid`.
- Small components live in their own file in src/ (like PriorityFilter.tsx). Keep changes tight; do not refactor unrelated code. If a file would exceed 500 lines, put logic in a utility file and import it.
- Add styles in src/styles.css alongside the existing toolbar button rules.
- Add behaviour tests in src/visualState.test.tsx (or a sibling test file in the same style) covering: initial unselected style, selected style immediately after click, style cleared after the window (use vitest fake timers), and every folder badge/count going to 0.
- Comments: only where they state a constraint the code cannot show; match the repo's sparse comment density.

## Verify
1. `npm run check` (lint + tests + build) must pass. Capture the tail of the output.
2. User-level check in the running app: start the dev server on port 5181, then drive it with headless Chrome (`/usr/bin/google-chrome --headless=new --remote-debugging-port=<free port>`) via the Chrome DevTools Protocol from a throwaway Node 24 script (built-in WebSocket/fetch) placed OUTSIDE the repo, e.g. /tmp/mark-all-read-e2e/. Do NOT add dependencies to package.json. In the real page: confirm initial badges (Inbox 3, Drafts 1), click "Mark all read", confirm the button has `is-active` right after the click and loses it after the window, and all sidebar badges show no unread / the panel says "No unread messages.". Save screenshots to /tmp/mark-all-read-e2e/ (before, during, after).
3. Commit on `feat/mark-all-read` with a clear message. `git status` must be clean afterwards (no stray files in the repo; dist/ is gitignored).

## Report (final message)
Start with `PASS`, `ISSUES`, or `BLOCKED`. Include: branch name, commit SHA, base SHA b9c4d84, files changed (`git diff --stat swarm-base`), the `npm run check` result summary (test count, lint, build), the user-level check method and observed results with screenshot paths, and any assumptions. If you can prove defects, report ISSUES and list every one, not just the first.