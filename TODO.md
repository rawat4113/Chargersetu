# ChargerSetu v3.1.0 — Delivery Outcomes

## 1. Config-driven application shell, navigation, and visual system
- [ ] Brand/config source sets `ChargerSetu`, version `v3.1.0`, Mahed Corporation Pvt Ltd partner profile, and currency `₹`; navigation, theme tokens, OCPP commands, and RBAC permission keys have separate configuration modules.
- [ ] Default dark canvas is `#0B111A`; sidebar/header `#0E1520`; cards `#131C28` (hover/elevated `#182332`); table headers/inputs `#192433`; borders `#1F2D3D`; emerald accent `#34D399` / `#2EA043` and active-nav background `rgba(52, 211, 153, 0.12)`.
- [ ] Semantic colors use green `#22C55E` / soft `#143326`, red `#EF4444` / soft `#381B22`, amber/yellow `#EAB308` / `#F59E0B` / soft `#362D18`, blue `#3B82F6` / soft `#182B49`, and violet `#8B5CF6`.
- [ ] Light Mode changes all CSS variables to a slate/white theme (`#F8FAFC` canvas, `#FFFFFF` cards, `#E2E8F0` borders), and its control label becomes `Dark Mode`; switching back restores dark mode.
- [ ] Use geometric sans typography (Inter/Plus Jakarta Sans), tabular numerals for currency/energy/percentages/timestamps, and JetBrains Mono for OCPP JSON, WebSocket URLs, and session IDs.
- [ ] Top bar has global search placeholder `Search chargers, stations, sessions...`, a `Ctrl K` hint, keyboard-navigable Cmd/Ctrl+K quick jump, and Mahed Corporation profile badge with `MC` avatar and `Partner` subtitle.
- [ ] Collapsible sidebar has plug-bolt mark and CHARGERSETU wordmark; routes/items Analytics, Partners, Stations, Chargers, UPI accordion (Charging Sessions, Tariffs, locked Tariff Schedules with lock and upgrade tooltip), RFID Users, OCPP 1.6 Ops, Tickets, WhatsApp accordion (Templates, Send Message), Wallets, locked Customers, Team & Roles, Settings, and AI Assistant.
- [ ] Sidebar footer includes working theme toggle, Logout affordance, and `v3.1.0` tag. All navigation and accordion states are operable, and locked destinations stay locked.
- [ ] AI Assistant opens from sidebar and floating emerald `✦` button; 360px right drawer includes New Chat, Close, helper copy `Ask about your chargers, stations, transactions, or revenue.`, bottom input `Ask your network...`, interactive Q&A backed by `/api/v1/ai/chat` with local metrics fallback.
- [ ] Reusable UI patterns cover data tables with sorting/filtering/pagination/CSV/PDF where specified, KPI cards, modals, drawers, status badges, and time-range tabs.

