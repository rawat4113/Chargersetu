# ChargerSetu v3.1.0

EV charging network operations console for Mahed Corporation Pvt Ltd. The repository contains a React 19 + TypeScript + Vite frontend in `frontend/` and a Python FastAPI + SQLAlchemy + SQLite service in `backend/`.

## Run locally

Prerequisites: Node.js 20+, pnpm 10.24.0 (activate with `corepack enable && corepack prepare pnpm@10.24.0 --activate`), and Python 3.11+.

```bash
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
./scripts/dev.sh
```

Open `http://127.0.0.1:3000`. The API and interactive docs are at `http://127.0.0.1:8000` and `http://127.0.0.1:8000/docs`. SQLite is created in `backend/chargersetu.db`. Startup creates schema only: it does not seed example stations, chargers, sessions, revenues, users or demo simulator traffic.

To run the services separately, start the API with `cd backend && .venv/bin/uvicorn app.main:app --reload --port 8000`, then run `pnpm --dir frontend dev --host 0.0.0.0 --port 3000` from the repository root. Build the frontend with `pnpm --dir frontend build`. For a standalone frontend preview, set `VITE_DATA_MODE=mock`; normal API mode uses the same-origin Vite proxy and preserves the clean empty-network state when no records exist.

## Configuration

`frontend/.env.example` documents `VITE_DATA_MODE`, `VITE_API_BASE_URL` and `VITE_WS_URL`. `backend/.env.example` documents `DATABASE_URL`, the local account setup mode, `OCPP_HEARTBEAT_INTERVAL`, `GST_PERCENT`, CORS origins, and optional WhatsApp/Razorpay integration hooks. External providers are not called by default; WhatsApp bulk send records a demo queue entry rather than sending a paid message.

## Sign-in and employee accounts

All dashboard routes require a real username/password session. On a fresh database, the login screen offers a one-time first-account form. Create a normal username and password once, then sign in with those credentials. Admins can create employee accounts in Team & Roles with a username and a password of at least 12 characters. Passwords are Argon2-hashed, sessions are opaque database-backed HTTP-only cookies, state-changing API requests require a CSRF token, and failed sign-ins are rate-limited.

Production deployment is a FastAPI container serving the built Vite SPA; managed `DATABASE_URL` and the setup token are runtime-only values. Publishing remains a separate explicit action.

## OCPP 1.6J demo

Charger WebSocket endpoint: `ws://127.0.0.1:8000/ws/ocpp/{charger_id}`. Dashboard telemetry stream: `ws://127.0.0.1:8000/ws/dashboard`. The backend accepts BootNotification, Heartbeat, MeterValues, StatusNotification, StartTransaction and StopTransaction CALLs. OCPP operations are sent to a currently connected charger; if it is offline, the API returns `NotConnected` and explicitly reports that no physical command was sent. Demo simulation is disabled by default. The charger-device WebSocket currently identifies a charger by its ID and does not yet implement per-device credentials; restrict that endpoint to trusted networks until device authentication is added. Dashboard sessions do not authenticate charger devices. The dashboard WebSocket separately requires a short-lived, single-use ticket obtained through the authenticated CSRF-protected API.

See `plan.md` for design/architecture decisions and `TODO.md` for the detailed outcomes from the product specification.
