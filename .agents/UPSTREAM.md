# Upstream pin for the vendored pstack skills

The skill folders in `.agents/skills/` and the subagent file in
`.cursor/agents/comment-sicko.md` are an **unmodified copy** of selected files
from official pstack.

| Field | Value |
| --- | --- |
| Source | https://github.com/cursor/plugins/tree/main/pstack |
| Licence | MIT, Copyright 2026 Lauren Tan (see `.agents/LICENSE`, also copied to `.cursor/agents/LICENSE`) |
| Version | **0.15.48** (`pstack/plugin.json`), from Part 3 on |
| Snapshot commit | `ca782ed8b3c2c521cead8e1720d55c3a5dbf2347` |
| Version bump commit | `9e278fe4d4ecd8bfe98b1b79bf4be662efb338cc` (`feat(pstack): have /reframe list the problems a vague description could be`, #1326) |

Parts 1 and 2 used pstack 0.15.43 (snapshot `e1cc03121a0e71129a4fb730d7c5528a0a3e43c8`).
Their tags (`step-1-*`, `step-2-*`) still contain that copy. Between 0.15.43 and
0.15.48 only `poteto-mode`, `poteto-help` and `setup-pstack` changed among the
vendored skills; `no-comments`, `correct` and every `principle-*` skill are
byte-identical.

## What was copied

Whole official skill folders:

- `poteto-mode`, `poteto-help`, `setup-pstack`
- `correct` (Part 2)
- `no-comments` (Part 3), plus the two skills it calls: `why` and `architect`
- `create-verification-skill` (Part 4, with its `references/feature-map-example/`) and its companion `maintain-verification-skill`
- `benchmark-checklist` (Part 5), the skill `principle-explain-the-number` hands performance numbers to
- `statechart` (Part 6), including its `scripts/` and test corpus. The first run installs TLC and Java with mise.
- `blast-radius` (Part 7), plus `unslop` and `how`, which it references.
- every official `principle-*` skill, because `poteto-mode` tells the agent to read each principle leaf it applies

And one subagent:

- `.cursor/agents/comment-sicko.md` (from `pstack/agents/comment-sicko.md`). `/no-comments`
  spawns it by name (`subagent_type: "comment-sicko"`). Cursor reads project
  subagents from `.cursor/agents/` and project skills from `.agents/skills/`.

This is not the full pstack plugin. If you install pstack with `/add-plugin pstack`
instead, you get the same skills and subagent at whatever version is current.

## Codex note (Parts 1 and 2)

Official pstack documents Cursor and Claude Code only. Parts 1 and 2 ran in
OpenAI's Codex CLI, which scans `.agents/skills` at the repo root
(invocation `$poteto-mode`, `$correct`). From Part 3 on, the demos run in Cursor.
