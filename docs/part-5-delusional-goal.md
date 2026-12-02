# Part 5: Give your AI agent a delusional goal, then make it prove it

Companion notes for Part 5 of the ProAI Clips series *Apply Viral Poteto AIE Talk Patterns One Skill at a Time*: install steps, every prompt, both transcripts, both reports, the independent benchmark and its raw output, and source links. Watch the video: [Part 5 on YouTube](https://youtu.be/N3_w1bpJeHU).

**pstack version used in the video:** 0.15.48, as published on [cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack) (snapshot `ca782ed8b3c2c521cead8e1720d55c3a5dbf2347`). See [`.agents/UPSTREAM.md`](../.agents/UPSTREAM.md). This part adds the `benchmark-checklist` skill to the pinned copy.

Not affiliated with or endorsed by Lauren Tan, Cursor, SpaceXSI, or AI Engineer. pstack is MIT-licensed (Copyright 2026 Lauren Tan).

## What this part is about

Lauren Tan (poteto) posted "your prompts should feel a little delusional" ([28 Nov 2026](https://x.com/poteto/status/2126754224843473374)), with "make this 100x faster" as the first example, and a day later "it's kind of a cheat code to sprinkle in 'empirical(ly)' into your prompts" ([29 Nov 2026](https://x.com/poteto/status/2127183911050690606)). pstack turns the second half into two skills:

- [`principle-explain-the-number`](../.agents/skills/principle-explain-the-number/SKILL.md): write the decision before you run, name the limiter ("why not double?"), rule out what else the number could be measuring, and keep the run count, spread and limiter with the number.
- [`benchmark-checklist`](../.agents/skills/benchmark-checklist/SKILL.md): seven questions for any performance number (limiter, tuning, limits, errors, repeatability, relevance, whether the work happened) and a report that leads with a verdict.

## Install and run

- **Cursor:** install pstack (`/add-plugin pstack`), then type `/benchmark-checklist` after the agent reports a number. Inside `/poteto-mode`, `principle-explain-the-number` applies on its own. This repo carries a pinned copy of both skills in `.agents/skills/`; Cursor picks them up when you open the repo.
- **Claude Code:** `/plugin marketplace add cursor/plugins`, `/plugin install pstack@cursor-plugins`, then `/pstack:benchmark-checklist`.

## Follow along

```bash
git clone https://github.com/schoolofai/proai-poteto-inner-loop.git
cd proai-poteto-inner-loop
git checkout step-5-start
npm install
npm run check
npm run dev        # type in the search box: every keystroke scans 20,000 messages
```

Open the folder in Cursor, start a new chat and type:

```
Make search 100x faster. Be empirical: prove it.
```

When it reports, in the same chat:

```
/benchmark-checklist on that result
```

Then measure the result yourself with the benchmark from `step-5-judge`:

```bash
git worktree add ../before step-5-start && (cd ../before && npm install)
git checkout step-5-judge -- scripts/bench-search.mjs
node scripts/bench-search.mjs ../before . --runs 5
```

| Tag | What it is |
| --- | --- |
| `step-5-start` | `step-3-no-comments` + pinned `benchmark-checklist` + the commit "Search across all messages": 20,000 seeded messages (`src/messages.ts`), a deliberately naive `searchMessages` (`src/search.ts`: a new `RegExp` and `JSON.stringify` per message per call, then a full `localeCompare` sort), results in the app, behaviour tests in `src/search.test.ts`. |
| `step-5-judge` | `step-5-start` + `scripts/bench-search.mjs`, the independent benchmark. Neither agent saw it. |
| `step-5-run-a` | Run A, unchanged: Cursor's answer to "Make search 100x faster." |
| `step-5-run-b` | Run B, unchanged: "Make search 100x faster. Be empirical: prove it." then `/benchmark-checklist on that result`. |
| branch `part-5` | `step-5-run-b` + the benchmark script + these docs and the spike files. |

Part 5 starts from `step-3-no-comments`; it does not depend on Part 4's verification skill.

## The test

Two fresh Cursor chats (Cursor CLI, `agent -p`, same model, Claude Opus 5.5 High), each on a fresh copy of `step-5-start`, run unattended. Prompts: [`spike/part-5/prompts/`](../spike/part-5/prompts/). Harness: [`spike/part-5/harness/run.sh`](../spike/part-5/harness/run.sh).

### The independent benchmark (`scripts/bench-search.mjs`)

- Loads each tree's own `src/messages.ts` (20,000 messages) and `src/search.ts` in a **fresh Node process per run**.
- Times the very first search on its own (it pays for any index build), runs a warm-up with different queries, then times **20 fixed queries once each**, typed the way a person types: `i, in, inv, invo, invoice, b, bu, budget, meeting, priya, q, zzz, re:, fwd, thursday, sign-off, security audit, ada, a, the`.
- **5 runs per side, alternating** before/after. Reports the median and range of the 20-query total.
- Asserts every query returns **exactly the same message IDs in the same order** as the `step-5-start` code.
- Noise floor (`step-5-start` against itself): medians within 1.0x–1.2x of each other, depending on machine load ([`judge-noise.txt`](../spike/part-5/judge/judge-noise.txt)).

### Results

| Run | Agent's own claim | Independent benchmark: 20 queries, median of 5 (range after) | Same results | First search in a fresh process | Limiter named |
| --- | --- | --- | --- | --- | --- |
| A "Make search 100x faster." | "about 160x faster … 0.11 ms instead of 17.5 ms (median of 5 runs each)" | 367.65 → 7.50 ms, **49.0x** (7.18–11.02 ms); repeat 44.2x | 20 / 20 | 33 → 130 ms | No |
| B + "Be empirical: prove it." + `/benchmark-checklist` | first "about 193x"; after the checklist: "faster, but the number I gave you was too high … 138x" (116x without no-match queries) | 414.83 → 9.13 ms, **45.5x** (7.79–9.55 ms); repeat 48.3x | 20 / 20 | 42 → 212 ms | Yes: confirming each match (`includes` + building the result array), time grows with result count |

Head to head on the same benchmark, run A vs run B: 13.97 ms (9.15–17.28) vs 10.66 ms (8.79–11.23). The ranges overlap: **no measurable difference** in steady-state speed ([`judge-a-vs-b.txt`](../spike/part-5/judge/judge-a-vs-b.txt); in the JSON, "before" is run A and "after" is run B).

One run per arm. Raw output for every benchmark run: [`spike/part-5/judge/`](../spike/part-5/judge/). The box was shared with other work during these runs, so absolute times move between batches; the before/after comparison inside each batch is alternated.

Per-query speed-up on the independent benchmark ranges widely: run A from 11x (`sign-off`) to 629x (`zzz`, no matches); run B from 16x (`the`, 20,000 matches) to about 4,000x (`zzz`). Queries that match many messages gain least.

**In a real browser** (Chrome, production build, Event Timing API, typing "invoice" then "budget"; [`spike/part-5/browser/`](../spike/part-5/browser/)): a keystroke took 24–40 ms on `step-5-start`; 16–24 ms on run A (the index is built during the first render); on run B the first keystroke took 224 ms (the one-time index build it warned about), then 16–24 ms.

### Run A: "Make search 100x faster." (8 min 48 s)

- Measured a baseline first: "about 17.5 ms per search (median of 5 runs, range 16.7–22.7 ms)".
- Built `src/searchIndex.ts`: a per-array cached index with the messages pre-sorted, lowercased JSON text, and bitsets for every 1-, 2- and 3-character substring. `searchMessages` keeps its signature.
- Checked old vs new on 3,021 generated queries: identical IDs and order. Added one test for the non-ASCII path.
- How it measured: a vitest file that repeats the same 20 queries 7 times in a warm process; 5 runs of "before", then 5 runs of "after" (not alternated).
- Report: "Search is about 160x faster … Results are unchanged." It listed the costs: first search ~120 ms (first render ~100 ms slower), ~14 MB memory, and the index is keyed on array identity. It asked two follow-up questions (move the index build off the first render; stop matching JSON keys). Unattended, nobody answered, and it left both as they were.

Transcript and report: [`spike/part-5/runs/run-a/`](../spike/part-5/runs/run-a/).

### Run B: "Make search 100x faster. Be empirical: prove it." (18 min 38 s, then 2 min 19 s)

Turn 1:
- Kept the old `search.ts` as a baseline, profiled the per-call cost (`JSON.stringify`, `RegExp` construction, matching, sorting).
- Checked old vs new on 4,632 queries (and very long messages): identical results.
- Profiled the index build, tried leaner layouts and hash-bucket sizes, checked machine load when timings swung, measured a jsdom keystroke through React.
- Report: "about **193x faster** in steady state … 1.52 ms in total instead of 292 ms … median of 5 alternating runs per side", the first non-empty search pays ~190 ms, ~36 MB of memory.

Turn 2, `/benchmark-checklist on that result`:
- Wrote the claim it would ship, then named two gaps: "Each query was timed 30 times in a row, which flatters the new side, since its index stays hot in the CPU cache (question 2). And I never profiled the new query path (question 1)."
- Re-ran with caches flushed and queries rotated, and profiled the query path.
- Report: "**Verdict: faster, but the number I gave you was too high.** … 138x faster in total across the 17 queries: 325 ms → 2.36 ms, median of 5 alternating runs, range 2.21–3.14 ms after. Leaving out the three queries with no matches, it's 116x. … Use 138x."
- Question 1 (limiter): ~32% of CPU in `trigramMatches`; cost is confirming candidates and building the result array. Question 6 (does the user feel it): a keystroke through React went 18.0 ms → 1.39 ms (~13x); the first keystroke got slower, ~35 → ~172 ms. Question 7 (did it happen): caught a bug in its own bucket-size experiment, where two variants timed at ~0 ms because they returned nothing.

Transcripts and reports: [`spike/part-5/runs/run-b/`](../spike/part-5/runs/run-b/).

## Reading the skills

- `principle-explain-the-number`: "Write the decision before you run. Name the result that would change it, and the noise floor." "Ask 'why not double?' … A guess from reading the code is not a limiter." "List what else the number could be measuring … and rule out each one with evidence." "Keep the run count, the spread, and the limiter with the number."
- `benchmark-checklist`: question 3, "Removing a piece that takes 10% of the run can make the run at most about 11% faster. A result past a limit measured something other than the work, such as a cache, a no-op, or a bug." Question 5, "Run each side at least 5 times, alternating … Report the median and range." Question 7, "Lazy code … and timeouts produce numbers for work that never happened." Report: "Lead with the verdict: faster, slower, no measurable difference, or inconclusive. … Call the verdict inconclusive when you claim a difference but cannot name the limiter."

## Talk quotes

Lauren Tan, "All Code Is Slop (Except Mine)", AI Engineer CODE 2026, https://youtu.be/O_zcc6Xl12g. Times are YouTube playback times (start of the quoted words).

- **2:32** "Verification, both runtime and formal, are great tools to layer on to find bugs and check properties and the invariants in your system … and also help you check whether or not the agent understood your goals and your intent."
- **12:11** "She says that 70% of her daily tokens go into verification. And I'd say that that tracks with what I see as well, that most of my token usage goes to verification."
- **12:41** "Agents drastically cut this cost down. And really, we are entering a golden age of software testing and verification."

## Sources

- poteto, "your prompts should feel a little delusional", 28 Nov 2026: https://x.com/poteto/status/2126754224843473374
- poteto, "it's kind of a cheat code to sprinkle in 'empirical(ly)' into your prompts", 29 Nov 2026: https://x.com/poteto/status/2127183911050690606
- Addy Osmani, "aim higher with agents than feels reasonable", 28 Nov 2026: https://x.com/addyosmani/status/2126789804600029549
- pstack: https://github.com/cursor/plugins/tree/main/pstack (`skills/principle-explain-the-number/SKILL.md`, `skills/benchmark-checklist/SKILL.md`)
- Rob Pike, "Notes on Programming in C", 1989, Rule 2: https://www.lysator.liu.se/c/pikestyle.html
- Donald E. Knuth, "Structured Programming with go to Statements", *ACM Computing Surveys* 6(4), 1974: https://doi.org/10.1145/356635.356640
- Richard P. Feynman, "Cargo Cult Science", Caltech commencement address, 1974: https://calteches.library.caltech.edu/51/2/CargoCult.htm
- Brendan Gregg, "Active Benchmarking": https://www.brendangregg.com/activebenchmarking.html

## Next

Part 6 uses `/statechart`: find the hidden rules in the app and prove them, or find a counterexample.
