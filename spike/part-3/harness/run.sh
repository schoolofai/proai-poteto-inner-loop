#!/usr/bin/env bash
# Usage: runs/run.sh <run-name> <prompt-file> [extra agent args...]
# Fresh throwaway worktree from step-3-start, fresh Cursor chat, transcript saved as stream-json.
set -euo pipefail
NAME=$1; PROMPT_FILE=$(readlink -f "$2"); shift 2
BASE=<video-work-dir>
REPO=$BASE/repo
WT=<throwaway-dir>/$NAME            # throwaway folder, outside the video folder
OUT=$BASE/runs/$NAME
mkdir -p "$OUT" <throwaway-dir>
git -C "$REPO" worktree remove --force "$WT" 2>/dev/null || true
git -C "$REPO" worktree add --detach "$WT" step-3-start >/dev/null
( cd "$WT" && npm ci --no-audit --no-fund >/dev/null 2>&1 )
cp "$PROMPT_FILE" "$OUT/prompt.txt"
date -Iseconds > "$OUT/started_at.txt"
cd "$WT"
env -u ANTHROPIC_API_KEY -u OPENAI_API_KEY agent -p --output-format stream-json --trust --force "$@" "$(cat "$PROMPT_FILE")" > "$OUT/stream.jsonl" 2> "$OUT/stderr.txt" || echo "agent exit $?" >> "$OUT/stderr.txt"
date -Iseconds > "$OUT/finished_at.txt"
git status --short > "$OUT/status.txt"
git diff step-3-start > "$OUT/final.diff" || true
git log --oneline step-3-start..HEAD > "$OUT/new_commits.txt" || true
git diff step-3-start HEAD > "$OUT/committed.diff" || true
( npm run check > "$OUT/check.txt" 2>&1; echo "exit $?" >> "$OUT/check.txt" ) || true
echo "done: $OUT"
