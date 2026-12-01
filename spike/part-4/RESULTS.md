# Part 4 runs: results

All runs: Cursor CLI 2026.11.22, `agent -p --output-format stream-json --trust --force --model claude-opus-5-5-high`, unattended, each on a throwaway worktree. API keys and tokens were unset in the agent's environment (see `harness/run.sh`).

| Run | Base | Prompt | Wall time | Product code changed | `npm run check` | Real-browser result |
| --- | --- | --- | --- | --- | --- | --- |
| run-0-cold | step-4-start | prompts/run-0-cold.txt | 17 s | No | Pass (7 tests) | Not run. Answered "Yes, the List/Preview switch works" |
| run-1-create | step-4-start | prompts/run-1-create.txt | 425.6 s | No (skill only, tag step-4-skill) | Pass | Found View buttons blocked by the sync badge; proof run on folder navigation, 24 actions |
| run-2-verify | step-4-skill | prompts/run-2-verify.txt | 77 s | No | Pass | Mouse Preview/List blocked ("sync-indicator intercepts pointer events"); keyboard works |
| run-3-fix | run-2 chat (resumed) | prompts/run-3-fix.txt | 49 s | 1 line, src/styles.css (tag step-4-verify) | Pass (7 tests) | Mouse Preview and List switch both ways; Synced unchanged |

Run 1's raw stream is not published (see docs/part-4-verify.md). Local paths are replaced with `<throwaway-dir>`, `<video-work-dir>` and `<cursor-home>`. Chrome logs are omitted from the evidence folders.
