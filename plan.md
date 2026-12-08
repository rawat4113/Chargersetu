# ChargerSetu v3.1.0 — Implementation Plan

## Approved scope and delivery shape

Build a modular, interactive EV Charging Management System for Mahed Corporation Pvt Ltd. The deliverable is a React 19 + TypeScript + Vite frontend in `frontend/` and a separate Python FastAPI + SQLAlchemy + SQLite backend in `backend/`, with seed data, OCPP 1.6J WebSocket handling, and a demo telemetry simulator. The frontend will use the API when available and seamlessly fall back to local seeded data. The managed Webdev Preview will serve the frontend; the Python service will be runnable alongside it locally, not represented as a separately hosted production service.

Preserve the supplied ChargerSetu v3.1.0 name, Mahed Corporation profile, ₹ currency, concrete demo values, dark-first palette, light-mode palette, and specified navigation and modules. Organize UI, app configuration, backend models, schemas, routers, and OCPP internals so feature additions and permission/theme/schema changes remain isolated and config-driven.

## Architecture and project structure

- `README.md`, root `.env.example`, root `package.json`, `pnpm-workspace.yaml`, `scripts/dev.sh`: one-command local setup/run guidance and workspace orchestration.
- `frontend/`: Vite application, route manifest, environment example, TypeScript configuration, Tailwind styling, and React entrypoint.
  - `src/config/`: brand/app settings, route/navigation definitions, theme tokens, OCPP command definitions, permission keys.
  - `src/core/api/`: typed fetch/WebSocket clients, API-to-mock fallback, and unified feature data service.
  - `src/core/layout/` and `src/core/ui/`: shell/sidebar/top command bar/AI drawer plus reusable tables, cards, badges, dialogs, drawers, filters, and export helpers.
  - `src/features/`: analytics, partners, stations, chargers, UPI, RFID, OCPP, tickets, WhatsApp, wallets, team/roles, and settings modules with detail views and forms.
  - `src/data/fallbackSeed.ts`: local demo dataset matching backend seed facts.
- `backend/`: requirements and environment example; `app/core/` for settings/database/security, `app/models/` for the business entities, `app/schemas/` for Pydantic contracts, `app/api/v1/` for REST routes, `app/ocpp/` for WebSocket connection management/handlers/simulation, and `app/seed/` for repeatable demo seeding.

SQLite is the no-credentials default; `DATABASE_URL` can select an alternate SQLAlchemy-compatible database. API/WebSocket endpoints remain configurable by environment. External payment, Meta WhatsApp, email, or roaming integrations are represented by configuration hooks and safe demo behavior; no live paid or third-party actions are enabled by default.

## Design direction

- **Design movement:** High-density industrial SaaS mission-control console, following the provided dark operations-console reference.
- **Core principles:** Information-dense without visual noise; status and next action are immediately legible; consistent reusable patterns; progressive drill-down from network KPIs to site/charger records.
- **Color philosophy:** Night-slate surfaces establish a focused control-room canvas; emerald/mint marks primary actions and active navigation; green/red/amber/blue/violet communicate operational states and categories. Preserve the specified dark tokens and offer the specified crisp slate/white light theme through CSS variables.
- **Layout paradigm:** A collapsible, persistent navigation rail beside a top command bar and scrollable, route-specific work surface. Use broad analytics panels, dense sortable tables, and split detail layouts rather than marketing-style centered sections.
- **Signature elements:** A custom plug-and-bolt brand mark; restrained emerald active-nav and live-telemetry accents; compact semantic status pills and monospaced OCPP/session identifiers.
- **Interaction philosophy:** Keyboard-first quick jump, clear filtering and tab state, modal forms for creation, drawers for assistant/secondary detail, reversible theme changes, visible confirmation/validation, and exports from the same displayed data.
- **Animation:** Short 120–180 ms transitions for panels, tabs, and hover/focus states; a restrained pulse on live status only; respect reduced-motion settings; no decorative motion that competes with telemetry.
- **Typography system:** Inter or Plus Jakarta Sans for interface text, tabular numerals for metrics and currency, JetBrains Mono for protocol payloads/URLs/IDs, with a compact but distinct title-to-section-to-label hierarchy.
- **Brand essence:** A practical EV network command center for charging operators, differentiated by fast operational drill-down and protocol visibility. Personality: precise, calm, capable.
- **Brand voice:** Operational and direct, with no filler. Example lines: “Your network, at a glance.” “Open a charger to inspect live health and control operations.”
- **Wordmark & logo:** CHARGERSETU wordmark paired with a compact plug-bolt emblem, drawn as a small inline vector/CSS mark.
- **Signature brand color:** Emerald Mint `#34D399`.

## Frontend behavior

Implement deep-linkable routes for all requested list screens and nested drill-downs. Drive sidebar items, locks, permissions, palette, brand metadata, and command forms from shared configuration. Core table controls (search, filters, sorting, pagination, export), creation/edit dialogs, tabs, theme toggle, keyboard command palette, AI drawer, and charger/session/station navigation will all have real local state and seeded outcomes. Charts and map-like views will use interactive, dependency-appropriate components and local station coordinates; controls should provide meaningful zoom/layer/time-series changes without requiring an external map key. Locked Customers and Tariff Schedules remain clearly locked with the requested upgrade hint.

## Backend behavior

Implement FastAPI routers for analytics, partners, stations, chargers, charging sessions/tariffs, RFID, OCPP operations, tickets, WhatsApp templates/send, wallets, team/roles, settings, and AI network queries. SQLAlchemy models and Pydantic schemas should cover the requested entities, with initialization/seeding that is repeatable. Implement an OCPP 1.6J WebSocket endpoint at `/ws/ocpp/{charger_id}`, BootNotification/Heartbeat/MeterValues/StatusNotification/StartTransaction/StopTransaction handling, active charger registry, dashboard broadcast at `/ws/dashboard`, and a simulator for demo chargers. OCPP commands should be queued/sent when connected and return a safe simulated response for demo/offline connections. Payment and WhatsApp send operations are demo/sandbox actions only.

## Build and serving workflow

Use pnpm for the React/Vite workspace and Python `venv` + `pip` for FastAPI. `scripts/dev.sh` will prepare dependencies and start both services; README will also explain split service commands, environment setup, API docs, seeded demo use, and standalone frontend fallback. The managed Preview runs the frontend on its configured port 3000. Keep browser-facing URLs relative. Add `public/manus-routes.json` covering all implemented page routes before starting the first dev server and keep it synchronized with route changes. Enable host-managed diagnostics for TypeScript, JavaScript, Python, JSON, HTML, and CSS before first application code.


## Authentication and production serving

Use the user's explicitly requested username/password accounts rather than a third-party sign-in provider. A one-time protected `INITIAL_ADMIN_SETUP_TOKEN` gates creation of the first administrator; no setup path remains after that admin claim is persisted. Store Argon2 hashes, opaque hashed session tokens, CSRF tokens, expiry, and login throttles in managed SQL. Employees are created only by an administrator, and the Team page lists persistent login accounts. All business API routes require an authenticated session; both employee-account management and legacy team/role APIs require the admin role.

Do not recreate the former demo dataset or simulator on startup: preserve the clean network state. Local development uses SQLite; hosted Preview and production use the managed MySQL-compatible database. The production container builds the existing Vite frontend, runs FastAPI, and serves frontend assets and SPA fallback from the same origin. Deployment routes send `/api/*`, `/ws/*`, and health paths to the server and page routes to the static SPA. Secrets are runtime configuration, not build arguments. Publishing is not part of implementation.
