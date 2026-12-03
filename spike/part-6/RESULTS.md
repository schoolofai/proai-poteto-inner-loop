# Part 6 spike results: `/statechart` on the Sync now button

Cursor CLI (`agent -p`, Claude Opus 5.5 High), pstack 0.15.48 `statechart`, one chat with two follow-ups, on a fresh copy of `step-6-start`. Env scrubbed of keys and tokens (see `harness/run.sh`).

| Step | Prompt | Agent time | Result |
| --- | --- | --- | --- |
| 1 | `prompts/1-statechart.txt` | 101.6 s | TLC: 17 states, 28 steps. `BadgeShowsLatestSync` breaks; shortest path 3 steps; 4 red chart states (chart 11 states / 18 arrows). Replayed both paths in a throwaway test (deleted); no repo changes. |
| 2 | `prompts/2-replay.txt` | 49.5 s | New test fails at step 3 (expected "Syncing…", received "Synced"); `npm run check` 1 failed / 9 passed. Tag `step-6-replay`. |
| 3 | `prompts/3-fix.txt` | 43.6 s | `useRef` latest-press counter; reply updates the badge only if it is the latest. Spec: only the two finish actions changed; invariant unchanged. Re-run: 13 states / 22 steps, rule holds; 3 presses: 40 states / 89 steps, holds. `npm run check` 10/10. Tag `step-6-statechart`. |

Browser (headless Chrome, `?syncPlan=`): `browser/*.json`, badge text sampled every 250 ms.
