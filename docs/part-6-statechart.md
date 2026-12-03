# Part 6: Find the bug your tests can't, with a state chart (`/statechart`)

Companion notes for Part 6 of the ProAI Clips series *Apply Viral Poteto AIE Talk Patterns One Skill at a Time*: install steps, every prompt, the TLA+ spec the agent wrote, both charts, the reports, the replay test, the fix, and source links. Watch the video: [Part 6 on YouTube](https://youtu.be/t3AWiiOUP58).

**pstack version used in the video:** 0.15.48, as published on [cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack) (snapshot `ca782ed8b3c2c521cead8e1720d55c3a5dbf2347`). The demos run in **Cursor**. See [`.agents/UPSTREAM.md`](../.agents/UPSTREAM.md).

Not affiliated with or endorsed by Lauren Tan, Cursor, SpaceXSI, or AI Engineer. pstack is MIT-licensed (Copyright 2026 Lauren Tan).

## What this part is about

Some bugs only happen in a rare order of events, like pressing a button twice while the network is slow. Tests check the orders someone thought of. pstack's `statechart` skill has the agent write a small TLA+ model of the feature, runs the TLC model checker over every reachable state, and draws the result as a Mermaid state chart in the user's words. A rule that breaks shows up as red states, and the report gives the shortest path to the bug, step by step. The skill then tells the agent to replay that path against the real code before anyone believes it.

## Install and run `statechart`

- **Cursor:** install pstack (`/add-plugin pstack`), then type `/statechart` followed by what to model and the rule. This repo also carries a pinned copy in `.agents/skills/statechart/`, which Cursor picks up when you open the repo.
- **Claude Code:** `/plugin marketplace add cursor/plugins`, `/plugin install pstack@cursor-plugins`, then `/pstack:statechart`.

The skill's script needs Node 22.18+ (or 23.6+), Bun 1.1.5+ or Deno 2. Its first run installs TLC and Java with [mise](https://mise.jdx.dev) and needs the network. The charts in this doc were rendered with [Pele](https://pele.run) 1.9.0, as the skill's `references/render.md` says.

For a permanent setup, pstack has a companion skill, `create-formal-verification-skill`, not used in this video.

## Follow along

```bash
git clone https://github.com/schoolofai/proai-poteto-inner-loop.git
cd proai-poteto-inner-loop
git checkout step-6-start
npm install
npm run check      # passes: 9 tests
npm run dev        # open http://localhost:5173/?syncPlan=3000:fail,600:ok and press "Sync now" twice
```

`?syncPlan=` scripts the fake network, one entry per press: `<delay ms>:<ok|fail>`. With `3000:fail,600:ok`, press twice about a second apart: the badge says "Synced", then "Sync failed" when the older, slower sync comes back, although your latest sync succeeded.

Open the folder in Cursor, start a new chat and type:

```
/statechart Model the Sync now button and the sync badge in src/SyncIndicator.tsx and src/sync.ts. The rule: the badge always shows the result of the most recent sync you started.
```

Then, in the same chat:

```
Replay that bug path against the real code as a test, one step per arrow.
```

```
Fix it without weakening the rule, and run the model again.
```

| Tag | What it is |
| --- | --- |
| `step-6-start` | `step-3-no-comments` + the pinned pstack 0.15.48 `statechart` skill + the commit "Add Sync now with retry": a Sync now button that is enabled in every state, and a badge that shows whichever reply arrives last. Tests for one success, one failure, and retry after a failure all pass. |
| `step-6-replay` | The agent's replay test, unchanged. It fails on the `step-6-start` code. |
| `step-6-statechart` | The agent's fix, unchanged. The replay test passes and the model holds the same rule. |

This part starts from `step-3-no-comments`; it does not need the Part 4 or Part 5 code.

## The demo

One fresh Cursor chat (Cursor CLI, `agent -p`, Claude Opus 5.5 High) on a fresh copy of `step-6-start`, then two follow-ups in the same chat. Prompts: [`spike/part-6/prompts/`](../spike/part-6/prompts/). Harness: [`spike/part-6/harness/run.sh`](../spike/part-6/harness/run.sh). Transcripts: [`spike/part-6/runs/`](../spike/part-6/runs/).

| Step | Outcome |
| --- | --- |
| States explored / rule broken | TLC reached 17 states and 28 steps (2 presses). The rule `BadgeShowsLatestSync` breaks; 4 chart states are red. Chart: 11 states, 18 arrows. Run time 1 min 42 s. |
| Bug path (chart words) | 0. Badge says Not synced yet → 1. you press Sync now: Badge says Syncing… → 2. you press Sync now: Badge says Syncing…, an earlier sync is still running → 3. an earlier sync succeeds: Badge says Synced, but your latest sync is still running |
| Replay test on old code | `an earlier sync that finishes first does not replace your latest sync on the badge` fails at step 3: expected "Syncing…", received "Synced". `npm run check`: 1 failed, 9 passed. Run time 50 s. |
| Fix | Each press takes a number from a `useRef` counter; a reply updates the badge only if its number is still the latest. The button stays enabled. Run time 44 s. |
| Model re-run after fix | Same rule, word for word. Only the two "a sync finishes" actions changed. 13 states and 22 steps, rule holds (chart: 7 states, 11 arrows, no red). The agent also checked 3 presses on its own: 40 states and 89 steps, rule holds. |
| Replay test after fix | Passes. `npm run check`: lint, 10 tests, build all pass. |

In a real browser (headless Chrome, `?syncPlan=3000:fail,600:ok`, second press 1.2 s after the first): before the fix the badge went "Synced" then "Sync failed" and stayed there; after the fix it went "Synced" and stayed there. The reverse plan (`3000:ok,600:fail`) ended "Synced" before the fix and "Sync failed" after it. Logs: [`spike/part-6/browser/`](../spike/part-6/browser/).

### Run 1: `/statechart` (1 min 42 s)

The agent wrote [`SyncBadge.tla`](../spike/part-6/model/before/SyncBadge.tla), its [config](../spike/part-6/model/before/SyncBadge.cfg) (`MaxClicks = 2`) and a [view module](../spike/part-6/model/before/view.mjs) with the labels, in a scratch folder outside the repo, then ran the skill's script. The rule, as the agent wrote it:

```tla
\* The badge always shows the result of the most recent sync you started.
BadgeShowsLatestSync ==
  status = IF clicks = 0 THEN "idle"
           ELSE IF clicks \in pending THEN "syncing"
           ELSE IF outcome[clicks] = "ok" THEN "synced"
           ELSE "failed"
```

Report: [`model/before/out/report.md`](../spike/part-6/model/before/out/report.md). Chart: [`chart.mmd`](../spike/part-6/model/before/out/chart.mmd), rendered as [`chart.svg`](../spike/part-6/model/before/out/chart.svg). The two end states in red are "Badge says Sync failed, but your latest sync succeeded" (what the browser showed) and "Badge says Synced, but your latest sync failed". The agent also replayed both paths in a throwaway test, deleted it, and suggested two fixes: ignore replies from older presses, or disable the button while a sync runs.

### Run 2: the replay (50 s)

The agent added a test with a transport the test settles by hand, so there is no timing in it: press, press, settle the first sync, and check the badge after each step. It left the app code alone and the test failing, and offered to fix it, mark it `test.fails`, or drop it. Diff: [`runs/2-replay/final.diff`](../spike/part-6/runs/2-replay/final.diff).

### Run 3: the fix (44 s)

```tsx
const latestSync = useRef(0)

function syncNow() {
  latestSync.current += 1
  const sync = latestSync.current
  const settle = (result: SyncStatus) => {
    if (sync === latestSync.current) setStatus(result)
  }
  setStatus('syncing')
  startSync(transport).then(
    () => settle('synced'),
    () => settle('failed'),
  )
}
```

The agent kept the button enabled on purpose: disabling it "would have avoided the bug by removing that case instead". In the spec it changed only `status' = "synced"` / `"failed"` to `IF i = clicks THEN … ELSE status`. Reports: [`out-fixed/report.md`](../spike/part-6/model/after/out-fixed/report.md) (2 presses) and [`out-fixed-3/report.md`](../spike/part-6/model/after/out-fixed-3/report.md) (3 presses). Chart: [`out-fixed/chart.svg`](../spike/part-6/model/after/out-fixed/chart.svg).

### What the model leaves out

As the agent said in its hand-off: timing, React rendering, unmounting while a sync is running, and the real network. Any finishing order is allowed, as with real network calls. The model stops after 2 (or 3) presses.

## The talk

Lauren Tan, "All Code Is Slop (Except Mine)", AI Engineer CODE: https://youtu.be/O_zcc6Xl12g

- [10:50](https://youtu.be/O_zcc6Xl12g?t=650) "Recently we've also started looking at formal verification. So we now use TLA Plus to do some model checking of major user flows, such as notifications across multiple devices and platforms."
- [11:16](https://youtu.be/O_zcc6Xl12g?t=676) "We're still experimenting with this approach overall. It seems very promising. We've already found quite a few bugs with formal verification. But it's certainly not a silver bullet, and we're treating it as another tool, another layer in our agents' environment."
- [12:54](https://youtu.be/O_zcc6Xl12g?t=774) "Formal verification can also help you better reason about how your product should work, and whether your agents really understand your intent and goals."
- [13:02](https://youtu.be/O_zcc6Xl12g?t=782) "I made this new skill called statechart in my plugin, pstack, potato stack, which helps you visualize state machines from the user's point of view … I find this much easier to review alongside the videos and screenshots that we provide."

Quotes are from the YouTube captions, lightly cleaned (filler words dropped, "…" where words are skipped).

Her post "your prompts should feel a little delusional" (https://x.com/poteto/status/2126754224843473374) ends with: "find all implicit invariants, formally prove them or find counterexamples". That is this part.

## Sources

- David Harel, "Statecharts: A Visual Formalism for Complex Systems", *Science of Computer Programming* 8(3), 1987: https://doi.org/10.1016/0167-6423(87)90035-9 (paraphrased in the video)
- Leslie Lamport, The TLA+ Home Page: https://lamport.azurewebsites.net/tla/tla.html (paraphrased)
- Chris Newcombe et al., "How Amazon Web Services Uses Formal Methods", *Communications of the ACM* 58(4), 2015: https://cacm.acm.org/research/how-amazon-web-services-uses-formal-methods/ (paraphrased)
- pstack `statechart`: https://github.com/cursor/plugins/tree/main/pstack/skills/statechart
