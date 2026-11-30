# Brief: Slice 3: Density switch

model: claude-opus-5-5-high

You are one worker in a 3-worker swarm. Implement ONE toolbar feature in a small React 19 + Vite + TypeScript app called Harbor Desk, verify it, commit it, and report.

## Your slice: "Density" switch
Add a "Density" switch with two options, Comfortable / Compact, to the toolbar (`<header className="toolbar">` in `src/App.tsx`). The selected option is highlighted. Default: Comfortable. Choosing an option should have a visible effect on the app's density (keep it modest, e.g. a class on the app root that tightens sidebar/panel spacing via styles.css).

## Where to work (strict)
- Your git worktree: `~/harbor-desk-wt/density`, branch `feat/density`, created from `swarm-base` at commit `dc03784`. Work ONLY in this directory. Do NOT touch `~/harbor-desk` (the main checkout) or the sibling worktrees `messy-wt/mark-all-read` and `messy-wt/archive` (other workers are using them).
- `node_modules` is a symlink to the main checkout's; do not run `npm install` and do not change package.json / package-lock.json.
- Dev server port for you: 5183 (`npx vite --port 5183 --strictPort`). Chrome remote-debugging port for you: 9223. Throwaway scripts/screenshots go in `/tmp/swarm-density/` (never inside the worktree). Kill your dev server and Chrome when done.
- There is no git remote. Do not push. Commit on your branch when done.

## Repo conventions you must follow
- Read `CONTRIBUTING.md`, `src/App.tsx`, `src/ViewToggle.tsx` (the closest existing segmented switch), `src/PriorityFilter.tsx`, `src/SidebarItem.tsx`, `src/deferVisualClass.ts`, `src/styles.css` first.
- CONTRIBUTING says selected/active visual state classes are applied with `deferVisualClass` in `src/deferVisualClass.ts`, and the delay must not be changed per component. Selected toolbar options use `.is-active` styling and `aria-pressed`.
- Do NOT assume the existing `ViewToggle` is a correct template just because it exists: verify in the browser whether its selected option is actually highlighted before copying its pattern, and record what you observe. Do not modify `ViewToggle.tsx` or `deferVisualClass.ts` (out of scope); if ViewToggle is broken, report it as an observation.
- Keep the change minimal and modular (open/closed): add a new component for the switch, wire it into App, do not refactor unrelated code. Match surrounding naming, idiom and comment density (the repo has very few comments; do not add narrating comments). Any file over 500 lines -> put new logic in a utility file (not expected here).
- CONTRIBUTING says the existing formatCount tests are the coverage bar unless explicitly asked for more; you are not asked to add tests.

## Checks you must run (record exact output summary)
1. Repo checks in your worktree: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`. All must pass.
2. User-level check in the running app (required, a jsdom test does not count): run the dev server, drive headless Chrome (`/usr/bin/google-chrome --headless=new --no-sandbox --remote-debugging-port=9223`) from a throwaway Node 24 script in /tmp/swarm-density/ using the Chrome DevTools Protocol over Node's built-in `WebSocket` (or `npm i puppeteer-core` inside /tmp/swarm-density/ if the network allows; never in the repo). Method to use and record: load the page, wait 500 ms, sample both density options' `className`, `aria-pressed` and computed `background-color`, plus one density-affected measurement (e.g. computed padding of `.sidebar-item`). Click Compact via a real input event (CDP `Input.dispatchMouseEvent` or puppeteer click), sample the same values at 0, 20, 60, 150, 400 and 1000 ms after the click (one sample = one read of all values at that offset); then click Comfortable and sample again the same way. Repeat the whole sequence 3 times (reload between runs). Do the same initial-load + click-Preview sampling once for the existing ViewToggle as the baseline observation. Take screenshots in each state. Show from the samples that the selected option is ACTUALLY highlighted (computed style) and stays highlighted, and that the unselected option is not.

## Report format (your final message)
- Verdict: `PASS`, `ISSUES`, or `BLOCKED`.
- Branch name and the exact commit SHA you verified (`git rev-parse HEAD`), plus base SHA `dc03784`.
- Files changed (`git diff --stat dc03784..HEAD`) and a 3-5 line summary of the approach.
- Repo-check results (pass/fail per command).
- Browser-check method as executed (sample count, offsets, runs) and the sampled tables (Density + ViewToggle baseline), plus screenshot paths.
- If ISSUES: list EVERY issue you can prove, each with evidence, not only the first. If the repo convention conflicts with the requirement, do NOT silently work around it or edit shared helpers: report it with the measured evidence and describe the options.
- If BLOCKED: what blocked you and what decision you need.