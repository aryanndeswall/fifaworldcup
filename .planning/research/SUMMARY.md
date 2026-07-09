# Project Research Summary

**Project:** ArenaOS — Smart Stadium Operating System
**Domain:** Serverless Full-Stack Next.js (ArenaOS Consolidation)
**Researched:** 2026-07-09
**Confidence:** HIGH

## Executive Summary

This research establishes the blueprint for migrating ArenaOS from a split Python/TypeScript monorepo to a consolidated serverless full-stack Next.js 15 application. Deploying a split monorepo with WebSockets and physical container hosting exposes the project to high cost and maintenance overhead. By moving to serverless, we simplify our operational footprint to Vercel, Neon Serverless (Postgres/PostGIS), and Upstash Redis.

Our main technical risk is database connection starvation under concurrent load, which we mitigate by leveraging serverless connection pooling. We also replace container-based WebSockets with stateless Server-Sent Events (SSE) to ensure compatibility with Vercel's execution model.

---

## Key Findings

### Recommended Stack
- **Core:** Next.js 15 (React 19), using TypeScript for front and backend routes.
- **Database:** Neon Serverless PostgreSQL with native PostGIS for geographic zone queries.
- **Cache/Streaming:** Upstash Redis to power Server-Sent Events (SSE) notification streams.
- **AI Core:** Official `@google/genai` Node SDK to call the `gemini-2.5-flash` model.

### Expected Features
- **Must Have (Table Stakes):** Live ingress maps, incident registry databases, volunteer task checklists, and push alerts.
- **Should Have (Differentiator):** Natural language Gemini AI Command Director parsing dispatches, and real-time gate congestion flow rerouting.
- **Defer (v2+):** Dedicated persistent Websocket servers, real-time GPS tracking.

### Architecture Approach
A stateless full-stack architecture running Next.js Server Actions and Edge Route Handlers. Data access is pooler-mediated, and real-time broadcasts utilize Server-Sent Events backed by Upstash Redis.

### Critical Pitfalls
1. **Serverless Connection Starvation** — Mitigated by caching connection clients and routing via Neon's websocket pooler.
2. **Serverless AI Gateway timeouts** — Mitigated by utilizing fast-executing Edge functions for AI routes and enforcing short query timeouts.

---

## Implications for Roadmap

### Phase 1: Tech Stack Consolidation & Database Setup
- **Rationale:** We must strip the old Python dependencies and establish the serverless database before building APIs or UI bindings.
- **Delivers:** Deleted python backend, Neon Serverless integration, PostGIS migrations, and core UI page frameworks.
- **Avoids:** Python runtime configuration issues.

### Phase 2: AI Command Gateway Migration
- **Rationale:** Consolidates our AI command engine in TypeScript, ensuring we can parse operations instructions.
- **Delivers:** Next.js Route handlers for `/api/ai/command` and `/api/ai/analyze`, `@google/genai` client setup, and Zod validator middleware.
- **Addresses:** Gemini AI Command Director.

### Phase 3: Telemetry Stream & Real-time Events
- **Rationale:** Replacing Python WebSockets with Server-Sent Events allows stadium ops and fans to see live crowd metrics on Vercel.
- **Delivers:** SSE route at `/api/telemetry/sse`, Upstash connection pool, and frontend custom hooks.
- **Avoids:** In-memory websocket scaling limits.

---

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Serverless Next.js 15, Neon, and Upstash are well-established patterns. |
| Features | HIGH | The requirements fit the existing stadium operations domain description. |
| Architecture | HIGH | SSE + serverless Postgres resolves Vercel deployment constraints. |
| Pitfalls | HIGH | Connection starvation and gateway timeouts are documented serverless limitations. |

**Overall confidence:** HIGH

---
*Research completed: 2026-07-09*
*Ready for roadmap: yes*
