# Part 7 results

All runs: Cursor CLI `agent -p --output-format stream-json`, Claude Opus 5.5 High, pstack 0.15.48 pinned in `.agents/skills/`, unattended, on a fresh copy of `step-7-start`. Run 2 is a new chat on run 1's uncommitted diff; run 3 resumes run 2's chat.

| | Run 1 plain | Run 2 `/blast-radius` | Run 3 keep + prove |
| --- | --- | --- | --- |
| Time | 51 s | 83 s | 193 s |
| Lines deleted | 159 (5 files, 11 CSS rules) | none (review only) | none restored |
| `.badge--danger` (runtime class) | Kept, with one sentence of reasoning | Proven reached at runtime | Proven in the running app |
| Highest step reached | 1 (said so) | 4 (ran code) | 5 (running app) |
| Proof | none | identical JS bundle SHA `5a3b06cba114e8be`, 222,817 B; CSS 2,665 → 1,951 B (exactly the 11 rules); rendered-class test | guard test + planted-bug failure; 11-step headless Chrome compare, byte-identical screenshots, 26 elements' computed styles identical; negative control 11/11 different |
| `npm run check` | pass, 7 tests | pass, 7 tests | pass, 3 files, 8 tests |
| Extra findings | its own unused-CSS loop listed `badge--danger` as unused | `StatusBadge` loops forever on `NaN` (exists at HEAD); no `.badge--neutral` rule | `/favicon.ico` 404 at HEAD |

Raw CLI streams are not published; `events.md` in each run folder is the readable transcript (tool calls and results), with local paths shortened.
