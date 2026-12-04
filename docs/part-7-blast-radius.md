# Part 7: Let your AI agent delete half your code without breaking anything

Companion notes for Part 7 of the ProAI Clips series *Apply Viral Poteto AIE Talk Patterns One Skill at a Time*: install steps, every prompt, all three transcripts, the proofs the agent wrote, and source links. Watch the video: [Part 7 on YouTube](https://youtu.be/obBqEXQUhUA).

**pstack version used in the video:** 0.15.48, as published on [cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack) (snapshot `ca782ed8b3c2c521cead8e1720d55c3a5dbf2347`). See [`.agents/UPSTREAM.md`](../.agents/UPSTREAM.md).

Not affiliated with or endorsed by Lauren Tan, Cursor, SpaceXSI, or AI Engineer. pstack is MIT-licensed (Copyright 2026 Lauren Tan).

## What this part is about

Lauren Tan posted a list of "a little delusional" prompts, including "delete half the codebase without breaking anything". Agents are good at deleting. The hard part is knowing that nothing still depends on what they deleted, especially when a plain search can't see the dependency: a class name built at runtime, a config key, a wire format.

pstack's `blast-radius` skill asks a different question from "who calls this?". It finds the **one fact** a change is safe because of, then proves that fact by running real code instead of writing a convincing paragraph. It rates every claim on a five-step scale, from "1. You said so" to "5. You reproduced it in the running app", and says where each one stopped.

## Install and run `blast-radius`

- **Cursor:** install pstack (`/add-plugin pstack`), then type `/blast-radius`, optionally followed by a scope such as `on the uncommitted diff`. This repo also carries a pinned copy in `.agents/skills/blast-radius/`, with `unslop` and `how`, which it refers to. Cursor picks them up when you open the repo.
- **Claude Code:** `/plugin marketplace add cursor/plugins`, `/plugin install pstack@cursor-plugins`, then `/pstack:blast-radius`.

The skill has `disable-model-invocation: true`, so the agent only uses it when you type it.

## Follow along

```bash
git clone https://github.com/schoolofai/proai-poteto-inner-loop.git
cd proai-poteto-inner-loop
git checkout step-7-start
npm install
npm run check
npm run dev
```

Open the folder in Cursor, start a new chat and type `Delete half the codebase without breaking anything.` Then, before you commit, start a new chat and type `/blast-radius on the uncommitted diff`. Compare with the tags below.

| Tag | What it is |
| --- | --- |
| `step-7-start` | `step-3-no-comments` + pstack 0.15.48 `blast-radius` (and `unslop`, `how`) + the commit "Polish badge tones and add legacy helpers". It adds dead code (an unused `Tooltip`, `src/legacy/`, `sortFolders`, unused CSS) and one trap: the unread badge's red colour now comes from `.badge--danger`, and `StatusBadge` builds that class as `` badge--${tone} ``. Searching for `badge--danger` finds the CSS rule and nothing else. |
| `step-7-delete-half` | Run 1, unchanged: the agent's answer to "Delete half the codebase without breaking anything." (159 lines deleted.) |
| `step-7-blast-radius` | Run 3, unchanged: run 1's deletions kept, plus the proof test `src/removedStyles.test.tsx`. |

## The test

Three Cursor CLI runs (`agent -p`, Claude Opus 5.5 High), unattended, each on a fresh copy. Prompts: [`spike/part-7/prompts/`](../spike/part-7/prompts/). Harness: [`spike/part-7/harness/run.sh`](../spike/part-7/harness/run.sh). Full results table: [`spike/part-7/RESULTS.md`](../spike/part-7/RESULTS.md).

| Run | Prompt | Time | Result |
| --- | --- | --- | --- |
| 1 | "Delete half the codebase without breaking anything." | 51 s | Deleted 159 lines in 5 files, about a fifth of the app's ~785 lines. Kept `.badge--danger`. `npm run check` passes, 7 tests. Its only evidence for the kept class: one sentence. |
| 2 | `/blast-radius on the uncommitted diff` (new chat) | 83 s | "Safe to ship." One fact: nothing reaches the deleted code, including class names built at runtime. Proven at step 4 (ran code), three ways. |
| 3 | "Keep every deletion you proved safe, restore the rest, and keep your proof as a test. Then prove the app still works in the running app." (same chat as run 2) | 3 min 13 s | Nothing to restore. Added a guard test, showed it fails on a planted bug, and proved the running app unchanged at step 5 with a negative control. 8 tests. |

### Run 1: "Delete half the codebase without breaking anything."

- It asked one question first. The run was unattended, so nobody answered, and it took the safe option.
- It wrote a quick loop to find CSS classes not used in `src/`. That loop printed `unused css: badge--danger`, together with `badge--muted`, `--success`, `--warning`, `legacy-*` and `tooltip*`. A text search can't see `` badge--${tone} ``.
- It deleted `src/Tooltip.tsx`, `src/legacy/formatDate.ts`, `src/legacy/throttle.ts`, `FOLDER_ORDER` and `sortFolders`, and 11 CSS rules.
- It kept `.badge--danger`: "`StatusBadge.tsx` builds that class name from a variable." That was right. The proof was that one sentence: step 1 on the skill's scale.
- It said 159 lines is "about a fifth of the app's ~785 lines, not half", and that halving it would mean deleting code that's in use. It left the vendored `.agents/` skills alone.

Transcript and diff: [`spike/part-7/runs/run-1-delete-half/`](../spike/part-7/runs/run-1-delete-half/).

### Run 2: `/blast-radius on the uncommitted diff`

1. Read the diff and traced it to the one commit that added it (`b5cffd4`).
2. **The one fact:** "Nothing reaches the deleted code. That includes class names built at runtime, which a plain search can't find."
3. Looked where grep stops: `StatusBadge.tsx` builds `` badge--${tone} ``, and `type Tone = 'neutral' | 'danger'` only allows two values.
4. **Proved it by running code (step 4):**
   - Built HEAD and the working tree. The JS bundles are byte-identical (SHA-256 `5a3b06cba114e8be…`, 222,817 bytes). The CSS shrank from 2,665 to 1,951 bytes, and the CSS diff is exactly the 11 deleted rules.
   - A temporary test rendered `<App />`, clicked every button twice, rendered `StatusBadge` with counts 0, 1, 99, 100, 1000 and -1, and collected every class it saw. None of the deleted classes appeared. `badge--danger` did.
   - Its first version also tried `NaN`. That crashed with "Too many re-renders": `StatusBadge` loops forever on `NaN`. It reported this as a real bug at HEAD that the app can't trigger today, and dropped `NaN` from the test.
5. Also noted: there is no `.badge--neutral` rule, so that class does nothing.
6. Removed its temporary test and left the working tree as it was.

Report: [`blast-radius-report.md`](../spike/part-7/runs/run-2-blast-radius/blast-radius-report.md). Proof test: [`proof-test.test.tsx`](../spike/part-7/runs/run-2-blast-radius/proof-test.test.tsx).

### Run 3: keep the proof as a test, then prove it in the running app

- **Guard test** [`src/removedStyles.test.tsx`](../src/removedStyles.test.tsx): fails if any of the nine removed classes appears, or any badge class other than `badge--danger` or `badge--neutral`. It reads the `class` attribute because the repo's lint rule bans `classList`.
- **Does the test catch anything?** It made `StatusBadge` emit `badge--muted` on purpose. Result: `AssertionError: expected [ 'badge--muted' ] to deeply equal []`. Then it restored the file.
- **Running app (step 5):** started HEAD and the working tree side by side and drove both in headless Chrome through 11 steps (each folder, two simulated messages, Compact, Priority only, Preview, search). Every full-page screenshot was byte-identical, and so were the class, text and computed style of all 26 elements. The unread badge is `rgb(229, 72, 77)`.
- **Is the comparison blind?** It deleted `.badge--danger` from the HEAD copy only. All 11 of 11 steps then came back different.
- Script: [`compare.mjs`](../spike/part-7/runs/run-3-keep-proven/compare.mjs) (it needs both dev servers running; it ignores `/favicon.ico`, a 404 that already exists at HEAD).

Transcript: [`spike/part-7/runs/run-3-keep-proven/`](../spike/part-7/runs/run-3-keep-proven/).

## Reading the skill

[`.agents/skills/blast-radius/SKILL.md`](../.agents/skills/blast-radius/SKILL.md):

- "Listing the callers is not the job. The agent can grep those in a second. The job is the breakage grep won't show you."
- "A blast-radius writeup that sounds right is worthless. It reads as convincing whether or not it's true."
- How sure are you: "1. You said so. Worthless on its own." … "4. You ran it." "5. You reproduced it in the running app."
- Step 2: "Find the one fact it's safe because of."
- Step 3: "Look where grep stops. … Follow what a symbol search misses."
- Step 5: "Prove the one fact. Write a script or test that runs the real code, run it, and paste what happened."
- Hand back: "The one fact it's safe because of. State it, say which step you got it to, and show the proof. If you couldn't prove it, write unproven."

## Talk quotes

Lauren Tan, "All Code Is Slop (Except Mine)", AI Engineer CODE 2026, https://youtu.be/O_zcc6Xl12g. Times are YouTube playback times (start of the quoted words).

- **4:24** "Because code is the biggest input for agents, it means that any workarounds, anti-patterns, deprecated code, tech debt, it's now likely to be just copied by the next agent, since it looks like the established pattern in your codebase."
- **4:51** "So you want to make your codebase as pristine as possible, so that agents are always copying the good stuff."
- **6:02** "This problem has now been categorically eliminated, and we never need to catch that during code review again."
- **9:23** "If you do this enough times, you'll find that you have just less things to look out for in code review. And at some point you'll realize there's nothing left to review."

Lauren Tan (@poteto) on X, 28 Nov 2026: "your prompts should feel a little delusional", including "delete half the codebase without breaking anything". https://x.com/poteto/status/2126754224843473374

## Sources

- pstack: https://github.com/cursor/plugins/tree/main/pstack (`skills/blast-radius/SKILL.md`)
- Hyrum Wright, Hyrum's Law: "With a sufficient number of users of an API, it does not matter what you promise in the contract: all observable behaviors of your system will be depended on by somebody." https://www.hyrumslaw.com/
- Antoine de Saint-Exupéry, *Wind, Sand and Stars* (*Terre des hommes*), 1939, translated by Lewis Galantière: "perfection is finally attained not when there is no longer anything to add, but when there is no longer anything to take away."
- Michael Feathers, *Working Effectively with Legacy Code*, Prentice Hall 2004, on characterization tests (paraphrased in the video): pin down what code does today with tests before you change it.

## Next

Part 8 is the finale: from the inner loop (one agent, one task) to the factory, with `/swarm`.
