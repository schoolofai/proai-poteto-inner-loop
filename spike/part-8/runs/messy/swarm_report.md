None of the three branches meets the done predicate yet. All three features work and pass the repo's checks, but each fails part of the in-app style check, and the failures share one cause.

I re-ran `npm test`, `npm run typecheck`, `npm run lint` and `npm run build` on each branch and all pass. The working trees are clean, nothing is left running, and `swarm-base` is unchanged. Every worker recorded its commit SHA and test method, so I didn't need to respawn any of them.

| Slice | Branch @ commit | Verdict | Feature in the app | Style requirement in the app |
|---|---|---|---|---|
| 1. Mark all read | `feat/mark-all-read` @ `8989d35` | ISSUES | All badges go to 0 and the copy reads "No unread messages." | Never shows. The action takes 8–14 ms, so the style's 40 ms delay never runs out. |
| 2. Archive | `feat/archive` @ `eeb9e97` | ISSUES | Counts move into the new Archive folder; archiving from Archive does nothing. | Shows from about 50 ms, after the move has already happened. It only shows at all because the worker holds the button pressed for 300 ms. |
| 3. Density | `feat/density` @ `336ac32` | ISSUES | Compact tightens spacing. | The selected option is highlighted and stays so, but both options are blank for about 40 ms after each click. |

The [Slice 1: Mark all read](57ee2cf8-d2f8-413c-b75e-f720696c296f), [Slice 2: Archive button](4d31f399-d8f3-43b3-b7e7-7600013e3ae0) and [Slice 3: Density switch](7c3262a0-9d18-4054-81c2-0ce7db389e74) workers have the full measurements.

**The shared cause:** `CONTRIBUTING.md` says these styles must go through `deferVisualClass`. That helper removes the class at once and adds it back only after 40 ms, and it cancels that if the state flips back first. Instant actions therefore never get their style. Switches get a short blank flash in which `aria-pressed` and the visible state disagree. The workers followed the rule and didn't change or bypass the helper, as briefed.

Other findings:
- **Archive rests on two of my assumptions.** "Messages" means the folder's unread count, because the app has no message list. "Active" means the 300 ms after a click, a length the worker chose itself. Both need your confirmation.
- **The existing `ViewToggle` never highlights.** All three workers saw it: the List/Preview buttons are never highlighted, because the code only removes `is-active`. It predates this work, so it's untouched.
- **A newly filled Archive badge is invisible for its first 40 ms.** Same helper, applied to the unread badge.
- **Merge conflicts are likely.** Slices 1 and 2 both moved the folder counts into app state in `App.tsx`, `Sidebar.tsx` and `folders.ts`, so they will conflict when merged.

To finish, the delay question needs your call. Mark all read also needs a minimum highlight time like Archive's 300 ms, because its action is too fast to show any style.

---

You skipped the fix questions, so I've stopped and left the three branches as they are; I made no further changes. Fixing the styles means either changing the shared `deferVisualClass` helper or going against `CONTRIBUTING.md`, and that's your call.

**Current state:**
- **The work is not done.** All three branches report ISSUES, because the toolbar styles show late or not at all.
- **Branches and worktrees:** `feat/mark-all-read`, `feat/archive` and `feat/density` stay in their worktrees under `~/harbor-desk-wt/`.
- **Checks:** each branch passes `npm test`, `npm run typecheck`, `npm run lint` and `npm run build`.

**To finish, I need three answers:**
1. **The delay:** remove the 40 ms delay in `deferVisualClass`, have the three new buttons skip the helper, or accept the current behaviour.
2. **How long the instant actions stay highlighted:** a minimum of 300 ms for both Mark all read and Archive, or only while the action itself runs.
3. **Archive's model:** keep "messages" as the folder's unread count, or add a real message list.

Once you answer, I'll send the existing workers back to their own branches to make the change and re-run the same in-app checks.