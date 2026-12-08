#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
if [[ ! -x backend/.venv/bin/uvicorn ]]; then
  echo 'Backend dependencies are missing. Run bash scripts/dev.sh once to install them.' >&2
  exit 1
fi
(
  cd backend
  exec .venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000
) &
API_PID=$!
cleanup() { kill "$API_PID" 2>/dev/null || true; wait "$API_PID" 2>/dev/null || true; }
trap cleanup EXIT INT TERM
pnpm --dir frontend dev --host 0.0.0.0 --port "${PORT:-3000}"
