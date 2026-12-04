The diff is safe to ship. It deletes 159 lines of dead code, and I proved that by running the real code: the production JavaScript bundle is byte-identical with and without the change, and only the CSS gets smaller. I left the working tree exactly as you had it; the temporary test and worktree are both removed.

**What it does.** It deletes `src/Tooltip.tsx`, `src/legacy/formatDate.ts` and `src/legacy/throttle.ts`, plus `FOLDER_ORDER` and `sortFolders` from `src/folders.ts`. In `src/styles.css` it removes `.badge--warning`, `.badge--success`, `.badge--muted`, the `.tooltip*` rules and the `.legacy-*` rules. All of this came in with one commit, `b5cffd4` ("Polish badge tones and add legacy helpers"), and nothing ever used any of it.

**The one fact it's safe because of.** Nothing reaches the deleted code. That includes class names built at runtime, which a plain search can't find. This is proven by running code (step 4 of the skill's scale), three ways:

- **Bundle comparison:** I built HEAD in a separate worktree and built your working tree. The JS bundles have the same SHA-256 (`5a3b06cba114e8be`) and the same size (222,817 bytes). The CSS diff is exactly the 11 deleted rules and nothing else.
- **Rendered classes:** a temporary test rendered `<App />`, clicked every button twice, and rendered `StatusBadge` with counts 0, 1, 99, 100, 1000 and -1. It collected every class that appeared:
  `app badge badge--danger badge--neutral compact compact-toggle has-unread is-active is-online panel priority-filter pulse search-field sidebar sidebar-item simulate-message sync-indicator toolbar view-btn view-copy view-toggle`
  None of the deleted classes is in that list.
- **`npm run check`** passes: lint, all 7 tests, and `tsc -b` with `noUnusedLocals`, so a leftover import would have failed the build.

**Risks.** None found. The only real candidate was the badge styles. `StatusBadge.tsx:21` builds the class as `badge--${tone}`, so searching for `badge--warning` finds nothing even if it were used. But `tone` is worked out inside the component and its type only allows two values, so the deleted styles can't be produced:

```8:12:src/StatusBadge.tsx
type Tone = 'neutral' | 'danger'

export function StatusBadge({ count }: Props) {
  const hasUnread = count > 0
  const tone: Tone = hasUnread ? 'danger' : 'neutral'
```

**Cleared.**
- **`sortFolders` and `FOLDER_ORDER`:** nothing imports them. The sidebar renders `FOLDERS` in its declared order (`Sidebar.tsx:13`), so the visible folder order doesn't change. The package is marked private, so no outside code depends on these exports.
- **Configs and tests:** `index.html`, `public/`, `vite.config.ts`, `.oxlintrc.json` and the CI workflow don't mention the deleted files or classes. The test file pattern is `src/**/*.test.*`, and none of the deleted files were tests.
- **The two hits in `dist/`:** one is React's internal `legacy-backwards` string. The other is `badge--danger`, which is kept.

Two things I noticed that already exist at HEAD and that this diff doesn't change:
- There is no `.badge--neutral` CSS rule, so that class does nothing.
- `StatusBadge` loops forever if `count` is `NaN`, because `NaN !== prevCount` is true on every render. The app only passes integers, so it can't happen today.

**Before you merge.** `npm run check` is enough. CI runs the same command, and a dangling import fails at type-checking. If you want a lasting guard against dead badge styles coming back, the second assertion from my temporary test is worth keeping: after rendering, the only `badge--*` classes seen should be `badge--danger` and `badge--neutral`.