## 2. Analytics overview (`/analytics`)
- [ ] Greeting displays `Good Evening, Mahed Corporation Pvt Ltd`; timeframe choices are `7D | 30D | 90D | 6M | 1Y | Custom`, with 6M initially active.
- [ ] KPI groups display: LIVE NOW — LIVE CHARGING `0`, UPTIME `75.3%` (`Chargers online`); PERFORMANCE — UTILIZATION `3.7%`, AVG DURATION `32 min` (`Per session`), ENERGY `3,812.3 kWh` (`3,812.3 kWh all time`); BUSINESS — REVENUE `₹1,05,051.14` (`₹1,05,051 all time`), SESSIONS `198`; NETWORK — STATIONS `2`, CHARGERS `2`, PARTNERS `0` initially and dynamically updated on partner creation.
- [ ] KPI groups/cards navigate to the relevant sessions, stations, chargers, and partners pages.
- [ ] Interactive dark Gujarat network map marks Ahmedabad, Gandhinagar, Vadodara, Mehsana, Palanpur, Modasa, Dahod and other specified areas; clustered amber pins include `27`, `58`, `68`, `1`, `4`, `347`; active stations are green; Chargers/Stations toggle, zoom `+/-`, layer and fullscreen controls work.
- [ ] Revenue & Chargers dual-axis chart spans Jun–Nov 2026 with Revenue scale ₹0–₹80,000 and charger scale 0–2600; legend toggles Revenue, Chargers Added, and Energy (kWh).
- [ ] Charger Status Summary donut shows `3 CONNECTORS`, Available `2 (67%)`, Offline `1 (33%)` with green/red segments.
- [ ] Peak Hours heatmap has Sun–Sat rows and 24 hourly cells from 12a–11p, numeric session counts, and Less-to-More dark/amber/emerald scale.
- [ ] Top Stations section has `3.1t CO₂ SAVED` pill; Revenue/Energy/Sessions tabs; bar values The Fern Residency `₹1,04,751.14`, Mahed Corporation Station `₹300.00`, on ₹0–₹1,20,000 scale.
- [ ] Maintenance summary shows 1 Total, 0 Open, 0 Overdue, 90.1 days Avg. resolution, 1 Resolved / 30 d; Open by status says `No open tickets 🎉`; Top problem chargers says `No charger-linked tickets yet.`
- [ ] Recent Transactions has View all link and columns TRANSACTION ID, DATE & TIME, CHARGER, ENERGY, AMOUNT, STATUS; seeded examples include `1795348492` Completed `₹743.60`, `1795348373` Remote Start Failed `₹0.00`, and `1795347442` Completed `₹500.00`.

## 3. Partners and onboarding modal (`/partners`)
- [ ] With zero partners, show handshake icon, `No partners yet`, helper `Onboard your first partner to start sharing revenue and delegating access.`, and Add Partner action; creating a partner renders the list and updates Analytics PARTNERS count.
- [ ] Add Partner modal has Organisation name (`e.g. Green Volt Energy`), Email (`partner@company.com`), Mobile (`IN +91` selector + number), repeatable WhatsApp alert numbers (`+ Add number`) and helper `Fault alerts and session notifications will be sent to these numbers.`
- [ ] Modal includes Type Company/Individual/Franchise; locked Revenue sharing commercial model and helper `Your account is restricted to Revenue sharing sub-partners.`; Revenue Share % (`e.g. 30 (partner keeps this % of profit)`).
- [ ] Optional Bank & KYC includes Beneficiary name, Account number, IFSC (`e.g. HDFC0001234`), PAN (`e.g. ABCDE1234F`), GSTIN (`15-digit GSTIN`).
- [ ] Footer says `A password is generated automatically and emailed to the partner.` and provides working Cancel/Create; API route is `POST /api/v1/partners` and validation/errors are visible.

## 4. Stations list and details (`/stations`, `/stations/:id`)
- [ ] List includes Filter stations search, All Status, Filters, Add New Station modal, Export CSV, 20 rows selector, pagination, and seeded rows: Mahed Corporation Station | 1 Charger | 13.001 kWh | Active | Gandhinagar | ₹300.00; The Fern Residency | 1 Charger | 3756.367 kWh | Active | Panchmahal | ₹1,04,751.14.
- [ ] Clicking a row opens station drill-down with Back to Stations, breadcrumb, title/status (`0/1 chargers online` where applicable), Edit Station, local map for Sector 23/Sector 22/KH Road/G Road, and address/coordinates/contact: Gandhinagar, Gujarat 382010; `23.22760, 72.64780`; on-site and emergency `+919904940009`.
- [ ] Station detail has 7d/30d/90d filter and KPIs LIVE SESSIONS `0`, SESSIONS (30D) `0`, ENERGY (30D) `0 kWh`, REVENUE (30D) `₹0.00` for the specified Mahed site.
- [ ] Four tabs work: Chargers (seed `chargersetu-01 | ChargeSetu | 7.4 kW | 2 | 1d ago | Offline`), Sessions (station-specific session table and Export CSV), Station Info (editable metadata, operating hours, amenities), Documents (compliance/commissioning list and upload trigger).

