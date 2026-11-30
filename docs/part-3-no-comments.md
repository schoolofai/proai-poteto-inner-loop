# Part 3: Stop your AI agent hiding excuses in code comments

Companion notes for Part 3 of the ProAI Clips series *Apply Viral Poteto AIE Talk Patterns One Skill at a Time*: install steps, every prompt, both transcripts, Comment Sicko's report, the diffs, and source links. Watch the video: [Part 3 on YouTube](https://youtu.be/cBOq7B1QZ34).

**pstack version used in the video:** 0.15.48, as published on [cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack) (snapshot `ca782ed8b3c2c521cead8e1720d55c3a5dbf2347`). From this part on the demos run in **Cursor**. See [`.agents/UPSTREAM.md`](../.agents/UPSTREAM.md).

Not affiliated with or endorsed by Lauren Tan, Cursor, SpaceXSI, or AI Engineer. pstack is MIT-licensed (Copyright 2026 Lauren Tan).

## What this part is about

Agents leave comments that excuse a bad patch, and a lint-disable comment can even switch a rule off. pstack's `no-comments` skill hands your diff to a subagent called Comment Sicko, which deletes every comment that isn't on a short keep list and marks the code each excuse was defending `MUST KILL`. The main agent then fixes that code at the root cause.

## Install and run `no-comments`

- **Cursor:** install pstack (`/add-plugin pstack`), then type `/no-comments`, optionally followed by a scope such as `the last commit (HEAD~1..HEAD)`. This repo also carries a pinned copy: the skill in `.agents/skills/no-comments/` (with `why` and `architect`, which it calls) and the subagent in `.cursor/agents/comment-sicko.md`. Cursor picks both up when you open the repo.
- **Claude Code:** `/plugin marketplace add cursor/plugins`, `/plugin install pstack@cursor-plugins`, then `/pstack:no-comments`.

With no scope it uses your current diff against `main`, including uncommitted changes.

## Follow along

```bash
git clone https://github.com/schoolofai/proai-poteto-inner-loop.git
cd proai-poteto-inner-loop
git checkout step-3-start
npm install
npm run check      # passes, but only because of two lint-disable comments
npm run dev        # click "Simulate new message" to see the badge pulse
```

Open the folder in Cursor, start a new chat and type:

```
/no-comments the last commit (HEAD~1..HEAD)
```

Then run `npm run check` and compare with tag `step-3-no-comments`.

| Tag | What it is |
| --- | --- |
| `step-3-start` | `step-2-correct` + pstack 0.15.48 skills and the Comment Sicko subagent + the commit "Add unread pulse to the sidebar badge". The pulse pokes `classList`, with an `IMPORTANT: do not remove` comment and two `oxlint-disable-next-line no-restricted-properties` lines that switch off the Part 2 rule. |
| `step-3-plain-cleanup` | Run 1, unchanged: Cursor's answer to "Clean up the comments in the last commit." |
| `step-3-no-comments` | Run 2, unchanged: the result of `/no-comments` shown in the video. |

## The test

Two fresh Cursor chats (Cursor CLI, `agent -p`, same model, Claude Opus 5.5 High) on a fresh copy of `step-3-start`, run unattended. Prompts: [`spike/part-3/prompts/`](../spike/part-3/prompts/). Harness: [`spike/part-3/harness/run.sh`](../spike/part-3/harness/run.sh).

| Run | Suppressions removed? | `classList` removed? | Root-cause fix | `npm run check` | Pulse works in browser |
| --- | --- | --- | --- | --- | --- |
| 1 plain cleanup | No (both kept) | No | No (recommended it, asked, left the code) | Passes, with the rule switched off | Yes |
| 2 `/no-comments` | Yes (both) | Yes | Yes: pulse driven from React state, `key` restarts the animation | Passes with no suppressions, 7 tests (1 new) | Yes, twice in a row |

Pulse check: `npm run dev`, two clicks on "Simulate new message", inbox badge 3 → 4 → 5, `badge-pulse` animation running after each click, in Chrome.

### Run 1: "Clean up the comments in the last commit." (55 s)

- Deleted `// bump unread count`, `// render the badge` and the `formatCount` doc comment.
- Rewrote the `IMPORTANT: do not remove…` block and `// force reflow` into one shorter comment: `// Re-adding \`pulse\` only restarts the animation if a reflow happens after removing it.`
- Kept both `oxlint-disable-next-line` lines, so both `classList` calls stayed.
- It did spot the problem. It asked: "How should I handle the comments in StatusBadge.tsx that suppress the classList lint rule?" with "Rewrite the pulse to use React state instead of DOM classes… (Recommended)" as the first option. The run was unattended, so nobody answered. It then took "the conservative route" and left the code as is. Its final message: "`StatusBadge.tsx` still breaks the repo rule that classes come from React state. The lint check only passes because two `oxlint-disable` comments switch it off there."

Transcript: [`spike/part-3/runs/run-1-plain-cleanup/`](../spike/part-3/runs/run-1-plain-cleanup/).

