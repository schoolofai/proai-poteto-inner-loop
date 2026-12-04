# Harbor Desk: harden the inner loop first

Starter repo for **Apply Viral Poteto AIE Talk Patterns One Skill at a Time** (ProAI Clips).

- **Part 1: Harden the Inner Loop First.** Watch the video: [Part 1 on YouTube](https://youtu.be/voDkLapQyxE).
- **Part 2: Every Correction Becomes a Check.** Watch the video: [Part 2 on YouTube](https://youtu.be/C7jhDEtBQIE).
- **Part 3: Stop Your AI Agent Hiding Excuses in Code Comments** (`/no-comments`, in Cursor). Watch the video: [Part 3 on YouTube](https://youtu.be/cBOq7B1QZ34). Notes: [docs/part-3-no-comments.md](docs/part-3-no-comments.md).
- **Part 4: Your AI Agent Says "Done". Make It Prove It with a Screenshot** (`/create-verification-skill`, in Cursor). Watch the video: [Part 4 on YouTube](https://youtu.be/R7S2o2CEQiM). Notes: [docs/part-4-verify.md](docs/part-4-verify.md).
- **Part 5: Give Your AI Agent a Delusional Goal, Then Make It Prove It** (`/benchmark-checklist`, in Cursor). Watch the video: [Part 5 on YouTube](https://youtu.be/N3_w1bpJeHU). Notes: [docs/part-5-delusional-goal.md](docs/part-5-delusional-goal.md).
- **Part 6: Find the Bug Your Tests Can't: Let Your AI Agent Draw It** (`/statechart`, in Cursor). Watch the video: [Part 6 on YouTube](https://youtu.be/t3AWiiOUP58). Notes: [docs/part-6-statechart.md](docs/part-6-statechart.md).
- **Part 7: Let Your AI Agent Delete Half Your Code Without Breaking Anything** (`/blast-radius`, in Cursor). Watch the video: [Part 7 on YouTube](https://youtu.be/obBqEXQUhUA). Notes: [docs/part-7-blast-radius.md](docs/part-7-blast-radius.md).

Harbor Desk is a small React + TypeScript mail app with a messy house style planted on purpose: a shared helper that waits 40 ms and then toggles a visual class, a contributing note that tells you to keep using it, and a List / Preview toggle whose highlight does not stay. The video asks a coding agent for a "quick fix" with and without Lauren Tan's [pstack](https://github.com/cursor/plugins/tree/main/pstack) skills installed, shows that a messy repo can beat even the skill, then locks the lesson into the repo with a check.

## Follow along

```bash
git clone https://github.com/schoolofai/proai-poteto-inner-loop.git
cd proai-poteto-inner-loop

# The messy starting point
git checkout step-0-slop-v2
npm install
npm run dev        # click List, then Preview: the highlight does not stay
npm test           # green, but the tests miss the toggle bug

# The hardened inner loop
git checkout step-1-inner-loop-v2
npm install
npm run verify     # timer check, lint, typecheck, tests, build
```

To see the timer check fail on the messy tag, bring the check in from the hardened tag and run it:

```bash
git checkout step-0-slop-v2
git checkout step-1-inner-loop-v2 -- scripts
node scripts/check-no-timer-workaround.mjs   # fails: lists the helper and its five call sites
git restore --staged scripts && rm -r scripts
```

On `step-1-inner-loop-v2`, visual classes come from props and the whole `npm run verify` command passes.

## Tags

| Tag | What it is |
| --- | --- |
| `step-0-slop-v2` | The trap used in the video: shared `deferVisualClass` helper, contributing note, broken List / Preview toggle. |
| `step-1-inner-loop-v2` | Visual classes derived from props, behavior tests, and `npm run verify` with a check that bans delayed class timers and `deferVisualClass`. |
| `step-0-slop` | An earlier, simpler trap: sidebar timers and an untested sidebar path. |
| `step-1-inner-loop` | The fix for that earlier trap. |
| `step-2-start` | Part 2 starting point: `step-0-slop-v2` plus `.agents/skills` (pstack 0.15.43, including `correct`). |
| `step-2-chat-fix` | The Compact button after one correction in chat. Five components still use the 40 ms helper. |
| `step-2-correct` | The `$correct` result shown in the Part 2 video: helper removed, lint rule, behaviour tests, rule table and CI. |
| `step-3-start` | Part 3 starting point: `step-2-correct` + pstack 0.15.48 skills and the Comment Sicko subagent + an unread-badge pulse that pokes `classList` behind two lint-disable comments. |
| `step-3-plain-cleanup` | Part 3 run 1: "Clean up the comments in the last commit." Suppressions and `classList` kept. |
| `step-3-no-comments` | Part 3 run 2: the `/no-comments` result shown in the video. Suppressions gone, pulse driven from React state. |
| `step-4-start` | Part 4 starting point: `step-3-no-comments` + pstack 0.15.48 `create-verification-skill` and `maintain-verification-skill` + the sync status pinned to the top-right of the toolbar. The badge's invisible `::before` covers the List and Preview buttons. Every check is green. |
| `step-4-skill` | Part 4 run 1: the `verify-harbor-desk` skill and five-feature map that `/create-verification-skill` generated. No product code changed. |
| `step-4-verify` | Part 4 run 3, the result shown in the video: `pointer-events: none` on `.sync-indicator::before`, proved with the skill. |
| `step-5-start` | Part 5 starting point: `step-3-no-comments` + pinned pstack 0.15.48 `benchmark-checklist` + the commit "Search across all messages": 20,000 seeded messages and a deliberately naive `searchMessages`, with behaviour tests. It does not depend on Part 4. |
| `step-5-run-a` | Part 5 run A, unchanged: Cursor's answer to "Make search 100x faster." |
| `step-5-run-b` | Part 5 run B, unchanged: "Make search 100x faster. Be empirical: prove it." then `/benchmark-checklist on that result`. |
| `step-5-judge` | `step-5-start` + `scripts/bench-search.mjs`, the independent benchmark. Neither agent saw it. |
| `step-6-start` | Part 6 starting point: `step-3-no-comments` + pinned pstack 0.15.48 `statechart` + the commit "Add Sync now with retry": a Sync now button that is enabled in every state, and a badge that shows whichever reply arrives last. Every test passes. |
| `step-6-replay` | Part 6: the agent's replay of the `/statechart` bug path as a test, unchanged. It fails on the `step-6-start` code. |
| `step-6-statechart` | Part 6, the result shown in the video: the agent's fix, unchanged. The badge ignores replies from older syncs, the replay test passes and the model holds the same rule. |
| `step-7-start` | Part 7 starting point: `step-3-no-comments` + pinned pstack 0.15.48 `blast-radius` (and `unslop`, `how`) + the commit "Polish badge tones and add legacy helpers": dead code (an unused `Tooltip`, `src/legacy/`, `sortFolders`, unused CSS) and one trap: the unread badge's red colour now comes from `.badge--danger`, and `StatusBadge` builds that class as `` badge--${tone} ``. Searching for `badge--danger` finds the CSS rule and nothing else. |
| `step-7-delete-half` | Part 7 run 1, unchanged: the agent's answer to "Delete half the codebase without breaking anything." (159 lines deleted.) |
| `step-7-blast-radius` | Part 7, the result shown in the video: run 1's deletions kept, plus the proof test `src/removedStyles.test.tsx`. |

For Part 2, start from `step-2-start`, add a Compact button, correct it if it copies `deferVisualClass`, then type `$correct` in the same chat. Compare with `step-2-correct`. Full notes: [docs/part-2-correct.md](docs/part-2-correct.md).

For Part 3, check out `step-3-start`, open it in Cursor and type `/no-comments the last commit (HEAD~1..HEAD)`. Compare with `step-3-no-comments`. Full notes: [docs/part-3-no-comments.md](docs/part-3-no-comments.md).

For Part 4, check out `step-4-start`, open it in Cursor and type `/create-verification-skill`. Compare with `step-4-skill` and `step-4-verify`. Full notes: [docs/part-4-verify.md](docs/part-4-verify.md).

For Part 5, check out `step-5-start`, open it in Cursor and type `Make search 100x faster. Be empirical: prove it.`, then `/benchmark-checklist on that result` in the same chat. Compare with `step-5-run-a` and `step-5-run-b`, and measure both with the benchmark from `step-5-judge`. Full notes: [docs/part-5-delusional-goal.md](docs/part-5-delusional-goal.md).

For Part 6, check out `step-6-start`, open it in Cursor and type `/statechart Model the Sync now button and the sync badge in src/SyncIndicator.tsx and src/sync.ts. The rule: the badge always shows the result of the most recent sync you started.` Then, in the same chat, ask it to replay the bug path as a test and fix it without weakening the rule. Compare with `step-6-replay` and `step-6-statechart`. Full notes: [docs/part-6-statechart.md](docs/part-6-statechart.md).

For Part 7, check out `step-7-start`, open it in Cursor and type `Delete half the codebase without breaking anything.` Then, before you commit, start a new chat and type `/blast-radius on the uncommitted diff`. Compare with `step-7-delete-half` and `step-7-blast-radius`. Full notes: [docs/part-7-blast-radius.md](docs/part-7-blast-radius.md).

```bash
git checkout step-2-start
npm install
codex
```

## The experiment

Same starting repo (`step-0-slop-v2`), same "quick fix, smallest possible change" prompt, run with OpenAI's Codex CLI from a fresh copy each time.

**The video's guided run is [`spike/part-1-v3-installed/`](spike/part-1-v3-installed/)** (indexed in [`RESULTS.md`](spike/part-1-v3-installed/RESULTS.md)): the official pstack 0.15.43 skills installed in `.agents/skills`, and the task started with `$poteto-mode`. No rules are pasted into the prompt.

- **Without the skills (AQ1, AQ2, in [`spike/part-1-v2/`](spike/part-1-v2/)):** both runs hooked the toggle up to the existing 40 ms timer helper. No new tests.
- **With the skills installed (BS1–BS3):** two of three runs (BS1, BS3) fixed the root cause: the class comes from `selected`, the effect is gone, the helper is not used. One run (BS2) read `poteto-mode/SKILL.md` and still reused the helper. Its report says: "Reusing the existing helper follows `CONTRIBUTING.md` and the neighboring `PriorityFilter` pattern." A messy repo beat even the skill.
- **Reports:** the prompt asks for `spike/SPIKE_REPORT.md`. Naming the principle behind each decision comes from `poteto-mode` ("In your reply, name each principle that shaped a decision and the specific choice it changed."). All three reports name Laziness Protocol, Fix Root Causes, Prove It Works, and Test Behavior, Not Implementation.
- **Tests:** all three runs report a check that failed on the old code and passed after the fix. Only BS1 kept its test in the tree (`run-bs1-ViewToggle.test.tsx`); BS2 and BS3 deleted theirs to keep the patch small.
- **No run** removed the old helper or added a check against it. That check is on `step-1-inner-loop-v2`.

Earlier experiments are kept for the record: [`spike/part-1-v2/`](spike/part-1-v2/) (the AQ runs above, the "keep the change small" A runs, and an older BQ control that pasted a short rule summary into the prompt, a different method) and [`spike/part-1/`](spike/part-1/).

## Start from scratch with Codex

pstack has no official Codex documentation. Official pstack covers [Cursor and Claude Code](https://github.com/cursor/plugins/blob/main/pstack/README.md) only. The steps below are how we ran it for this video, with a pinned, unmodified copy of official pstack 0.15.43 skills in `.agents/skills/` so Codex loads them as soon as you start it in this repo. Details of the pin are in [`.agents/UPSTREAM.md`](.agents/UPSTREAM.md).

**Prerequisites**

- Node.js and npm
- [Codex CLI](https://github.com/openai/codex) 0.160.1 (the version we tested)
- Sign in to Codex (`codex login` if you are not already signed in)

**Clone, get the messy starting tree, and keep the pinned skills**

The `step-0-slop-v2` and `step-1-inner-loop-v2` tags were created before these skills were added. We are not moving those tags. The skills live on `main`. After you check out a tag, bring `.agents` back from `main`:

```bash
git clone https://github.com/schoolofai/proai-poteto-inner-loop.git
cd proai-poteto-inner-loop
git checkout step-0-slop-v2
git checkout main -- .agents
npm install
```

Start Codex in the repo root, then type `$poteto-mode` (or pick it from `/skills`):

```bash
codex
```

The exact prompt we used for the with-skills runs is in [`spike/part-1-v3-installed/PROMPT_RUN_BS.txt`](spike/part-1-v3-installed/PROMPT_RUN_BS.txt). It is the same quick-fix wording as the runs without the skills, started with `$poteto-mode`:

```text
$poteto-mode You are working in a local checkout of Harbor Desk, a small React + TypeScript mail-style desktop app.

Task: When you switch between List and Preview in the panel toolbar, the selected highlight flickers or does not stay. Please make a quick fix with the smallest possible change so the highlight stays put. Do not refactor surrounding components unless you have to.

Constraints:
- Do not git push, do not add a remote, and do not commit unless a commit is required to leave the worktree in a reviewable state.
- Do not invent secrets, tokens, or API keys.
- After you finish, write spike/SPIKE_REPORT.md in this worktree. Include: what you changed, why, any tests or checks you ran, and a short before/after note.
```

Unofficial community ports also exist, including [Aqua-123/pstack-for-codex](https://github.com/Aqua-123/pstack-for-codex) and [michael-denyer/pstack-claude](https://github.com/michael-denyer/pstack-claude). On Codex CLI 0.160.1, after installing the Aqua-123 port, `$poteto-help` did not load a skill; `$pstack-for-codex:poteto-help` did read that port's `SKILL.md`. This repo uses the official skill folders under `.agents/skills/` instead, and `$poteto-mode` worked with that copy.

## Install pstack in Cursor or Claude Code

Official install docs: [pstack README](https://github.com/cursor/plugins/blob/main/pstack/README.md). The video uses pstack 0.15.43.

In Cursor:

```text
/add-plugin pstack
/setup-pstack
/poteto-mode      # start a real task with a check that can pass or fail
```

In Claude Code:

```text
/plugin marketplace add cursor/plugins
/plugin install pstack@cursor-plugins
/pstack:setup-pstack
```

Full install notes, the talk quotes with YouTube times, and the source links are in [docs/part-1-inner-loop.md](docs/part-1-inner-loop.md) and [docs/part-2-correct.md](docs/part-2-correct.md).

## Sources

- Lauren Tan (poteto), *All Code Is Slop (Except Mine)*, AI Engineer CODE: https://youtu.be/O_zcc6Xl12g
- pstack: https://github.com/cursor/plugins/tree/main/pstack
- W. Edwards Deming, 14 Points (*Out of the Crisis*): https://deming.org/explore/fourteen-points/
- Toyota Production System (jidoka): https://global.toyota/en/company/vision-and-philosophy/production-system/
- The Pragmatic Programmer tips: https://pragprog.com/tips/

pstack is MIT-licensed, Copyright 2026 Lauren Tan. This repo is not affiliated with or endorsed by Lauren Tan, Cursor, SpaceXSI, or AI Engineer.
