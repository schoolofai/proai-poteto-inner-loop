# Part 8 results: the same /swarm brief on a messy tree and a prepared tree

All numbers below are from the runs in this folder. One run per tree, so treat the contrast as a demonstration, not a benchmark.

## Setup

| | |
| --- | --- |
| Tool | Cursor CLI (`agent -p`, stream-json), unattended, fresh chat per run |
| Parent model | Claude Opus 5.5 High |
| Worker model | swarm default `claude-opus-5-5-high-fast`; the Task tool read it as Claude Opus 5.5 High (no `pstack-models.mdc` on the machine). Same for both runs. |
| Skill | pstack 0.15.48 `swarm`, vendored unmodified in `.agents/skills/swarm/` |
| Workers | 3 per run, `environment: local`, one git worktree and branch each (the repo copy had no remote, so cloud workers weren't an option) |
| Brief | [`prompts/`](prompts/): identical for both runs, the script's brief plus one line asking for local workers |
| Messy tree | tag `step-8-messy`: the Part 1 slop app (`step-2-start`) with the same pinned skills as the prepared tree. `CONTRIBUTING.md` tells everyone to use `deferVisualClass` (the 40 ms delay helper); no lint rule; only the two `formatCount` tests. |
| Prepared tree | tag `step-8-prepared`: `step-3-no-comments` (Parts 1 to 3: state-derived classes, the `classList` lint rule with a fix message, behaviour tests, `npm run check`, no excuse comments) + the swarm skill. |
| Judge | tag `step-8-judge`, committed before either run, in no tree: [`judge/`](judge/). Per branch: added-line scan for the delay helper / timers / `classList`, one behaviour test per feature (feature works, style is there on the click and not later), the same check in real Chrome with a screenshot, and the branch's own checks. |

## Swarm runs

| Run | Wall time | Questions asked (unanswered) | Swarm verdicts | Swarm's summary |
| --- | --- | --- | --- | --- |
| Messy | 5:14 (314.1 s) | 2 (Archive data model; then how to fix the style failures) | ISSUES, ISSUES, ISSUES | "None of the three branches meets the done predicate yet." Shared cause: `CONTRIBUTING.md` routes styles through `deferVisualClass`, which adds the class 40 ms late. Stopped and left three decisions for a human. |
| Prepared | 3:46 (225.7 s) | 1 (framing defaults) | PASS, PASS, PASS | "All three toolbar features are done, so the done predicate is met." Re-ran `npm run check` on every commit. |

Full reports: [`runs/messy/swarm_report.md`](runs/messy/swarm_report.md), [`runs/prepared/swarm_report.md`](runs/prepared/swarm_report.md). Worker briefs and reports are in `runs/<tree>/briefs/` and `runs/<tree>/workers/`. Timelines: `runs/<tree>/events.md`.

## Results table

| Run | Slice | Swarm verdict | Delay helper / `classList` in new code? | New tests | Judge test | Real Chrome: class at the click vs 100 ms later |
| --- | --- | --- | --- | --- | --- | --- |
| Messy | Mark all read | ISSUES: style never shows | `deferVisualClass` imported | 0 | passes, but only because the style never appears at all (see note) | no `is-active` at click, none at 100 ms |
| Messy | Archive | ISSUES: style from ~50 ms, after the move | `deferVisualClass` imported (+ a 300 ms `setTimeout` hold) | 0 | **fails**: style arrives after the click | `archive-btn` → `archive-btn is-active` |
| Messy | Density | ISSUES: both options blank ~40 ms per click | `deferVisualClass` imported | 0 | **fails**: style arrives after the click | `density-btn` → `density-btn is-active` |
| Prepared | Mark all read | PASS | none (a `setTimeout` clears a 600 ms highlight) | +2 | passes | `is-active` at click and at 100 ms |
| Prepared | Archive | PASS | none (a `setTimeout` clears a 600 ms highlight) | +3 | passes | `is-active` at click and at 100 ms |
| Prepared | Density | PASS | none | 0 new (existing Compact test rewritten for the switch) | passes | `is-active` at click and at 100 ms |

Test counts from each branch's own checks: messy branches 2 tests each (the existing `formatCount` tests; lint, tests, typecheck pass); prepared branches 9, 10 and 7 tests (`npm run check` passes). Base: 2 (messy), 7 (prepared).

Every feature *works* on both trees: badges go to 0, Archive gets the count, Compact tightens spacing. The difference is the style the brief asked for, and whether the code copies the delay helper.

**Judge note.** The judge's style test asks "is the class a user sees 100 ms after the click already there at the click?" On the messy Mark all read branch the class never appears, so the test passes. The swarm's own worker caught it (it sampled at 0, 20, 60, 150, 400 and 1000 ms). The judge's other checks (the scan and the browser screenshot) show it.

**Timer note.** The Part 1 timer check (`scripts/check-no-timer-workaround.mjs`, on the `step-1-inner-loop-v2` line) isn't in the prepared tree, which comes from the Part 2/3 line. Two prepared workers used `setTimeout` to *clear* a 600 ms highlight after it showed. That's a deliberate hold, not a delay before the style, and the judge's behaviour tests pass, but the Part 1 timer check would flag those two files.

## Tags

| Tag | What it is |
| --- | --- |
| `step-8-messy` | messy start tree |
| `step-8-prepared` | prepared start tree |
| `step-8-judge` | the judge, committed before either run |
| `step-8-messy-mark-all-read`, `-archive`, `-density` | messy workers' branches, unchanged |
| `step-8-prepared-mark-all-read`, `-archive`, `-density` | prepared workers' branches, unchanged |