## 5. Chargers list and 7-tab drill-down (`/chargers`, `/chargers/:id`)
- [ ] Charger list includes Filter chargers, All Status, Filters, Download stickers (printable QR sticker preview), Add New Charger modal, Export CSV, and seeded rows: `chargersetu-01` Offline / Mahed Corporation Station / 7.4 kW / 1 / 1d ago / 13 kWh / Commissioned; `chargersetu-DC-120` Active / The Fern Residency / 120 kW / 2 / Just now / 3756.4 kWh / Commissioned.
- [ ] Detail includes Back to Chargers, breadcrumb, title, Online badge, `⚡ 120 kW`, WhatsApp QR modal with `https://csms.chargersetu.com/qr/chargersetu-DC-120`, Edit Charger, and 7d/30d/90d filter.
- [ ] KPIs show UPTIME (30D) `96.4%` / `62 outages`; UTILIZATION `8.7%`; SESSIONS `141` / avg 32 min; ENERGY `2928.67 kWh`; REVENUE `₹85,410.21` / `397 faults`.
- [ ] Connector 1 and 2 cards show Available, ⚡ DC, CCS2 — DC fast, 120 kW, No active session, No MAC, and inline edit; Time Distribution ring shows Charging 2d 13h (8%), Online (Idle) 26d 9h (88%), Offline 1d 2h (4%) over 30d.
- [ ] Charger Logs tab provides Download CSV, Download PDF, direction/level filters, Search logs, live WebSocket Heartbeat stream with Pause/Resume and Clear, monospace table (Time, INFO level, Heartbeat action, received direction, JSON Message).
- [ ] Recent Sessions tab shows charger-specific history.
- [ ] Health & Performance tab shows SESSIONS ANALYZED 136; AVG POWER DELIVERED 46.1 kW of 120 kW rated (38%); MAX PEAK POWER 115.1 kW; AVG SOC RANGE 41% → 79% (+38% avg gain); TEMPERATURE RANGE 0°–57°C avg 36.5°C; time range 7d/30d/90d and Power Delivery per Session, SOC Range per Session, SOC at Arrival Distribution charts.
- [ ] Service History shows Status Timeline 150 offline incidents, 2d 4h total downtime, 15.9h longest outage, with Active/Offline interval log, started/ended/live and duration.
- [ ] Charger Specifications shows Model Compact DC 120D; Manufacturer Chargesetu; Power Type DC; Serial Number VM003938260001; Manufacturing Date 22-09-2026; WebSocket URL `ws://cms.savekar.com:9220/chargersetu-DC-120` with copy; QR/WhatsApp URL with copy; Power Capacity 120 kW; Power Consumption 3756.37 kWh; Revenue ₹1,03,507.54; Firmware/Warranty Not available; Service Contacts +919898151677; Roaming Yes; Created At 22-09-2026; OCPP Reported section.
- [ ] OCPP 1.6 Ops detail has charger selector, searchable CORE commands Remote Start, Remote Stop, Reset, Unlock Connector, Clear Cache, Change Availability, Get Configuration, Set Configuration; request/response JSON console calls `POST /api/v1/ocpp/execute` and displays OCPP Accepted or actual error.
- [ ] Firmware & Diagnostics tab has Choose File, optional Notes, Upload to `POST /api/v1/chargers/{id}/firmware`, Firmware Files list and Firmware Update Progress tracker.

## 6. Charging sessions, tariffs, and locked schedules
- [ ] Charging Sessions route supports Direct/OCPI Roaming toggle, All Status, All Types, Filters, sortable columns Session ID, Date & Time, Mobile, Charger ID, Energy, Type: Wallet, Amount, End Reason, Status; show 15+ realistic Indian EV rows and Completed/Remote Start Failed examples.
- [ ] Tariffs page supports Add Tariff modal, Export CSV, 20 rows and pagination; seeded row Fast charging | 29.50 incl. GST | Base Rate 15 | Electricity Rate 10 | Chargers 1 | Schedules —.
- [ ] Tariff Schedules stays locked according to `navigation.config.ts` and displays an explicit lock/upgrade state.

