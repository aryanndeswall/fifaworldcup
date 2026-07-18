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
- ✓ **DEPLOY-01**: Configure Vercel serverless deployment settings for both Admin and Fan applications (Validated in Phase 9).
- ✓ **DEPLOY-02**: Establish production environment schema migrations and database connection pooling (Validated in Phase 9).
- ✓ **DEPLOY-03**: Integrate production Clerk authentication and Upstash Redis configurations — v3.0
- ✓ **DEPLOY-04**: Create GitHub Actions CI/CD pipeline for compilation, linting, and automated test execution — v3.0
- ✓ **DEPLOY-05**: Implement health/diagnostic APIs and a production verification integration script — v3.0

### Active
*(Ready for planning in the next milestone)*
- [ ] **3D-STADIUM**: Integrate WebGL-based 3D stadium meshes to enable advanced spatial coordinate routing (Milestone v4.0).
- [ ] **MULTILINGUAL**: Implement multi-language localized copywriting parameters for international fans and security coordinators (Milestone v4.0).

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

- **v1.0 MVP** — Shipped on 2026-07-10 (Serverless Next.js 15 monorepo consolidation, Neon PostgreSQL/PostGIS integration, Gemini Command Gateway, stateless SSE telemetry stream).
- **v2.0 Operations** — Shipped on 2026-07-16 (Animated cyberpunk UI redesign, full-screen Mapbox GIS map overlays with pulsing turnstile indicators and route animations, live custom SVG analytics charts, and mobile-first volunteer mesh portal checklists).
- **Phase 9: Vercel & DB Setup** — Shipped on 2026-07-17 (Vercel monorepo deployment filters, out-of-band migrator script, initial schema migrations SQL, and Neon database connection pool sizing limits).

## Current Milestone: v3.0 Deployment & Environment

**Goal:** Establish production readiness by configuring Vercel serverless deployment, setting up environment variables/health checks, and building CI/CD pipelines.

**Target features:**
- **Vercel Serverless Configuration**: Setup and deploy frontend apps (Admin and Fan) to Vercel with correct route configurations.
- **Environment & DB Setup**: Set up Neon serverless database production connection pooling, migration states, and staging/prod env variables.
- **Auth & Cache Integration**: Configure production Clerk credentials and Upstash Redis REST edge bindings.
- **CI/CD Pipelines**: Write GitHub Actions workflows for automated code build checks, lint runs, and verification test runs.
- **Health Diagnostics**: Add health-check endpoints and run production verify scripts.

## Next Milestone Goals (v4.0)
- **3D Stadium Models** — Integrate WebGL-based 3D stadium meshes to enable advanced spatial coordinate routing and operator visibility.
- **Multilingual Support** — Implement multi-language localized copywriting parameters for international fans and security coordinators.

---
*Last updated: 2026-07-19 after v3.0 milestone completion*
