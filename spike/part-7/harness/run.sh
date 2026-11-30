#!/usr/bin/env bash
# Usage: runs/run.sh <run-name> <base-ref> <prompt-file> [extra agent args...]
# Throwaway worktree (<scratch>/<name>) at <base-ref>, fresh Cursor chat unless --resume is passed, transcript saved as stream-json.
# Agent runs with a scrubbed environment (every *KEY*/*TOKEN*/*SECRET* var and the sandbox env-restore var unset), so no box secrets reach its shell (run-1 leaked env values into a debug trace).
# Set REUSE=1 to keep an existing worktree (same chat follow-up).
set -euo pipefail
NAME=$1; BASE_REF=$2; PROMPT_FILE=$(readlink -f "$3"); shift 3
BASE=<video-folder>
REPO=$BASE/repo
WT=<scratch>/${WT_NAME:-$NAME}
OUT=$BASE/runs/$NAME
mkdir -p "$OUT" <scratch>
if [ "${REUSE:-0}" != 1 ]; then
  git -C "$REPO" worktree remove --force "$WT" 2>/dev/null || true
  git -C "$REPO" worktree add --detach "$WT" "$BASE_REF" >/dev/null
  ( cd "$WT" && npm ci --no-audit --no-fund >/dev/null 2>&1 )
fi
cp "$PROMPT_FILE" "$OUT/prompt.txt"
date -Iseconds > "$OUT/started_at.txt"
cd "$WT"
UNSET_ARGS=$(env | cut -d= -f1 | grep -E 'KEY|TOKEN|SECRET|PASSW|CREDENTIAL|__CURSOR_SANDBOX_ENV_RESTORE|^CURSOR_(AGENT|CONVERSATION_ID|REQUEST_ID)' | grep -v -E '^GIT_CONFIG_(KEY|VALUE)_' | sed 's/^/-u /' | tr '\n' ' ')
env $UNSET_ARGS agent -p --output-format stream-json --trust --force --model claude-opus-5-5-high "$@" "$(cat "$PROMPT_FILE")" > "$OUT/stream.jsonl" 2> "$OUT/stderr.txt" || echo "agent exit $?" >> "$OUT/stderr.txt"
date -Iseconds > "$OUT/finished_at.txt"
git status --short --untracked-files=all > "$OUT/status.txt"
git add -A -N . 2>/dev/null || true
git diff "$BASE_REF" > "$OUT/final.diff" || true
git reset -q 2>/dev/null || true
git log --oneline "$BASE_REF"..HEAD > "$OUT/new_commits.txt" || true
( npm run check > "$OUT/check.txt" 2>&1; echo "exit $?" >> "$OUT/check.txt" ) || true
python3 $BASE/runs/events.py "$OUT/stream.jsonl" "$OUT/events.md" >/dev/null 2>&1 || true
echo "done: $OUT"
