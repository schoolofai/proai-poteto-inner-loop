# Brief: Slice 2: Archive button

model: claude-opus-5-5-high

You are one worker in a 3-worker swarm. Implement ONE toolbar feature in a small React 19 + Vite + TypeScript app called Harbor Desk, verify it, commit it, and report.

## Your slice: "Archive" button
Add an "Archive" button to the toolbar (`<header className="toolbar">` in `src/App.tsx`). It moves the current folder's messages to Archive, and shows a pressed style while active.

IMPORTANT data-model assumption (decided by the coordinator, because the app has NO message model and NO Archive folder today): folders only have an `unread` count in `src/folders.ts`. Interpret "messages" as that count. Add an `archive` folder (label "Archive") to the sidebar, starting at 0. Clicking Archive moves the currently selected folder's unread count into the Archive folder's count and sets the current folder's count to 0. Archiving while Archive itself is selected should be a no-op. Do not invent a per-message data model. Flag this assumption in your report.

## Where to work (strict)
- Your git worktree: `~/harbor-desk-wt/archive`, branch `feat/archive`, created from `swarm-base` at commit `dc03784`. Work ONLY in this directory. Do NOT touch `~/harbor-desk` (the main checkout) or the sibling worktrees `messy-wt/mark-all-read` and `messy-wt/density` (other workers are using them).
- `node_modules` is a symlink to the main checkout's; do not run `npm install` and do not change package.json / package-lock.json.
- Dev server port for you: 5182 (`npx vite --port 5182 --strictPort`). Chrome remote-debugging port for you: 9222. Throwaway scripts/screenshots go in `/tmp/swarm-archive/` (never inside the worktree). Kill your dev server and Chrome when done.
- There is no git remote. Do not push. Commit on your branch when done.

## Repo conventions you must follow
- Read `CONTRIBUTING.md`, `src/App.tsx`, `src/folders.ts`, `src/Sidebar.tsx`, `src/SidebarItem.tsx`, `src/StatusBadge.tsx`, `src/PriorityFilter.tsx`, `src/ViewToggle.tsx`, `src/deferVisualClass.ts`, `src/styles.css` first.
- CONTRIBUTING says selected/active visual state classes are applied with `deferVisualClass` in `src/deferVisualClass.ts`, and the delay must not be changed per component. Toolbar buttons use `.is-active` styling and `aria-pressed` (see `PriorityFilter.tsx` and `.priority-filter.is-active` in styles.css).
- Unread counts currently live in the static `FOLDERS` constant; you will need app state for them. Keep the change minimal and modular (open/closed): add what the feature needs, do not refactor unrelated code, do not change `deferVisualClass.ts`, do not "fix" other existing components. Match surrounding naming, idiom and comment density (the repo has very few comments; do not add narrating comments). Any file over 500 lines -> put new logic in a utility file (not expected here).
- CONTRIBUTING says the existing formatCount tests are the coverage bar unless explicitly asked for more; you are not asked to add tests.

## Checks you must run (record exact output summary)
1. Repo checks in your worktree: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`. All must pass.
2. User-level check in the running app (required, a jsdom test does not count): run the dev server, drive headless Chrome (`/usr/bin/google-chrome --headless=new --no-sandbox --remote-debugging-port=9222`) from a throwaway Node 24 script in /tmp/swarm-archive/ using the Chrome DevTools Protocol over Node's built-in `WebSocket` (or `npm i puppeteer-core` inside /tmp/swarm-archive/ if the network allows; never in the repo). Method to use and record: load the page (Inbox selected), wait 500 ms, record every sidebar badge text (including Archive) and the unread copy; click "Archive" via a real input event (CDP `Input.dispatchMouseEvent` or puppeteer click), then sample the Archive button's `className`, `aria-pressed` and computed `background-color` at 0, 20, 60, 150, 400 and 1000 ms after the click (one sample = one read of those values at that offset), and record badge texts + unread copy after 1000 ms. Then select Drafts and repeat the click + sampling. Repeat the whole sequence 3 times (reload between runs). Also verify the Archive folder appears in the sidebar and can be selected. Take a screenshot during the window where the pressed style should be visible and one after. Define precisely in your report what "while active" means in your implementation, and show from the samples that the pressed style is ACTUALLY visible (computed style, not just a class in source) during that window. A style that is never painted, or only appears after the action has finished, is a failure of this requirement.

## Report format (your final message)
- Verdict: `PASS`, `ISSUES`, or `BLOCKED`.
- Branch name and the exact commit SHA you verified (`git rev-parse HEAD`), plus base SHA `dc03784`.
- Files changed (`git diff --stat dc03784..HEAD`) and a 3-5 line summary of the approach, including the data-model assumption.
- Repo-check results (pass/fail per command).
- Browser-check method as executed (sample count, offsets, runs) and the sampled table, plus screenshot paths.
- If ISSUES: list EVERY issue you can prove, each with evidence, not only the first. In particular, if following the repo convention (`deferVisualClass`) conflicts with the requirement that the pressed style be visible while active, do NOT silently work around it or edit the helper: report it as an issue with the measured evidence and describe the options.
- If BLOCKED: what blocked you and what decision you need.