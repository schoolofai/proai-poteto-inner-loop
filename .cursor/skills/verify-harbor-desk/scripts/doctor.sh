#!/usr/bin/env bash
# Usage: doctor.sh <run-id>
# Read-only health check: is this run's instance worth driving? Exits non-zero on the first failed check.
source "$(dirname "${BASH_SOURCE[0]}")/common.sh"
load_run "${1:-}"

fail() { echo "FAIL $*" >&2; exit 1; }
ok() { echo "ok   $*"; }

group_alive "$VITE_PGID" || fail "vite process group $VITE_PGID is not running"
group_alive "$CHROME_PGID" || fail "chrome process group $CHROME_PGID is not running"
ok "process groups alive (vite $VITE_PGID, chrome $CHROME_PGID)"

owner_pgid() {
  local pid
  pid="$(ss -ltnpH "sport = :$1" 2>/dev/null | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2)"
  [[ -n "$pid" ]] && ps -o pgid= -p "$pid" | tr -d ' '
}
[[ "$(owner_pgid "$APP_PORT")" == "$VITE_PGID" ]] || fail "port $APP_PORT is not owned by this run's vite"
[[ "$(owner_pgid "$CDP_PORT")" == "$CHROME_PGID" ]] || fail "port $CDP_PORT is not owned by this run's chrome"
ok "ports owned by this run (app $APP_PORT, cdp $CDP_PORT)"

vite_pid="$(ss -ltnpH "sport = :$APP_PORT" | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2)"
[[ "$(readlink "/proc/$vite_pid/cwd")" == "$REPO" ]] || fail "vite is not serving from $REPO"
ok "vite serves checkout $REPO at $(git -C "$REPO" rev-parse --short HEAD)$(git -C "$REPO" diff --quiet HEAD -- src index.html || echo ' (src dirty)')"

curl -fsS "$APP_URL" | grep -q '<title>Harbor Desk</title>' || fail "$APP_URL does not serve Harbor Desk"
curl -fsS -o /dev/null "${APP_URL}@vite/client" || fail "not a Vite dev server (dev-only controls will be missing)"
ok "Harbor Desk dev build at $APP_URL"

curl -fsS -o /dev/null "http://127.0.0.1:$CDP_PORT/json/version" || fail "CDP endpoint not answering"
python3 "$SKILL_DIR/scripts/drive.py" "$RUN" doctor || fail "page check failed"
