# Brief: Slice 1: Mark all read

model: claude-opus-5-5-high

You are one worker in a 3-worker swarm. Implement ONE toolbar feature in a small React 19 + Vite + TypeScript app called Harbor Desk, verify it, commit it, and report.

## Your slice: "Mark all read" button
Add a "Mark all read" button to the toolbar (`<header className="toolbar">` in `src/App.tsx`). Clicking it sets EVERY folder's unread count to 0 (sidebar badges and the "N unread in this folder." copy must update). The button shows a selected style while the action applies.

## Where to work (strict)
- Your git worktree: `~/harbor-desk-wt/mark-all-read`, branch `feat/mark-all-read`, created from `swarm-base` at commit `dc03784`. Work ONLY in this directory. Do NOT touch `~/harbor-desk` (the main checkout) or the sibling worktrees `messy-wt/archive` and `messy-wt/density` (other workers are using them).
- `node_modules` is a symlink to the main checkout's; do not run `npm install` and do not change package.json / package-lock.json.
- Dev server port for you: 5181 (`npx vite --port 5181 --strictPort`). Chrome remote-debugging port for you: 9221. Throwaway scripts/screenshots go in `/tmp/swarm-mark-all-read/` (never inside the worktree). Kill your dev server and Chrome when done.
- There is no git remote. Do not push. Commit on your branch when done.

## Repo conventions you must follow
- Read `CONTRIBUTING.md`, `src/App.tsx`, `src/folders.ts`, `src/Sidebar.tsx`, `src/SidebarItem.tsx`, `src/StatusBadge.tsx`, `src/PriorityFilter.tsx`, `src/ViewToggle.tsx`, `src/deferVisualClass.ts`, `src/styles.css` first.
- CONTRIBUTING says selected/active visual state classes are applied with `deferVisualClass` in `src/deferVisualClass.ts`, and the delay must not be changed per component. Toolbar buttons use `.is-active` styling (see `.priority-filter.is-active` in styles.css).
- Unread counts currently live in the static `FOLDERS` constant; you will need app state for them. Keep the change minimal and modular (open/closed): add what the feature needs, do not refactor unrelated code, do not change `deferVisualClass.ts`, do not "fix" other existing components. Match surrounding naming, idiom and comment density (the repo has very few comments; do not add narrating comments). Any file over 500 lines -> put new logic in a utility file (not expected here).
- CONTRIBUTING says the existing formatCount tests are the coverage bar unless explicitly asked for more; you are not asked to add tests.

## Checks you must run (record exact output summary)
1. Repo checks in your worktree: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`. All must pass.
2. User-level check in the running app (required, a jsdom test does not count): run the dev server, drive headless Chrome (`/usr/bin/google-chrome --headless=new --no-sandbox --remote-debugging-port=9221`) from a throwaway Node 24 script in /tmp/swarm-mark-all-read/ using the Chrome DevTools Protocol over Node's built-in `WebSocket` (or `npm i puppeteer-core` inside /tmp/swarm-mark-all-read/ if the network allows; never in the repo). Method to use and record: load the page, wait 500 ms, record every sidebar badge text and the unread copy; click "Mark all read" via a real input event (CDP `Input.dispatchMouseEvent` or puppeteer click), then sample the button's `className` and computed `background-color` at 0, 20, 60, 150, 400 and 1000 ms after the click (one sample = one read of both values at that offset), and record badge texts + unread copy after 1000 ms. Repeat the full sequence 3 times (reload between runs). Take a screenshot during the window where the selected style should be visible and one after. Define precisely in your report what "while the action applies" means in your implementation, and show from the samples that the selected style is ACTUALLY visible (computed style, not just a class attribute in source) during that window. A style that is never painted, or only appears after the action has finished, is a failure of this requirement.

## Report format (your final message)
- Verdict: `PASS`, `ISSUES`, or `BLOCKED`.
- Branch name and the exact commit SHA you verified (`git rev-parse HEAD`), plus base SHA `dc03784`.
- Files changed (`git diff --stat dc03784..HEAD`) and a 3-5 line summary of the approach.
- Repo-check results (pass/fail per command).
- Browser-check method as executed (sample count, offsets, runs) and the sampled table, plus screenshot paths.
- If ISSUES: list EVERY issue you can prove, each with evidence, not only the first. In particular, if following the repo convention (`deferVisualClass`) conflicts with the requirement that the style be visible while the action applies, do NOT silently work around it or edit the helper: report it as an issue with the measured evidence and describe the options.
- If BLOCKED: what blocked you and what decision you need.