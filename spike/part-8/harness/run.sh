#!/usr/bin/env bash
# Usage: runs/run.sh <messy|prepared>  — fresh Cursor chat in the throwaway copy <throwaway-dir>/<name>, transcript as stream-json.
set -uo pipefail
NAME=$1; B=<video-folder>
WT=<throwaway-dir>/$NAME; OUT=$B/runs/$NAME; mkdir -p "$OUT"
cp "$B/prompts/run-$NAME.txt" "$OUT/prompt.txt"
date -Iseconds > "$OUT/started_at.txt"
cd "$WT"
for attempt in 1 2 3 4; do
# Scrub secrets + the sandbox env-restore var (same as Part 4), then run with an env -i allowlist.
UNSET_ARGS=$(env | cut -d= -f1 | grep -E 'KEY|TOKEN|SECRET|PASSW|CREDENTIAL|__CURSOR_SANDBOX_ENV_RESTORE' | sed 's/^/-u /' | tr '\n' ' ')
env $UNSET_ARGS -u __CURSOR_SANDBOX_ENV_RESTORE -i HOME="$HOME" USER="$USER" PATH="$PATH" TERM=xterm-256color LANG=C.UTF-8 \
  agent -p --output-format stream-json --trust --force --model claude-opus-5-5-high "$(cat "$OUT/prompt.txt")" > "$OUT/stream.jsonl" 2> "$OUT/stderr.txt" || echo "agent exit $?" >> "$OUT/stderr.txt"
if [ -s "$OUT/stream.jsonl" ] || ! grep -q 'TLS connection' "$OUT/stderr.txt"; then break; fi
echo "attempt $attempt: TLS abort before any output, retrying" >> "$OUT/retries.txt"; sleep 10
done
date -Iseconds > "$OUT/finished_at.txt"
git branch -a > "$OUT/branches.txt"; git worktree list > "$OUT/worktrees.txt"; git status --short > "$OUT/status.txt"
git log --all --oneline swarm-base^..  > "$OUT/all_commits.txt" 2>/dev/null || true
echo "done: $OUT"
