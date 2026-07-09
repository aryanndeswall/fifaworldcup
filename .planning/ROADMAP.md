# Roadmap: ArenaOS Serverless Migration

## Overview
This roadmap governs the migration of the ArenaOS monorepo to a unified full-stack Next.js application designed to run serverless on Vercel, utilizing Neon PostgreSQL (PostGIS) and Upstash Redis.

## Phases

- [x] **Phase 1: Cleanup & Database Setup** - Delete python backend and configure Neon serverless Postgres & PostGIS schema. (completed 2026-07-09)
- [x] **Phase 2: Gemini AI Command Gateway** - Port Gemini client gateway and schema validations to TypeScript Next.js route handlers. (completed 2026-07-09)
- [x] **Phase 3: Telemetry Stream & Simulation** - Implement Server-Sent Events (SSE) using Upstash Redis to push crowd ingress simulation data. (completed 2026-07-09)
- [ ] **Phase 4: Deployment & Verification** - Deploy the unified application to Vercel and verify real-time routing under production serverless constraints.

## Phase Details

### Phase 1: Cleanup & Database Setup
**Goal**: Consolidate the codebase into a single Next.js project and initialize serverless Postgres.
**Depends on**: Nothing
**Requirements**: CLEAN-01, DB-01, DB-02
**Success Criteria**:
  1. Python backend folder (`apps/backend`) is deleted.
  2. Neon database connection pool is configured in `apps/frontend/src/lib/db/`.
  3. Spatial Drizzle/Prisma schema compiles and successfully establishes zones, gates, and turnstile records with spatial data.
**Plans**: 2 plans

Plans:
- [x] 01-01: Delete python backend and update monorepo configs.
- [x] 01-02: Configure Neon serverless database connectivity and PostGIS schemas.

### Phase 2: Gemini AI Command Gateway
**Goal**: Port AI command parsing and business guardrails to Next.js API route handlers.
**Depends on**: Phase 1
**Requirements**: AI-01, AI-02, AI-03
**Success Criteria**:
  1. The `@google/genai` Node SDK client successfully initializes.
  2. Zod validators parse and enforce schemas on AI returns.
  3. Route handler `/api/ai/command` compiles natural language coordinator requests into structured, validated incident dispatches.
**Plans**: 2 plans

Plans:
- [x] 02-01: Integrate `@google/genai` SDK and write validation schemas.
- [ ] 02-02: Build the `/api/ai/command` endpoint with guardrails.

### Phase 3: Telemetry Stream & Simulation
**Goal**: Set up real-time crowd metrics using serverless-friendly Server-Sent Events (SSE).
**Depends on**: Phase 2
**Requirements**: SSE-01, SSE-02, SIM-01
**Success Criteria**:
  1. Server-Sent Events (SSE) router `/api/telemetry/sse` is active.
  2. Next.js dashboard pages subscribe to the SSE connection and render real-time crowd occupancy and turnstile ticks.
  3. Simulator generates and broadcasts telemetry events to Upstash.
**Plans**: 2 plans

Plans:
- [x] 03-01: Build Server-Sent Events (SSE) stream backed by Upstash.
- [ ] 03-02: Connect frontend dashboards and client simulation triggers.

### Phase 4: Deployment & Verification
**Goal**: Deploy to Vercel and run end-to-end user-acceptance testing (UAT).
**Depends on**: Phase 3
**Success Criteria**:
  1. Next.js application deploys to Vercel production.
  2. Production environment variables are configured.
  3. Gemini commands run on Vercel without timeouts.
**Plans**: 1 plan

Plans:
- [ ] 04-01: Configure production environment variables, deploy to Vercel, and run validation.

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Cleanup & Database | 2/2 | Complete    | 2026-07-09 |
| 2. AI Command Gateway | 1/1 | Complete    | 2026-07-09 |
| 3. Telemetry & Sim | 1/0 | Complete    | 2026-07-09 |
| 4. Deployment | 0/1 | Not started | - |
