I'll look at the last commit to see what comments it added.`npm run check` passes now, but only because the two `oxlint-disable` comments silence the `classList` ban. I'll remove the comments that just restate the code first, since those are clear-cut.Since you skipped the question, I'll take the conservative route and leave the code as is. I'll only trim the "IMPORTANT" comment to the real constraint and fold the `// force reflow` note into it.I've cleaned up the comments from the last commit, but `StatusBadge.tsx` still breaks the repo rule that classes come from React state. The lint check only passes because two `oxlint-disable` comments switch it off there. `npm run check` passes and the edits aren't committed yet.

- **`App.tsx`:** I deleted `// bump unread count`.
- **`formatCount.ts`:** I deleted the doc comment, which only repeated the three-line function.
- **`StatusBadge.tsx`:**
  - I deleted `// render the badge`.
  - I merged the "IMPORTANT: do not remove…" comment and `// force reflow` into one line: `// Re-adding \`pulse\` only restarts the animation if a reflow happens after removing it.` That drops the history about the earlier state-based attempt and the "React won't restart" claim, which isn't accurate.

The real fix is to drive the pulse from React state and use it as the badge's `key` instead of editing `classList` directly. That would remove the effect, both refs and every remaining comment. It changes how the badge works, so I haven't done it; tell me if you want it.