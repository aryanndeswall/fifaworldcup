# ArenaOS — Smart Stadium Operating System

ArenaOS is a full-stack stadium logistics platform designed to optimize tournament operations, crowd flows, safety dispatches, and wayfinding for the FIFA World Cup 2026. 

Following a transition to the **Ultra-Pruned Ponytail Stack**, the codebase will be consolidated from a split Python/Next.js monorepo into a single unified full-stack Next.js 15 application. This eliminates deployment complexity, allows serverless deployment on Vercel, and relies on managed serverless databases (Neon/Supabase) and caching (Upstash Redis).

---

## Core Value
A unified, real-time command dashboard that uses Gemini AI to translate natural language coordinator requests into structured, validated incidents and crowd redirection actions, synchronized instantly across stadium screens.

## Requirements

### Validated
*(Capability exists in current code structures and has been verified)*
- ✓ **UI-RAY**: Interactive canvas rays and base styling structures on the frontend dashboard ([SideRays.tsx](file:///apps/admin/src/components/SideRays.tsx)).
- ✓ **STORE-CROWD**: Zustand client store for crowd telemetry variables ([useCrowdStore.ts](file:///apps/admin/src/stores/useCrowdStore.ts)).
- ✓ **STORE-INCIDENT**: Zustand client store for incident dispatch tracking ([useIncidentStore.ts](file:///apps/admin/src/stores/useIncidentStore.ts)).
- ✓ **STORE-VOLUNTEER**: Zustand client store for volunteer task checklists ([useVolunteerStore.ts](file:///apps/admin/src/stores/useVolunteerStore.ts)).
- ✓ **STACK-MIGRATE**: Deleted Python backend (`apps/backend/`) and successfully migrated all endpoints and code logic to Next.js 15 — v1.0.
- ✓ **DB-CONNECT**: Set up PostgreSQL connection pooling with Neon Serverless, supporting PostGIS geographical queries — v1.0.
- ✓ **AI-COMMAND**: Ported the coordinator command processor to Next.js API routes using official `@google/genai` Node SDK and Zod validation — v1.0.
- ✓ **REALTIME-STREAM**: Replaced python-based WebSockets with stateless SSE telemetry API route backed by Upstash Redis — v1.0.
- ✓ **SIM-PORT**: Ported digital twin simulation loop to update stateless telemetry snapshot walks in Upstash Redis — v1.0.
- ✓ **MONOREPO-SPLIT**: Structured pnpm monorepo splitting code into `apps/admin`, `apps/fan`, and shared packages (`@arenaos/db`, `@arenaos/ui`, `@arenaos/lib`) — v1.0.
- ✓ **SECURITY-AUTH**: Protected admin dashboard and endpoints using Clerk auth with role-based readwrite / readonly database credentials — v1.0.
- ✓ **UI-REDESIGN**: Premium layouts for Admin and Fan dashboards with Framer Motion transitions and micro-animations — Phase 6
- ✓ **MAP-INTERACTIVE**: Interactive Mapbox components displaying real-time zone congestion and animated redirection paths — Phase 7
- ✓ **CHARTS-ANALYTICS**: Live custom SVG area charts for gate throughput and horizontal bar charts showing zone occupancy distribution overlays — Phase 8
- ✓ **VOLUNTEER-DISPATCH**: Real-time updates for volunteer task checklists dynamically mapped to roles, syncing via consolidated SSE stream — Phase 8

### Active
*(None — all milestone v2.0 requirements validated)*

### Out of Scope
- **Dedicated WebSocket Servers** — Replaced by serverless-friendly push/pull channels (SSE / polling / Upstash) to enable 100% Vercel deployment.
- **Python Data Science runtimes** — All backend logic is standard TypeScript, removing the need for a Python interpreter in production.

---

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Delete FastAPI backend | Challenge the requirement of two active servers. Merge all endpoints into Next.js 15 app router API routes to enable Vercel hosting. | Approved |
| Serverless Postgres (Neon/Supabase) | Native PostGIS support without managing database servers. | Approved |
| Serverless Postgres Roles | Set up read-write and read-only roles for Admin and Fan app separation. | Approved |
| Serverless Redis (Upstash) | Connection-pooling friendly cache layer for edge functions. | Approved |
| Server-Sent Events (SSE) / Polling | WebSockets require a persistent container. Stateless SSE or edge queries fit serverless hosting perfectly. | Approved |
| Monorepo workspace split | Separate admin (write-db, Clerk auth) and fan (readonly-db, public) apps to enforce secure access control. | Approved |
| Stateless Redis Telemetry | Upstash Redis REST cache replaces local process memory, enabling telemetry SSE streams in stateless serverless environments. | Approved |
| Design Interview Gate | Conduct interactive design interviews prior to executing styling changes. | Approved |

---

## Current State

Active Milestone **v2.0 (Operations & Visuals)** completed on 2026-07-16.
- Shipped version **v1.0 (MVP)** on 2026-07-10.
- All v2.0 operations features, digital twins, GIS mapping overlays, custom analytics SVGs, and volunteer meshes fully functional and verified.

---

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-07-16 after Phase 8 completion*
