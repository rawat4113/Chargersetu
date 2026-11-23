#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
command -v pnpm >/dev/null 2>&1 || { echo 'pnpm is required (corepack enable && corepack prepare pnpm@10.24.0 --activate)'; exit 1; }
if [[ ! -x backend/.venv/bin/python ]]; then python3 -m venv backend/.venv; fi
backend/.venv/bin/pip install -r backend/requirements.txt
pnpm install
(
  cd backend
  exec .venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
) &
API_PID=$!
cleanup() { kill "$API_PID" 2>/dev/null || true; wait "$API_PID" 2>/dev/null || true; }
trap cleanup EXIT INT TERM
pnpm --dir frontend dev -- --host 0.0.0.0 --port 3000
