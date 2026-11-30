#!/usr/bin/env bash
# Usage: launch.sh [run-id]
# Starts a Vite dev server and a headless Chrome (CDP) owned by this run, then waits until the app renders.
source "$(dirname "${BASH_SOURCE[0]}")/common.sh"

run_paths "${1:-hd-$(date +%Y%m%d-%H%M%S)-$$}"
[[ ! -e "$STATE" ]] || { echo "run $RUN already exists at $STATE; pick another id or clean it up" >&2; exit 2; }
mkdir -p "$STATE" "$EVIDENCE"

CHROME="${CHROME:-$(command -v google-chrome || command -v google-chrome-stable || command -v chromium || command -v chromium-browser || true)}"
[[ -n "$CHROME" ]] || { echo "no Chrome/Chromium found; set CHROME=/path/to/chrome" >&2; exit 1; }
python3 -c 'import playwright' 2>/dev/null || { echo "python playwright missing: pip install playwright (no browser download needed)" >&2; exit 1; }

cd "$REPO"
[[ -d node_modules ]] || npm ci

APP_PORT="${APP_PORT:-$(free_port)}"
CDP_PORT="${CDP_PORT:-$(free_port)}"
APP_URL="http://127.0.0.1:$APP_PORT/"

setsid bash -c 'echo $$ > "$0/vite.pgid"; exec npm run dev -- --host 127.0.0.1 --port "$1" --strictPort' \
  "$STATE" "$APP_PORT" > "$STATE/vite.log" 2>&1 < /dev/null &

SANDBOX_FLAG=""
[[ "$(id -u)" != 0 ]] || SANDBOX_FLAG="--no-sandbox"
setsid bash -c 'echo $$ > "$0/chrome.pgid"; exec "$@"' "$STATE" \
  "$CHROME" --headless=new --remote-debugging-address=127.0.0.1 --remote-debugging-port="$CDP_PORT" \
  --user-data-dir="$STATE/chrome-profile" --window-size=1280,800 --no-first-run --no-default-browser-check \
  --enable-logging=stderr --v=0 $SANDBOX_FLAG about:blank > "$STATE/chrome.log" 2>&1 < /dev/null &

for _ in $(seq 1 50); do [[ -s "$STATE/vite.pgid" && -s "$STATE/chrome.pgid" ]] && break; sleep 0.1; done

cat > "$STATE/env" <<EOF
RUN=$RUN
REPO=$REPO
STATE=$STATE
EVIDENCE=$EVIDENCE
APP_PORT=$APP_PORT
CDP_PORT=$CDP_PORT
APP_URL=$APP_URL
VITE_PGID=$(cat "$STATE/vite.pgid")
CHROME_PGID=$(cat "$STATE/chrome.pgid")
EOF

wait_for() {
  local what="$1" cmd="$2"
  for _ in $(seq 1 150); do
    if eval "$cmd" > /dev/null 2>&1; then return 0; fi
    sleep 0.2
  done
  echo "timed out waiting for $what; see $STATE/*.log, then run cleanup.sh $RUN" >&2
  exit 1
}

wait_for "vite 'Local:' log line" "grep -q 'Local:.*$APP_PORT' '$STATE/vite.log'"
wait_for "app HTML" "curl -fsS '$APP_URL' | grep -q '<title>Harbor Desk</title>'"
wait_for "Chrome CDP" "curl -fsS 'http://127.0.0.1:$CDP_PORT/json/version'"

python3 "$SKILL_DIR/scripts/drive.py" "$RUN" goto / > /dev/null
python3 "$SKILL_DIR/scripts/drive.py" "$RUN" inspect --role navigation --name Folders > /dev/null \
  || { echo "app did not render the Folders sidebar" >&2; exit 1; }

echo "RUN=$RUN"
echo "APP_URL=$APP_URL"
echo "EVIDENCE=$EVIDENCE"
echo "READY"