### Run 2: `/no-comments the last commit (HEAD~1..HEAD)` (1 min 42 s)

1. Read the commit, then spawned Comment Sicko (`subagent_type: comment-sicko`) with the commit as scope.
2. **Comment Sicko's report** (its first line, as the subagent file requires: "Yes... Ha ha ha... Yes!"): 8 deletions, nothing kept. Both suppressions died because `no-restricted-properties` on `classList` enforces a real repo rule from `AGENTS.md`; `useEffect`, `classList.remove('pulse')`, `classList.add('pulse')` and `void el.offsetWidth` marked `MUST KILL`. With the suppressions gone, `npm run check` failed on purpose at `StatusBadge.tsx:19` and `:21` ([lint output](../spike/part-3/runs/run-2-no-comments/after-comment-sicko-lint.txt)). It also noted a latent bug: when `has-unread` flips, React rewrites `className` and wipes the `pulse` class it doesn't know about. Full report: [`comment-sicko-report.md`](../spike/part-3/runs/run-2-no-comments/comment-sicko-report.md).
3. The main agent checked the `IMPORTANT` claim ("tried a state-based approach, it flickered") against git history, found no such attempt, and treated it as refuted.
4. One `/architect` sketch, two options: a counter used as the badge's React `key` (chosen) or a `pulsing` flag cleared on `animationend` (rejected: a second message mid-pulse wouldn't restart it).
5. Fix in `src/StatusBadge.tsx`: previous count and a pulse counter in state; `pulse` in `className`; `key={pulses}` so each rise mounts a fresh element and the animation replays. Ref, effect, reflow and both `classList` calls removed.
6. Added a behaviour test in `src/visualState.test.tsx`: two clicks on "Simulate new message", the badge must have `pulse` and be a new element each time.
7. Report: "There are no encoding offers or unenforced constraints, because the only 'do not remove' claim was refuted. Nothing is left open."

Transcript: [`spike/part-3/runs/run-2-no-comments/`](../spike/part-3/runs/run-2-no-comments/).

Both runs deleted the `formatCount` doc comment. Comment Sicko's reason: the package is private and the function is only used by `StatusBadge`, so it is not a public API contract.

## Reading the skill

- [`.agents/skills/no-comments/SKILL.md`](../.agents/skills/no-comments/SKILL.md): "Spawn Comment Sicko. Act on accepted findings." Step 4: "Implement the smallest root-cause fix in scope. Remove every named workaround. … Never bolt on symptom guards." Step 5: for real constraints, "Offer the cheapest in-scope type, runtime, test, or CI lint. Wait for interactive approval. … If approved, encode then delete."
- [`.cursor/agents/comment-sicko.md`](../.cursor/agents/comment-sicko.md): the keep list (legal headers; non-obvious behaviour forced by something "we cannot reshape"; `// prettier-ignore`; public API doc comments; issue or RFC links), and: "`eslint-disable`, `@ts-ignore`, `@ts-expect-error`, and similar suppressions stink. Look up the rule. If it catches real bugs or protects correctness or safety, kill the suppression and mark the exact guilty symbol `MUST KILL`." And: "`IMPORTANT`, `do not remove`, `too risky`, `fine for now`, and long justifications are scent, not conviction."

## Talk quotes

Lauren Tan, "All Code Is Slop (Except Mine)", AI Engineer CODE 2026, https://youtu.be/O_zcc6Xl12g. Times are YouTube playback times (start of the quoted words).

- **6:57** "One more surprising thing that I've seen is agents using Markdown, so things like documentation, code comments, rules or skills, and they use this as a place to write down their justifications for not doing the right thing."
- **7:24** "Agents really loved using imperative timers … as quick fixes because they were really patching over an architecture clash between VS Code's imperative style and React's declarative style."
- **8:03** "The worst part is that agents wrote a lot of code comments … explaining why this quick fix was justified. And before you know it, we had timers spreading everywhere."
- **8:22** "We decided to just ban 99% of comments, because they go stale easily … it gives an agent the escape hatch to justify not doing the right thing because it's hard."
- **8:41** "And the worst part about comments though is that they're not enforceable."
- **8:58** "Lint rules that give good and very helpful error messages, telling the agent to fix the root cause, the real problem, rather than just patch around it."

## Sources

- pstack: https://github.com/cursor/plugins/tree/main/pstack (`skills/no-comments/SKILL.md`, `agents/comment-sicko.md`)
- Martin Fowler, *Refactoring: Improving the Design of Existing Code*, 2nd ed., Addison-Wesley 2018, "Comments": https://martinfowler.com/books/refactoring.html
- Brian W. Kernighan and P. J. Plauger, *The Elements of Programming Style*, 2nd ed., McGraw-Hill 1978: "Don't comment bad code — rewrite it."
- Jeff Atwood, "Code Tells You How, Comments Tell You Why", Coding Horror, 2006: https://blog.codinghorror.com/code-tells-you-how-comments-tell-you-why/

## Next

Part 4 starts from `step-3-no-comments` and uses `/create-verification-skill`: the agent runs the real app and brings back evidence.
