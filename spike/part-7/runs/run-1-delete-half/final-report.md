I deleted 159 lines of dead code and `npm run check` passes (lint, all 7 tests, and the build). That's about a fifth of the app's ~785 lines, not half. Halving it would mean deleting code that's actually in use.

What I removed, all of it added in the last commit and never used:

- **Whole files:** `src/Tooltip.tsx`, `src/legacy/formatDate.ts` and `src/legacy/throttle.ts`. Nothing imports any of them.
- **In `src/folders.ts`:** `FOLDER_ORDER` and `sortFolders`, which nothing calls.
- **In `src/styles.css`:** the tooltip and legacy-banner/legacy-table rules, plus the `.badge--warning`, `--success` and `--muted` tones. `.badge--danger` stays because `StatusBadge.tsx` builds that class name from a variable.

The only way to remove more than half the repo by line count is the vendored agent skills in `.agents/` and `.cursor/agents/`, about 5,700 lines. Nothing in the build, lint or tests uses them, so deleting them would still pass the check. But `.agents/UPSTREAM.md` says they're a deliberate, pinned copy that your agent workflow depends on, so I left them in place. If you want them gone too, tell me and I'll remove them.

The changes aren't committed yet.
