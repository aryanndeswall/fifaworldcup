# Project Research Summary

**Project:** ArenaOS — Smart Stadium Operating System
**Domain:** Smart Stadium Logistics & Crowd Control (SaaS / Web Application / Monorepo)
**Researched:** 2026-07-16
**Confidence:** HIGH

## Executive Summary

ArenaOS is a real-time, mission-critical stadium logistics and crowd management platform designed for the FIFA World Cup 2026. Experts build systems of this nature using high-reliability, low-latency, and horizontally scalable edge and serverless architectures. By consolidating the old Python/Next.js stack into a unified Next.js 15 monorepo, ArenaOS achieves extreme deployment agility on Vercel while leveraging fully managed cloud infrastructure such as Neon PostgreSQL (with PostGIS spatial mapping) and Upstash Redis.

Our recommended approach focuses on optimizing stateless serverless routes and Edge runtimes. In this paradigm, traditional persistent TCP connections are replaced with connectionless REST APIs or strictly pooled connection drivers. We utilize Neon's transaction pooler (PgBouncer) with an application-level pool constraint (`max: 1`) to prevent database socket exhaustion, alongside stateless `@upstash/redis` HTTP clients for telemetry storage. Authentication is securely managed at the edge using Clerk's Next.js middleware with targeted matcher patterns to minimize overhead.

The key operational risks include database connection exhaustion under rapid auto-scaling, execution timeouts on third-party AI APIs, and infinite Server-Sent Event (SSE) connection billing drains on Vercel. We mitigate these risks by: scoping Neon connection pools strictly; forcing Node.js runtimes with extended timeouts for Gemini AI routes; terminating SSE telemetry streams after 30 seconds (relying on client-side auto-reconnection); and establishing a robust GitHub Actions CI/CD pipeline that validates builds and performs schema migrations out-of-band before triggering Vercel deployments.

## Key Findings

### Recommended Stack

