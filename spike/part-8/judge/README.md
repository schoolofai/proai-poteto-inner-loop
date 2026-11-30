# Part 8 independent judge

Written before either swarm run. Neither tree contains it, so no worker saw it.

1. `scan_added.sh` — added lines in production `src/` that use the delay helper (`deferVisualClass`), timers, or `classList` (the Part 1 timer check and the Part 2 lint rule, applied to the new code only, so the old slop doesn't count against a worker).
2. `part8.judge.test.tsx` — one behaviour test per feature, copied into the worker branch as `src/part8.judge.test.tsx`: the feature does what the brief says, and its style is there on the click rather than arriving later.
3. `shoot.py` — the same check in real Chrome against the running app, with a screenshot per feature.
4. The branch's own checks (`npm run check` where it exists; otherwise lint, tests and typecheck).
