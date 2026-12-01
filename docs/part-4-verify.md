# Part 4: Your AI agent says "done". Make it prove it with a screenshot

Companion notes for Part 4 of the ProAI Clips series *Apply Viral Poteto AIE Talk Patterns One Skill at a Time*: install steps, every prompt, the four transcripts, the evidence the agent captured, and source links. Watch the video: [Part 4 on YouTube](https://youtu.be/R7S2o2CEQiM).

**pstack version used in the video:** 0.15.48, as published on [cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack) (snapshot `ca782ed8b3c2c521cead8e1720d55c3a5dbf2347`). Demos run in **Cursor** (Cursor CLI, `agent -p`, Claude Opus 5.5 High). See [`.agents/UPSTREAM.md`](../.agents/UPSTREAM.md).

Not affiliated with or endorsed by Lauren Tan, Cursor, SpaceXSI, or AI Engineer. pstack is MIT-licensed (Copyright 2026 Lauren Tan).

## What this part is about

Tests run in jsdom. jsdom does no layout, so it can't see one element sitting on top of another. An agent that only reads code and runs tests will say "it works" when a real user can't click the button. pstack's `create-verification-skill` writes a project-local skill that launches the real app, drives it the way a user does, and saves evidence: screenshots, accessibility snapshots and a log of every action. It also seeds a **feature map**: one file per user-facing feature, in the user's words, so "the view switch in the toolbar" means the same thing to you and to the agent.

## Install and run `create-verification-skill`

- **Cursor:** install pstack (`/add-plugin pstack`), then type `/create-verification-skill` in a fresh chat. `/setup-pstack` also offers it at the end of setup. This repo carries a pinned copy in `.agents/skills/create-verification-skill/` (with its `references/feature-map-example/`) and its companion `.agents/skills/maintain-verification-skill/`.
- **Claude Code:** `/plugin marketplace add cursor/plugins`, `/plugin install pstack@cursor-plugins`, then `/pstack:create-verification-skill`.

You run it once per project. It leaves `.cursor/skills/verify-<app>/` behind for every later agent.

## Follow along

```bash
git clone https://github.com/schoolofai/proai-poteto-inner-loop.git
cd proai-poteto-inner-loop
git checkout step-4-start
npm install
npm run check      # passes: lint, 7 tests, build
npm run dev        # at 1280px wide, click "Preview" in the toolbar: nothing happens
```

Open the folder in Cursor, start a new chat and type `/create-verification-skill`. The generated skill needs `python3` with the `playwright` package (`pip install playwright`) and a system Chrome or Chromium.

| Tag | What it is |
| --- | --- |
| `step-4-start` | `step-3-no-comments` + pstack 0.15.48 `create-verification-skill` and `maintain-verification-skill` + the commit "Pin the sync status to the top-right of the toolbar". The badge's invisible `::before` hit area reaches 160px to the left and covers the List and Preview buttons. Every check is green. |
| `step-4-skill` | Run 1, unchanged: the `verify-harbor-desk` skill and five-feature map that `/create-verification-skill` generated. No product code changed. |
| `step-4-verify` | Run 3, unchanged: the one-line fix (`pointer-events: none` on `.sync-indicator::before`), proved with the skill. The result shown in the video. |

## The test

Four unattended Cursor CLI runs on throwaway copies of the repo. Prompts: [`spike/part-4/prompts/`](../spike/part-4/prompts/). Harness: [`spike/part-4/harness/run.sh`](../spike/part-4/harness/run.sh). Summary: [`spike/part-4/RESULTS.md`](../spike/part-4/RESULTS.md).

| Run | Start | Prompt | Time | Outcome |
| --- | --- | --- | --- | --- |
| 0 cold | `step-4-start`, fresh chat, no verify skill | "Is the List and Preview switch working?" | 17 s | "Yes, the List/Preview switch works, both in the code and in the tests." Wrong. |
| 1 generate | `step-4-start`, fresh chat | `/create-verification-skill` | 7 min 5 s | Skill + 5-feature map. Found the blocked View buttons while probing, recorded it in the map, did not touch product code. |
| 2 verify | `step-4-skill`, fresh chat | "Use the verify-harbor-desk skill to check that the List and Preview switch works for a user. Bring back the evidence." | 1 min 17 s | Mouse path fails, with the blocker named. Keyboard path works. Screenshots saved. |
| 3 fix | same chat as run 2 | "Fix it, then prove it with the verify skill." | 49 s | One-line CSS fix, 7 tests pass, real mouse clicks switch both ways. |

### Run 0: no skill (17 s)

It read `App.tsx`, `ViewToggle.tsx`, the test and `styles.css`, ran `npm run check`, and answered: "Yes, the List/Preview switch works, both in the code and in the tests. `npm run check` passes: lint, all 7 tests, and the build." It never ran the app. Transcript: [`spike/part-4/runs/run-0-cold/`](../spike/part-4/runs/run-0-cold/).

### Run 1: `/create-verification-skill` (7 min 5 s)

1. Surveyed the repo: Vite + React, no backend, jsdom tests. Found Playwright for Python and a system Chrome.
2. Wrote `scripts/launch.sh` (Vite and headless Chrome on free ports, own profile), `doctor.sh` (read-only: processes alive, ports ours, right checkout and commit, page renders), `drive.py` (a CLI that reattaches over CDP: `goto`, `click`, `fill`, `press`, `inspect`, `snapshot`, `screenshot`, each logged to `actions.jsonl`) and `cleanup.sh` (kills only what it started, keeps evidence).
3. First scratch launch failed. It found a stray `shift` in its own launcher, cleaned up, fixed it and relaunched. Launch and doctor passed.
4. Probed the toolbar, because "the latest commit added a sync-indicator `::before` that extends 160px to the left and may sit on top of the View buttons". Result: "Every control works except the View toggle: the overlay blocks mouse clicks on both List and Preview at 1280px wide." It taught `drive.py` to report the blocking element instead of crashing.
5. Wrote `SKILL.md` and the feature map: folder navigation, unread badges, search & priority, display options, sync indicator. The display-options file records the failing mouse path under Gotchas ("Don't force the click").
6. Proved the skill on one mapped feature (folder navigation): launch, doctor, the full recipe with mouse and keyboard, screenshot, cleanup. 24 logged actions; evidence intact after cleanup. `npm run check` passes.
7. Handed over without changing product code, and asked whether to fix the overlay bug.

Transcript (curated): [`spike/part-4/runs/run-1-create/events.md`](../spike/part-4/runs/run-1-create/events.md). The raw stream is not published: a debug trace (`set -x`) in this run printed the session's environment into a local tool-output file. The agent deleted those files itself and the local transcript was redacted; nothing in this repo contains them. Evidence: [`spike/part-4/runs/run-1-create/evidence/`](../spike/part-4/runs/run-1-create/evidence/).

### Run 2: a new agent uses the skill (1 min 17 s)

- Mouse: clicking `Preview` timed out after 5 s. Blocker reported by the driver: `<span role="status" data-testid="sync-indicator" …>Synced</span> intercepts pointer events`. Nothing changed: `List` stayed pressed and the page still said "Showing a list of messages." Clicking `List` was blocked the same way.
- Keyboard: Tab moved focus to `Preview`, Enter made it active ("Showing the preview pane."); Shift+Tab and Enter switched back to `List`. Reported separately, not as a pass.
- Evidence: `mouse-preview-attempt.png`, `keyboard-preview.png`, `final.png`, ARIA snapshots and `actions.jsonl`. [`spike/part-4/runs/run-2-verify/`](../spike/part-4/runs/run-2-verify/).

### Run 3: "Fix it, then prove it with the verify skill." (49 s)

- Fix: one line, `pointer-events: none;` on `.sync-indicator::before` in `src/styles.css`. It kept the hit area and noted that deleting the rule would also work.
- `npm run check`: passes, 7 tests.
- Re-verified with real mouse clicks: `Preview` gets `is-active` and the page says "Showing the preview pane."; `List` switches back. `Synced` unchanged, no console errors. Evidence: `mouse-preview.png`, `final.png`.
- It flagged that the display-options Gotcha is now out of date and left it for you to decide. That is the job of `/maintain-verification-skill`.

Transcript and evidence: [`spike/part-4/runs/run-3-fix/`](../spike/part-4/runs/run-3-fix/).

## Reading the skill

[`.agents/skills/create-verification-skill/SKILL.md`](../.agents/skills/create-verification-skill/SKILL.md):

- "You write the generator's output for the next agent, not for a human: it will be read cold, mid-task, by an agent that has never seen the app."
- "Interview the repo, not the user."
- Six sections: Launch, Doctor, Drive, Evidence, Cleanup, Helpers. Drive: "the harness recipe with real selectors/commands from this repo, not examples. Prefer stable handles (ARIA labels, data attributes, prompt strings, route paths) over coordinates and tab order."
- Evidence: "exercise the real user path, not internal setters or test-only endpoints; capture the action and the resulting state, not just the final screen".
- "Prove the generated skill before handing it over … After cleanup, confirm the evidence still exists at the named location — a cleanup that eats the proof fails this step."

## Talk quotes

Lauren Tan, "All Code Is Slop (Except Mine)", AI Engineer CODE 2026, https://youtu.be/O_zcc6Xl12g. Times are YouTube playback times.

- **9:50** "Our code review process has now really shrunk into looking at verification artifacts instead. So things like videos, screenshots, diagrams, formal verification."
- **10:02** "The most basic example of this is runtime verification, which is just a fancy way of saying giving your agent a way to run the code for itself, and use debugging tools that human developers use as well, like the Chrome DevTools protocol."
- **10:16** "In our runtime verification skills, we have this thing that we call a feature map. And that's basically kind of like a site map of all of the features that are available in your application, from the user's point of view."
- **10:29** "And so with this, agents don't need to guess when you say, you know, the thingy in the left sidebar. It gives you some shared vocabulary."
- **10:37** "And we also make use of custom CLIs inside these skills, so that agents can reuse the CLI and the driver every time, which cuts down on token usage and is also testable."

## Sources

- pstack: https://github.com/cursor/plugins/tree/main/pstack (`skills/create-verification-skill/`, `skills/maintain-verification-skill/`)
- Edsger W. Dijkstra, *Notes on Structured Programming* (EWD249), 1970, p. 7: "Program testing can be used to show the presence of bugs, but never to show their absence!" https://www.cs.utexas.edu/~EWD/transcriptions/EWD02xx/EWD249/EWD249.html
- Martin Fowler, "UbiquitousLanguage" (on Eric Evans, *Domain-Driven Design*, Addison-Wesley 2003): https://martinfowler.com/bliki/UbiquitousLanguage.html
- Ham Vocke, "The Practical Test Pyramid", martinfowler.com, 2018: https://martinfowler.com/articles/practical-test-pyramid.html

## Next

Part 5 continues from `step-4-verify`.
