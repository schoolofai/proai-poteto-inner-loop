# Sourced by the other helpers. Resolves paths for one verification run.
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REPO="$(cd "$SKILL_DIR/../../.." && pwd)"
VERIFY_ROOT="${VERIFY_HD_ROOT:-/tmp/verify-harbor-desk}"

run_paths() {
  RUN="$1"
  STATE="$VERIFY_ROOT/runs/$RUN"
  EVIDENCE="$VERIFY_ROOT/evidence/$RUN"
}

load_run() {
  [[ $# -ge 1 && -n "$1" ]] || { echo "usage: $0 <run-id>" >&2; exit 2; }
  run_paths "$1"
  [[ -f "$STATE/env" ]] || { echo "no such run: $STATE/env missing" >&2; exit 2; }
  # shellcheck disable=SC1091
  source "$STATE/env"
}

group_alive() {
  [[ -n "${1:-}" ]] && kill -0 -- "-$1" 2>/dev/null
}

free_port() {
  python3 -c 'import socket; s=socket.socket(); s.bind(("127.0.0.1",0)); print(s.getsockname()[1]); s.close()'
}
