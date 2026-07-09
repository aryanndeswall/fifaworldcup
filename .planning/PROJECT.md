# ArenaOS — Smart Stadium Operating System

ArenaOS is a full-stack stadium logistics platform designed to optimize tournament operations, crowd flows, safety dispatches, and wayfinding for the FIFA World Cup 2026. 

Following a transition to the **Ultra-Pruned Ponytail Stack**, the codebase will be consolidated from a split Python/Next.js monorepo into a single unified full-stack Next.js 15 application. This eliminates deployment complexity, allows serverless deployment on Vercel, and relies on managed serverless databases (Neon/Supabase) and caching (Upstash Redis).

---

## Core Value
A unified, real-time command dashboard that uses Gemini AI to translate natural language coordinator requests into structured, validated incidents and crowd redirection actions, synchronized instantly across stadium screens.

---

## Requirements

### Validated
*(Capability exists in current code structures and has been verified)*
- ✓ **UI-RAY**: Interactive canvas rays and base styling structures on the frontend dashboard ([SideRays.tsx](file:///apps/frontend/src/components/SideRays.tsx)).
- ✓ **STORE-CROWD**: Zustand client store for crowd telemetry variables ([useCrowdStore.ts](file:///apps/frontend/src/stores/useCrowdStore.ts)).
- ✓ **STORE-INCIDENT**: Zustand client store for incident dispatch tracking ([useIncidentStore.ts](file:///apps/frontend/src/stores/useIncidentStore.ts)).
- ✓ **STORE-VOLUNTEER**: Zustand client store for volunteer task checklists ([useVolunteerStore.ts](file:///apps/frontend/src/stores/useVolunteerStore.ts)).

### Active
- [ ] **STACK-MIGRATE**: Delete Python backend (`apps/backend/`) and port Gemini client, schema models, and guardrails to TypeScript inside `apps/frontend/src/app/api/ai/`.
- [ ] **DB-CONNECT**: Set up PostgreSQL connection pooling with Neon Serverless in Next.js API routes, supporting PostGIS geographical queries.
- [ ] **AI-COMMAND**: Port the coordinator command processor to Next.js API routes using the official `@google/genai` Node SDK and Zod for schema validation.
- [ ] **REALTIME-STREAM**: Replace python-based WebSocket loops with a serverless-friendly mechanism (e.g. Server-Sent Events (SSE), Pusher, or Upstash Redis Pub/Sub integration) for crowd telemetry streaming.
- [ ] **SIM-PORT**: Port or simplify the digital twin telemetry loop to run as an edge function or client-side background timer to simulate spectator ingress rates.

### Out of Scope
- **Dedicated WebSocket Servers** — Replaced by serverless-friendly push/pull channels (SSE / polling / Upstash) to enable 100% Vercel deployment.
- **Python Data Science runtimes** — All backend logic is standard TypeScript, removing the need for a Python interpreter in production.

---

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Delete FastAPI backend | Challenge the requirement of two active servers. Merge all endpoints into Next.js 15 app router API routes to enable Vercel hosting. | Approved |
| Serverless Postgres (Neon/Supabase) | Native PostGIS support without managing database servers. | Approved |
| Serverless Redis (Upstash) | Connection-pooling friendly cache layer for edge functions. | Approved |
| Server-Sent Events (SSE) / Polling | WebSockets require a persistent container. Stateless SSE or edge queries fit serverless hosting perfectly. | Approved |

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
*Last updated: 2026-07-09 after initialization*
