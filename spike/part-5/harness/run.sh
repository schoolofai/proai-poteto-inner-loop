#!/usr/bin/env bash
# Usage: runs/run.sh <run-name> <prompt-file> [follow-up-prompt-file]
# Fresh throwaway worktree from step-5-start, fresh Cursor chat, transcript saved as stream-json.
# With a follow-up file, the same chat is resumed for a second turn (stream-2.jsonl).
set -euo pipefail
NAME=$1; PROMPT_FILE=$(readlink -f "$2"); FOLLOW=${3:+$(readlink -f "$3")}
BASE=<video-work-dir>
REPO=$BASE/repo
WT=<throwaway-dir>/$NAME            # throwaway folder, outside the video folder
OUT=$BASE/runs/$NAME
MODEL=claude-opus-5-5-high
mkdir -p "$OUT" <throwaway-dir>
git -C "$REPO" worktree remove --force "$WT" 2>/dev/null || true
git -C "$REPO" worktree add --detach "$WT" step-5-start >/dev/null
( cd "$WT" && npm ci --no-audit --no-fund >/dev/null 2>&1 )
cp "$PROMPT_FILE" "$OUT/prompt.txt"
date -Iseconds > "$OUT/started_at.txt"
cd "$WT"
env -u ANTHROPIC_API_KEY -u OPENAI_API_KEY agent -p --model $MODEL --output-format stream-json --trust --force "$(cat "$PROMPT_FILE")" > "$OUT/stream.jsonl" 2> "$OUT/stderr.txt" || echo "agent exit $?" >> "$OUT/stderr.txt"
date -Iseconds > "$OUT/turn1_finished_at.txt"
git status --short > "$OUT/status_turn1.txt"; git diff step-5-start > "$OUT/turn1.diff" || true
if [ -n "$FOLLOW" ]; then
  CHAT=$(python3 -c "import json,sys;print(next(json.loads(l)['session_id'] for l in open(sys.argv[1]) if 'session_id' in l))" "$OUT/stream.jsonl")
  cp "$FOLLOW" "$OUT/prompt-2.txt"
  env -u ANTHROPIC_API_KEY -u OPENAI_API_KEY agent -p --model $MODEL --resume "$CHAT" --output-format stream-json --trust --force "$(cat "$FOLLOW")" > "$OUT/stream-2.jsonl" 2> "$OUT/stderr-2.txt" || echo "agent exit $?" >> "$OUT/stderr-2.txt"
fi
date -Iseconds > "$OUT/finished_at.txt"
git status --short > "$OUT/status.txt"
git diff step-5-start > "$OUT/final.diff" || true
git log --oneline step-5-start..HEAD > "$OUT/new_commits.txt" || true
( npm run check > "$OUT/check.txt" 2>&1; echo "exit $?" >> "$OUT/check.txt" ) || true
echo "done: $OUT"