## 7. RFID, standalone OCPP console, and maintenance
- [ ] RFID Users page supports Add RFID User modal and sortable Name/RFID Tag/Type/Phone/Company/Status/Outstanding/Sessions table; empty state says `No RFID users found. Try adjusting your filters or adding new items.`
- [ ] Standalone `/ocpp` console provides Select Charger and tabs Charger Logs, OCPP Operations, Transaction Logs, Firmware & Diagnostics, reusing charger components.
- [ ] Tickets page has Tickets and Faults tabs, Export CSV, New ticket modal, nine status pills/counts (All 1, Open 0, Assigned 0, In progress 0, On hold 0, Waiting for parts 0, Resolved 1, Closed 0, Cancelled 0), search, filters Any priority/Anyone assigned/Any charger/Any site visit, and seeded `#1 | Fault: UnderVoltage on Test1 | Charger: — | Priority: High | Status: Resolved | Assignee: — | Updated: 10/23/2026`.

## 8. WhatsApp templates and messaging
- [ ] Templates page lists all 15 names: alert_charger_back_online, alert_charger_fault, alert_charger_fault_resolved, alert_charger_offline, alert_customer_request, alert_session_ended, alert_session_started, alert_ticket_update, charger_back_online_alert, charger_fault_notification, charger_fault_resolved, charger_offline_notification, charging_session_alert_admin, ev_login_otp, message_from_savekar_cms.
- [ ] Template rows show Category UTILITY/AUTHENTICATION/MARKETING, Status Pending review/Submission failed/Not on Meta/Approved, Body Preview and Meta errors/notes Invalid parameter, Not found on Meta, code 100/2388043.
- [ ] Send Message page has multi-line/comma-separated Mobile Numbers, Message textarea, working Clear and Send Message calling `POST /api/v1/whatsapp/send`; demo mode does not send paid/real external messages.

## 9. Wallets
- [ ] Wallet page has 7d/30d/90d toggle and KPIs HELD FOR DRIVERS NOW ₹3,761.96 / 26 drivers with balance; ADDED (30D) ₹79,512.98; SPENT ON CHARGING (30D) ₹75,444.27; REFUNDED TO BANK (30D) ₹306.75.
- [ ] Searchable/sortable driver ledger includes Amit Sahlot, sunilm, Dr, Gurukrupa Industries, A Milano, Sonu Agarwal, K B, Sahil Goyal, jayveersinhsisodiya27, Mohit Nigam, Rohu, Patel, mandeep Shah, Dr Sanjaykumar Pandya.

## 10. Team and roles
- [ ] `/team` Members tab provides Add member modal and `No team members yet` empty state.
- [ ] Roles tab supports New role modal and existing Service Engg role card (`3 permissions · 0 members`) with working Edit/Delete; permission choices are config-driven.

## 11. Settings
- [ ] Notifications tab starts with recipient numbers `9904940009`, `9001736823`, `9898151677` using IN +91 rows, remove ×, Add number and Save numbers.
- [ ] WhatsApp alert switches cover Charger offline, Charger back online, Charger fault detected, Charger fault resolved, Charging session started, Charging session ended; session-start warning reads `Fires on every charging session — billed per WhatsApp message.`
- [ ] Receipts tab has required Support email with live validation, Show address and Show phone number switches, live FROM preview: Mahed Corporation Pvt Ltd; `-, -, Gandhinagar, Gujarat - -`; `info@chargersetu.com`; `+919904940009`; `GSTIN: 08ABCDE1234F1Z5`.
- [ ] Pay Page Links includes Terms & conditions link, Privacy policy link and Refund policy link; Save persists settings in active data mode.

