#!/usr/bin/env bash
# Usage: cleanup.sh <run-id>
# Stops only the process groups this run started, keeps logs as evidence, deletes the run's scratch state.
source "$(dirname "${BASH_SOURCE[0]}")/common.sh"
[[ $# -ge 1 && -n "$1" ]] || { echo "usage: $0 <run-id>" >&2; exit 2; }
run_paths "$1"
[[ -d "$STATE" ]] || { echo "nothing to clean: $STATE does not exist"; exit 0; }

pgids=()
for f in "$STATE/vite.pgid" "$STATE/chrome.pgid"; do
  [[ -s "$f" ]] && pgids+=("$(cat "$f")")
done

for g in "${pgids[@]}"; do group_alive "$g" && kill -TERM -- "-$g" 2>/dev/null || true; done
for _ in $(seq 1 50); do
  alive=0
  for g in "${pgids[@]}"; do group_alive "$g" && alive=1; done
  [[ $alive == 0 ]] && break
  sleep 0.1
done
for g in "${pgids[@]}"; do group_alive "$g" && kill -KILL -- "-$g" 2>/dev/null || true; done

mkdir -p "$EVIDENCE/logs"
cp -f "$STATE"/*.log "$EVIDENCE/logs/" 2>/dev/null || true
rm -rf "$STATE"

for g in "${pgids[@]}"; do group_alive "$g" && { echo "process group $g still alive" >&2; exit 1; }; done
echo "cleaned run $1; evidence kept at $EVIDENCE"