The production stack uses [Next.js 15](file:///D:/fifaworldcup/.planning/research/STACK.md#L13) and [React 19](file:///D:/fifaworldcup/.planning/research/STACK.md#L14) as the framework foundation, deployed on Vercel. The database layer consists of Neon PostgreSQL managed via Drizzle ORM, optimized for serverless instances by combining the `@neondatabase/serverless` driver with Neon's PgBouncer transaction-pooled host to handle scaling without exceeding connection limits. Cache and live telemetry states are managed via Upstash Redis REST API to avoid TCP pool exhaustion in edge environments. Clerk Next.js SDK provides identity and access control management.

**Core technologies:**
- **Next.js 15 & React 19**: Full-stack framework and frontend library — Provides asynchronous dynamic server APIs, Server Components, and optimized rendering on Vercel.
- **Neon PostgreSQL & Drizzle ORM**: Spatial database & typesafe ORM — Enables PostGIS queries for stadium logistics with serverless PgBouncer connection pooling to avoid connection crashes.
- **Upstash Redis (@upstash/redis)**: Stateless HTTP cache — Offers zero-TCP connection caching for live crowd congestion and telemetry data, fully compatible with Edge runtimes.
- **Clerk Auth (@clerk/nextjs)**: Serverless user authentication — Secures the admin dashboard at the middleware layer with optimized routing matchers and staging/prod credential validation.
- **GitHub Actions (CI/CD)**: Integration and validation pipeline — Enforces type compilation, code linting, unit/mock tests, out-of-band migrations, and runs post-deployment verification tests.

### Expected Features

The platform prioritizes deployment hygiene, scalability, and robust diagnostic capabilities. Baseline requirements (table stakes) focus on serverless database safety, fail-fast configuration validation, automated build gates, and dynamic health endpoints. Competitive differentiators highlight post-deployment verification testing via custom header bypasses, out-of-band database schema migrations, and workspace-aware build filtering to optimize CI/CD speed.

**Must have (table stakes):**
- **Zod-based Environment Variable Validation** — Prevents Next.js app router processes from booting or serving routes with undefined configuration variables (e.g., missing API keys).
- **Serverless Connection Pooling Limits** — Restricts Neon connection sizes per instance (`max: 1`, low idle timeouts) to prevent Lambda instances from exhausting database connection slots.
- **Automated CI/CD Compile Checks** — Enforces workspace type safety (`tsc --noEmit`), lint checks, and Next.js production build validation on pull requests.
- **Dynamic `/api/health` Check Endpoint** — Performs live, dynamic queries against Neon DB and Upstash Redis using `force-dynamic` to prevent pre-rendered caching of server state.

**Should have (competitive):**
- **Post-Deployment E2E Verification Script** — Validates that integrated services (Clerk, Gemini, Upstash REST) communicate properly under Vercel's real network environment using a secret header bypass (`x-arenaos-test-secret`).
- **Out-of-Band Schema Migrations** — Decouples database schema migrations from runtime route execution by running `drizzle-kit migrate` in CI via direct connection mode.
- **Workspace-Aware Build Filtering** — Uses Vercel ignore scripts to skip building unaffected monorepo packages (e.g., skips fan app rebuild when only admin styling is altered).

**Defer (v2+):**
- **Stateful WebSocket Gateways on Vercel** — Serverless edge functions cannot maintain persistent TCP sockets; real-time updates should use REST-backed SSE or managed stateful providers.
- **High-Frequency Browser E2E Test Runs in CI/CD** — Postponed to avoid excessive Gemini API and Clerk test credentials quotas exhaustion on every push commit.

### Architecture Approach

ArenaOS is structured as a pnpm monorepo deployed on Vercel. Because the serverless environments are stateless, the architecture decouples read-write operations (Admin App) from read-only operations (Fan App) at the database layer. In-memory data states are replaced with a stateless Upstash Redis cache accessed via HTTP REST, which supports serverless SSE (Server-Sent Events) telemetry streams. The deployment architecture relies on GitHub Actions to orchestrate linting, unit testing, schema migrations (via direct session strings), and final deployment verification.

**Major components:**
1. **Admin Application (`apps/admin`)** — Secured via Clerk middleware, handles coordinator natural language commands (Gemini AI), writes incident dispatches, and pushes crowd telemetry.
2. **Fan Application (`apps/fan`)** — Accessible to the public, queries the database via read-only credentials, and consumes live telemetry overlays.
3. **Managed Cloud Infrastructure (Neon / Upstash / Clerk)** — Provides connection-pooled transaction Postgres, stateless HTTP-based Redis caching, and edge-compatible identity provider services.
4. **CI/CD Build & Verification Pipeline (GitHub Actions)** — Coordinates gates for verification, out-of-band schema migrations, Vercel deployments, and post-deployment URL diagnostics.

### Critical Pitfalls

1. **Serverless Connection Pool Leakage** — Avoid setting default pool sizing. Limit the connection pool maximum size to exactly `1` in production and use Neon's pgBouncer endpoint (`-pooler`) for query traffic.
2. **Edge Runtime Socket Failures** — Standard Node `pg` TCP drivers will fail in Edge routes (`export const runtime = 'edge'`). Use the connectionless HTTP client (`neon` from `@neondatabase/serverless`) for Edge execution and keep pool-reliant routes on standard Node.js runtime.
3. **Serverless SSE Billing Exhaustion** — Infinite `setInterval` loops inside serverless functions keep Lambdas running forever. Implement a 30-second timeout to close the stream on the server, letting the client library auto-reconnect.
4. **Gemini SDK Route Timeouts** — API commands requiring LLM schema translations can exceed Edge CPU runtime limits (1.5s). Run coordinator command endpoints on standard Node.js serverless runtime and set `export const maxDuration = 30;`.
5. **Static Bundle Secret Leaks** — Prefixing server-only variables with `NEXT_PUBLIC_` exposes database connections and Gemini keys to client-side JS. Ensure private keys are strictly parsed on the server side without prefixes.

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 9: Vercel Workspace & Database Configuration
- **Rationale:** First, establish project-level environments and connection pooling settings because without this, database connectivity crashes under build checks.
- **Delivers:** Vercel projects configured with workspace settings, `@arenaos/db` connection limits (`max: 1`), and `DATABASE_URL` routing.
- **Addresses:** Serverless Connection Pooling, Zod environment validation.
- **Avoids:** Serverless Connection Pool Leakage, Edge Runtime Socket Failures.

### Phase 10: Auth, Cache, and Health Diagnostics
- **Rationale:** Once environments and DB are configured, verify third-party credentials (Clerk and Upstash Redis REST) and setup health check endpoints (`/api/health`) to expose diagnostic metrics for the CI runner.
- **Delivers:** Edge-compatible `/api/health` route, Clerk wildcard session sharing, Upstash REST verification, and server-terminated 30s telemetry SSE routing.
- **Uses:** Clerk NextJS SDK, Upstash REST Client, Dynamic route exports.
- **Implements:** Admin / Fan application configurations, `/api/health` ping logic.

### Phase 11: CI/CD Pipeline & Post-Deployment Verification
- **Rationale:** Build automation checks, linting, out-of-band schema migrations, and post-deployment URL diagnostics to ensure the application is continuously testable and stable.
- **Delivers:** GitHub Actions workflow (`.github/workflows/ci.yml`), post-deployment E2E verify script (`test:verify`).

### Phase Ordering Rationale

- **Why this order:** Setting up the Vercel projects and database pooling is a hard dependency for any deployment. Once the basic runtime infrastructure is ready, authentication policies and caching details can be implemented. Finally, automated pipeline scripts bind all these pieces together and verify them post-deployment.
- **Why this grouping:** Grouping environment and database configs ensures the DB pool is tested before routing traffic. Authentication and caching are grouped because they govern the runtime session state. The CI/CD and verification script are grouped since the verification script runs as the final step in the pipeline.
- **How this avoids pitfalls:** It runs migrations out-of-band during the CI/CD phase (avoiding runtime locks) and enforces strict mock variables during compilation. It also separates read-only/read-write keys before deployment to ensure role isolation.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 10 (Auth & Cache):** Needs close coordination with the Clerk domain settings. Custom cookies on `.arenaos.dev` require wildcard configuration and satellite URL middleware testing.
- **Phase 11 (CI/CD & Verification):** Integration with Gemini API and Clerk requires headers like `x-arenaos-test-secret` to bypass login flows during post-deployment verification testing.

Phases with standard patterns (skip research-phase):
- **Phase 9 (Vercel & Database):** Standard Vercel monorepo workspace settings and Drizzle connection pool limits are well-documented.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Library versions and serverless driver constraints are fully detailed and verified. |
| Features | HIGH | Table stakes, differentiators, and anti-features are clearly mapped. |
| Architecture | HIGH | Decoupled read-write database paths, REST cache, and GitHub CI gates are explicitly defined. |
| Pitfalls | HIGH | Specific issues like connection leakage, edge socket compatibility, and SSE billing are addressed. |

**Overall confidence:** HIGH

### Gaps to Address

- **Clerk Satellite Domain Testing:** Session sharing between `admin.arenaos.dev` and `fan.arenaos.dev` should be verified manually post-deployment.
- **Live Upstash latency at Edge:** Assess latency of REST HTTP operations compared to persistent TCP connections in high-concurrency environments.

## Sources

### Primary (HIGH confidence)
- Next.js 15 App Router & Edge Runtime documentation
- Neon Serverless Postgres Connection Pooling and Driver specifications
- Upstash Redis REST API and SDK instructions
- Clerk Middleware and Custom Domain authentication guides

### Secondary (MEDIUM confidence)
- Vercel monorepo setup guidelines for pnpm workspaces
- Drizzle ORM transaction limits when using PgBouncer

---
*Research completed: 2026-07-16*
*Ready for roadmap: yes*