## 12. FastAPI backend, persistence, and OCPP 1.6J
- [ ] Backend is organized under `backend/app` with `main.py`, settings, database, security, SQLAlchemy models, Pydantic v2 schemas, central `/api/v1` router and per-domain routers for analytics, partners, stations, chargers, sessions/tariffs, RFID, OCPP ops, tickets, WhatsApp, wallets, team, settings, and AI assistant.
- [ ] SQLAlchemy entities cover Partner, BankKYC, WhatsAppAlertNumber, Station, Charger, Connector, OcppLog, StatusIncident, FirmwareFile, ChargingSession (Direct/OCPI, Wallet/UPI, energy/SOC/peak kW), Tariff, RfidUser, MaintenanceTicket/Fault, WhatsAppTemplate/MessageLog, DriverWallet/WalletTransaction, TeamMember/Role, NotificationSettings and ReceiptSettings.
- [ ] Defaults run with SQLite; `.env.example` documents DB URL, OCPP heartbeat, GST %, WhatsApp/Razorpay hooks; database initializes and seed process is safe to repeat.
- [ ] API exposes CRUD and aggregates required by screens, validates inputs, scopes business data to Mahed partner demo account and reports sensible errors.
- [ ] `/ws/ocpp/{charger_id}` handles OCPP 1.6J CALL/CALLRESULT paths for BootNotification, Heartbeat, MeterValues, StartTransaction, StopTransaction, StatusNotification; tracks active connections, records logs and broadcasts changes to `/ws/dashboard`.
- [ ] OCPP Core operations trigger through REST and dispatch over a live charger connection; offline/demo command behavior is explicit and never pretends a physical charger accepted a command.
- [ ] Built-in demo simulator emits heartbeat and telemetry for demo chargers; dashboard/log Pause/Resume/Clear behavior works.
- [ ] AI endpoint `/api/v1/ai/chat` answers network questions from live database metrics (with local fallback in frontend); no external AI key required for basic metrics questions.

## 13. API fallback, seed parity, exports, and documentation
- [ ] Typed frontend HTTP/WebSocket client honors `VITE_DATA_MODE=api|mock`, API base URL and WS URL, tries the API when enabled, and gracefully falls back to local state when API is offline.
- [ ] `fallbackSeed.ts` mirrors backend demo facts, including Mahed Corporation, Fern Residency, two chargers, 198 sessions, driver wallets, 15 WhatsApp templates and specified KPIs/recent transactions.
- [ ] CSV exports download the active filtered/displayed data; PDF exports work where requested; sticker/QR previews are printable; documents/firmware upload flows accept files in local/demo mode.
- [ ] `.env.example` files document frontend and backend values; root README gives one-command setup/run plus split frontend/backend commands, prerequisites, demo account/data behavior, API docs, and OCPP simulator details.
- [ ] A `GET /manus-routes.json` static route manifest declares every implemented route, including nested and dynamic route patterns, before first dev-server start.


## 14. Secure sign-in and clean production startup

- [ ] Before opening any dashboard route, require a valid username/password account session; failed, expired, inactive, or unavailable authentication must leave the dashboard locked.
- [ ] On an empty account store, expose one-time first-administrator setup only when the protected `INITIAL_ADMIN_SETUP_TOKEN` is configured; require a username and password of at least 12 characters, hash passwords, and permanently prevent a second initial-admin claim.
- [ ] Let administrators create persistent employee accounts with a username and password of at least 12 characters; restrict employee account administration and legacy Team member/role APIs to administrators.
- [ ] Protect state-changing requests with CSRF validation, set HTTP-only secure same-site cookies, expire/revoke sessions on logout, and rate-limit failed login attempts.
- [ ] Keep initial business data clean: startup must not insert demo stations, chargers, sessions, revenue, accounts, or simulator activity.
- [ ] Serve the built frontend and authenticated FastAPI API/WebSocket from the configured container deployment, with an unauthenticated health endpoint; do not publish without explicit user authorization.
