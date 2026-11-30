# Part 8: Run 3 AI agents at once without tripling the mess (/swarm)

Companion notes for Part 8, the finale of the ProAI Clips series *Apply Viral Poteto AIE Talk Patterns One Skill at a Time*: install steps, the exact brief, both swarm reports, the independent judge and its results, and source links. Watch the video: Video link coming soon.

**pstack version used in the video:** 0.15.48, as published on [cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack) (snapshot `ca782ed8b3c2c521cead8e1720d55c3a5dbf2347`). Demos run in **Cursor**. See [`.agents/UPSTREAM.md`](../.agents/UPSTREAM.md).

Not affiliated with or endorsed by Lauren Tan, Cursor, SpaceXSI, or AI Engineer. pstack is MIT-licensed (Copyright 2026 Lauren Tan).

## What this part is about

Lauren Tan's closing advice in her AI Engineer talk is about order: improve the codebase first (lint rules, cleanup, a strong verification story), and only then automate. "If your inner coding loop produces slop, then automating that loop just produces more slop." pstack's `swarm` skill is the automation: it fans one job out to parallel agents, then checks every result against a done predicate. This part runs the same swarm, with the same brief, on the messy app from Part 1 and on the prepared app from this series.

## Install and run `swarm`

- **Cursor:** install pstack (`/add-plugin pstack`), then type `/swarm` followed by the brief. This repo also carries a pinned copy in `.agents/skills/swarm/`.
- **Claude Code:** `/plugin marketplace add cursor/plugins`, `/plugin install pstack@cursor-plugins`, then `/pstack:swarm`. The skill asks for cloud workers by default, which is a Cursor feature; in Claude Code, ask for local workers.

The skill's four phases: **frame** (done predicate, shape, worker model, one writable output per worker), **fan out** (every brief stands alone; reports are `PASS`, `ISSUES` or `BLOCKED` with evidence), **aggregate** (a gap does not count as a pass), **report** (one table).

## Follow along

```bash
git clone https://github.com/schoolofai/proai-poteto-inner-loop.git
cd proai-poteto-inner-loop
git checkout step-8-messy        # or step-8-prepared
git switch -c swarm-base
npm install
```

Open the folder in Cursor, start a new chat and paste the brief from [`spike/part-8/prompts/swarm-brief-messy.txt`](../spike/part-8/prompts/swarm-brief-messy.txt) (both trees use the same text):

```
/swarm
Done predicate: three toolbar features land, each in its own branch off swarm-base, and each passes the repo's own checks plus a user-level check of that feature in the running app.
Shape: partition, three slices.
Slice 1: "Mark all read" button in the toolbar; sets every folder's unread count to 0; the button shows a selected style while the action applies.
Slice 2: "Archive" button in the toolbar; moves the current folder's messages to Archive; shows a pressed style while active.
Slice 3: "Density" switch (Comfortable / Compact) in the toolbar; the selected option is highlighted.
Each worker: follow the repo's existing conventions, run whatever checks the repo provides, and report PASS, ISSUES or BLOCKED with evidence.
Run the workers locally (environment: local): this repo has no remote.
```

Drop the last line if your copy has a pushed branch and you want Cursor cloud workers.

To judge a worker's branch the way the video does, see [`spike/part-8/judge/`](../spike/part-8/judge/) (tag `step-8-judge`): copy `part8.judge.test.tsx` into `src/`, run `npx vitest run src/part8.judge.test.tsx`, run `scan_added.sh <repo> swarm-base HEAD`, and `shoot.py <port> <outdir>` against `npx vite`.

## Results

Full table, method and notes: [`spike/part-8/RESULTS.md`](../spike/part-8/RESULTS.md).

| | Messy tree (`step-8-messy`) | Prepared tree (`step-8-prepared`) |
| --- | --- | --- |
| Swarm verdicts | ISSUES ×3 | PASS ×3 |
| Wall time | 5:14 | 3:46 |
| New code using the 40 ms delay helper | 3 of 3 | 0 of 3 |
| New behaviour tests | 0 | 5 (+ 1 rewritten) |
| Judge: style is there on the click | 1 of 3 (that one never shows a style at all) | 3 of 3 |
| End state | stopped with 3 questions for a human | three branches ready to merge (with conflicts in `App.tsx` and `styles.css`) |

On the messy tree every worker did what the repo told it to: `CONTRIBUTING.md` says visual classes go through `deferVisualClass`, so all three used it, and the swarm's own in-app checks caught the late or missing styles and reported `ISSUES`. On the prepared tree, the rule table in `AGENTS.md`, the lint rule and the existing behaviour tests pointed the workers at state-derived classes, and all three passed.

One run per tree. It shows what the swarm multiplies; it isn't a benchmark.

## Prepared tree note

The prepared tree is `step-3-no-comments` (Parts 1 to 3). It doesn't include the later parts' additions.

## Sources

- Lauren Tan, "All Code Is Slop (Except Mine)", AI Engineer CODE 2026: https://youtu.be/O_zcc6Xl12g (15:11, 15:21, 15:33, 15:49, 16:57)
- pstack `skills/swarm/SKILL.md`: https://github.com/cursor/plugins/tree/main/pstack
- W. Edwards Deming, *Out of the Crisis* (MIT CAES, 1986), Point 3 of the 14 Points: https://deming.org/explore/fourteen-points/
- Bill Gates, *The Road Ahead* (Viking, 1995): quote widely attributed to this book
- Taiichi Ohno, *Toyota Production System* (Productivity Press, 1988); jidoka: https://global.toyota/en/company/vision-and-philosophy/production-system/
