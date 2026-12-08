# ChargerSetu v3.1.0

EV charging network operations console for Mahed Corporation Pvt Ltd. The repository contains a React 19 + TypeScript + Vite frontend in `frontend/` and a Python FastAPI + SQLAlchemy + SQLite service in `backend/`.

## Run locally

Prerequisites: Node.js 20+, pnpm 10.24.0 (activate with `corepack enable && corepack prepare pnpm@10.24.0 --activate`), and Python 3.11+.

```bash
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
./scripts/dev.sh
```

Open `http://127.0.0.1:3000`. The API and interactive docs are at `http://127.0.0.1:8000` and `http://127.0.0.1:8000/docs`. SQLite is created in `backend/chargersetu.db`; first startup seeds two stations, two chargers, 198 sessions, the tariff, 15 WhatsApp template records, demo wallet ledgers, a role, and the resolved ticket.

To run the services separately, start the API with `cd backend && .venv/bin/uvicorn app.main:app --reload --port 8000`, then run `pnpm --dir frontend dev -- --host 0.0.0.0 --port 3000` from the repository root. Build the frontend with `pnpm --dir frontend build`. For a standalone frontend preview, set `VITE_DATA_MODE=mock`; API mode also falls back to the local demo seed if the API cannot be reached.

## Configuration

`frontend/.env.example` documents `VITE_DATA_MODE`, `VITE_API_BASE_URL` and `VITE_WS_URL`. `backend/.env.example` documents `DATABASE_URL`, `OCPP_HEARTBEAT_INTERVAL`, `GST_PERCENT`, CORS origins, and optional WhatsApp/Razorpay integration hooks. External providers are not called by default; WhatsApp bulk send records a demo queue entry rather than sending a paid message.

## OCPP 1.6J demo

Charger WebSocket endpoint: `ws://127.0.0.1:8000/ws/ocpp/{charger_id}`. Dashboard telemetry stream: `ws://127.0.0.1:8000/ws/dashboard`. The backend accepts BootNotification, Heartbeat, MeterValues, StatusNotification, StartTransaction and StopTransaction CALLs. OCPP operations are sent to a currently connected charger; if it is offline, the API returns `NotConnected` and explicitly reports that no physical command was sent. A demo simulator emits heartbeat/telemetry on the dashboard stream.

See `plan.md` for design/architecture decisions and `TODO.md` for the detailed outcomes from the product specification.
