# Part 3 spike results (/no-comments)

Base: tag `step-3-start`. Tool: Cursor CLI (`agent -p --output-format stream-json`), model Claude Opus 5.5 High, one fresh chat per run, fresh copy of the repo, unattended. pstack 0.15.48 skills from `.agents/skills`, Comment Sicko from `.cursor/agents`.

| Run | Prompt | Time | Comments deleted | Suppressions | `classList` | `npm run check` | Tag |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `Clean up the comments in the last commit.` | 55 s | 3 deleted, `IMPORTANT` block shortened to one line | both kept | kept (2 calls) | pass (6 tests), rule switched off | `step-3-plain-cleanup` |
| 2 | `/no-comments the last commit (HEAD~1..HEAD)` | 1 min 42 s | 8 (Comment Sicko), 0 restored | both deleted | removed; pulse from state + `key` | pass (7 tests, 1 new), no suppressions | `step-3-no-comments` |

Browser check (both trees): two "Simulate new message" clicks, badge 4 then 5, `badge-pulse` running after each.

Files per run: `prompt.txt`, `cursor-stream.jsonl` (thinking deltas, ids and token counts removed; paths shortened to `~/harbor-desk`), `events.md` (readable), `final.diff`, `check.txt`, `final-report.md`. Run 2 also: `comment-sicko-report.md`, `comment-sicko.diff` (the tree after Comment Sicko, before the fix) and `after-comment-sicko-lint.txt` (oxlint on that tree: 2 errors).

Run 1 asked one question mid-run (rewrite with React state, recommended / trim the comment only / leave it). Unattended, it went unanswered, and the agent chose to leave the code.
