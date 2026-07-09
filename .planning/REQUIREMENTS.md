# Requirements: ArenaOS Serverless Migration

**Defined:** 2026-07-09
**Core Value:** A unified, real-time command dashboard that uses Gemini AI to translate natural language coordinator requests into structured actions, hosted serverless on Vercel.

## v1 Requirements

### Clean Up & Consolidate

- [ ] **CLEAN-01**: Delete the Python backend (`apps/backend/`) and prune all associated docker/configuration dependencies from the root directory.

### Database Setup

- [ ] **DB-01**: Configure `@neondatabase/serverless` database connection pool and client under `apps/frontend/src/lib/db/`.
- [ ] **DB-02**: Define stadium zones, gates, and turnstile schema with spatial indices using Drizzle/Prisma.

### Gemini AI Command Gateway

- [ ] **AI-01**: Set up the official `@google/genai` Node SDK inside `apps/frontend/src/lib/ai/` referencing `gemini-2.5-flash`.
- [ ] **AI-02**: Define Zod schemas and implement validation guardrails for rejecting invalid zones or self-redirects.
- [ ] **AI-03**: Expose `/api/ai/command` endpoint returning validated JSON dispatches.

### Real-Time Telemetry

- [ ] **SSE-01**: Implement a Server-Sent Events (SSE) API route `/api/telemetry/sse` backed by Upstash Redis to push crowd updates.
- [ ] **SSE-02**: Subcribe frontend dashboard pages to `/api/telemetry/sse` to update Zustand stores reactively.

### Ingress Simulation

- [ ] **SIM-01**: Implement a client-side timer or edge-triggered function to simulate turnstile ingress flows and broadcast metrics to Upstash.

## v2 Requirements

### Authentication

- **AUTH-01**: Coordinator sign-in using email/password via Supabase Auth.
- **AUTH-02**: Role-based routing (Admin Command Center vs Volunteer checklist).

## Out of Scope

| Feature | Reason |
|---------|--------|
| Persistent WebSockets | State cannot persist across stateless Vercel Edge functions. |
| Python Simulation models | Replaced by lightweight TypeScript simulator hooks to minimize runtime environments. |

## Traceability

*(To be populated during roadmap generation)*

| Requirement | Phase | Status |
|-------------|-------|--------|
| CLEAN-01 | Phase 1 | Pending |
| DB-01 | Phase 1 | Pending |
| DB-02 | Phase 1 | Pending |
| AI-01 | Phase 2 | Pending |
| AI-02 | Phase 2 | Pending |
| AI-03 | Phase 2 | Pending |
| SSE-01 | Phase 3 | Pending |
| SSE-02 | Phase 3 | Pending |
| SIM-01 | Phase 3 | Pending |

**Coverage:**
- v1 requirements: 9 total
- Mapped to phases: 9
- Unmapped: 0 ✓

---
*Requirements defined: 2026-07-09*
*Last updated: 2026-07-09 after initial definition*
