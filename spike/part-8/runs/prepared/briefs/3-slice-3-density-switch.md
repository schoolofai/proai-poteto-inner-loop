# Brief: Slice 3: Density switch

model: claude-opus-5-5-high

You are one worker in a 3-worker swarm. Implement ONE toolbar feature in a small React 19 + Vite + TypeScript app ("Harbor Desk", a folder sidebar + toolbar).

## Your workspace (isolated)
- Work ONLY in: ~/harbor-desk-wt/density (git worktree, branch `feat/density`, created from `swarm-base` at SHA b9c4d84fe805a7bb5b7d565f57c93005f56915f6). node_modules is already installed there.
- Do NOT touch ~/harbor-desk or any other worktree. There is no git remote: commit on your branch, never push.
- Dev server port for you: 5183 (`npx vite --port 5183 --strictPort`). Kill it when done.

## Feature: "Density" switch (Comfortable / Compact) in the toolbar
- A segmented switch in the toolbar (`<header className="toolbar">` in src/App.tsx) with two options, "Comfortable" and "Compact"; the selected option is highlighted (`is-active` + `aria-pressed`, exactly like src/ViewToggle.tsx, which is the model to follow: `role="group"`, `aria-label="Density"`).
- The toolbar already has a single "Compact" toggle button driving the `compact` state that adds the `compact` class to `<main className="panel">`. The agreed interpretation: the Density switch REPLACES that toggle button and drives the same panel `compact` class (Comfortable = no compact class, default; Compact = `panel compact`). Remove the old toggle button and its now-unused CSS only if nothing else uses it; keep the panel compact styling. State this in your report.
- The existing test 'toolbar classes follow each interaction immediately in both directions' in src/visualState.test.tsx clicks a button named "Compact" and expects it to toggle aria-pressed on/off. Since the new switch also has a "Compact" option (which does not toggle off on a second click), update that test minimally so it covers the Density switch's real behaviour (Compact selects compact + panel class; Comfortable restores) while keeping the Priority only coverage intact. Also add the Density initial highlight (Comfortable is-active) to the initial-state test or a new test.

## Repo conventions you MUST follow (read these files first)
- AGENTS.md, CONTRIBUTING.md, .oxlintrc.json, src/App.tsx, src/ViewToggle.tsx, src/styles.css, src/visualState.test.tsx.
- Visual classes are derived from React props/state in JSX `className`; never touch DOM `classList` (oxlint bans it). Follow the existing pattern: `className={x ? 'name is-active' : 'name'}`, `aria-pressed`, `type="button"`, a `data-testid`.
- Put the switch in its own file (e.g. src/DensityToggle.tsx) mirroring ViewToggle.tsx. Keep changes tight; do not refactor unrelated code. If a file would exceed 500 lines, put logic in a utility file and import it.
- Add styles in src/styles.css alongside the existing view-toggle rules.
- Comments: only where they state a constraint the code cannot show; match the repo's sparse comment density.

## Verify
1. `npm run check` (lint + tests + build) must pass. Capture the tail of the output.
2. User-level check in the running app: start the dev server on port 5183, then drive it with headless Chrome (`/usr/bin/google-chrome --headless=new --remote-debugging-port=<free port>`) via the Chrome DevTools Protocol from a throwaway Node 24 script (built-in WebSocket/fetch) placed OUTSIDE the repo, e.g. /tmp/density-e2e/. Do NOT add dependencies to package.json. In the real page: confirm Comfortable is highlighted initially and the panel has no compact class; click Compact and confirm Compact is highlighted, Comfortable is not, and `main.panel` has `compact` (and the computed padding/spacing actually changes); click Comfortable and confirm it reverts. Save screenshots to /tmp/density-e2e/ (comfortable, compact, back).
3. Commit on `feat/density` with a clear message. `git status` must be clean afterwards (no stray files in the repo; dist/ is gitignored).

## Report (final message)
Start with `PASS`, `ISSUES`, or `BLOCKED`. Include: branch name, commit SHA, base SHA b9c4d84, files changed (`git diff --stat swarm-base`), the `npm run check` result summary (test count, lint, build), the user-level check method and observed results with screenshot paths, and any assumptions. If you can prove defects, report ISSUES and list every one, not just the first.