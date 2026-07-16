# Features Research — Milestone v3.0 (Deployment & Environment)

This document establishes the operational features required for a production-ready cloud deployment of the ArenaOS Next.js 15 platform on Vercel.

---

## 1. Feature Classification Matrix

To optimize deployment speed and maintain architectural hygiene, we categorize features into **Table Stakes** (required for baseline operations), **Differentiators** (highly optimized reliability), and **Anti-features** (architectural patterns that should be avoided).

| Operational Dimension | Table Stakes (Must-Haves) | Differentiators (Value-Adds) | Anti-Features (Avoid) |
|---|---|---|---|
| **Build & CI/CD** | • Lint check (`next lint`) <br>• Compile check (`tsc`) <br>• Next.js build verification (`next build`) <br>• PR unit & mock test execution | • Dependency cache keying <br>• Workspace build isolation via `vercel-ignore.sh` <br>• Automated preview branch deployments | • Running full E2E suites on every push commit (exhausts Gemini/Clerk credits) |
| **Env Setup** | • Fail-fast schema validation (via Zod/T3 Env) <br>• Shared template `.env.example` maintenance | • Isolated staging/production environment namespaces | • Client-side environment variable pollution (exposing API keys via `NEXT_PUBLIC_` prefix) |
| **Database & Cache** | • Neon serverless connection limiters (`max: 1`, low idle timeouts) <br>• Read/Write role isolation | • Zero-downtime DB migrations run out-of-band <br>• Automatic Upstash REST token verification | • Running migrations inside live serverless Route Handlers at request time |
| **Monitoring & Tests** | • Public health check endpoint (`/api/health`) <br>• Database & Redis check execution | • Post-deployment E2E verification test via secret header bypass (`x-arenaos-test-secret`) | • Persistent WebSocket connections inside stateless Next.js 15 edge routes |

---

## 2. Table Stakes (Must-Haves)

### A. Environment Variable Validation Script
* **Description:** A build-time and runtime validator utilizing `zod` to prevent Next.js 15 app router processes from booting or serving routes with undefined configuration variables.
* **Why it is table stakes:** Next.js 15 routes on Vercel are deployed as serverless functions. Missing environment variables (e.g. `GEMINI_API_KEY` or `CLERK_SECRET_KEY`) lead to silent, hard-to-debug route failures under client traffic.
* **Implementation:** A shared config module in `packages/lib/src/env.ts` verifying keys like `DATABASE_URL`, `UPSTASH_REDIS_REST_URL`, and `CLERK_SECRET_KEY` during compilation.

### B. Serverless Connection Pooling
* **Description:** Configuration constraints on Postgres pools to prevent connection exhaustion.
* **Why it is table stakes:** Serverless functions scale horizontally instantly under load. Without connection pooling and limits, each Lambda execution might open a new connection, immediately hitting Postgres connection ceilings (especially on Neon/Supabase starter tiers).
* **Implementation:** Existing pools in [@arenaos/db](file:///D:/fifaworldcup/packages/db/src/index.ts) limit max connections per instance to `1` with a low `idleTimeoutMillis: 10000` to quickly release unused pool links.

### C. Automated CI/CD Compile Checks
* **Description:** Pre-merge validation workflows checking workspace linting, workspace type safety, and Next.js production builds.
* **Why it is table stakes:** Next.js 15 introduces asynchronous dynamic APIs (e.g. `headers()`, `cookies()`, and dynamic params). Compile-time checks ensure all async API invocations are awaited properly and React 19 types do not conflict.

### D. Dynamic Health Check Endpoint
* **Description:** An unauthenticated API route (`/api/health`) that performs live ping operations against the primary Neon DB and Upstash Redis.
* **Why it is table stakes:** Essential for Vercel health monitoring and uptime checks.
* **Next.js 15 Customization:** Must be explicitly declared as `export const dynamic = 'force-dynamic'` to prevent Next.js 15 from statically pre-rendering the 200 OK state during build time, which would mask downstream database failures.

---

## 3. Differentiators (Value-Adds)

### A. Post-Deployment E2E Verification Script
* **Description:** A test suite run against the live preview or production deployment URL to verify SSE, AI, and DB writes.
* **Why it is a differentiator:** Validates that API integrations (Clerk, Gemini, Upstash REST) actually authenticate and communicate correctly under Vercel's edge network constraints, which cannot be fully simulated locally.
* **Implementation:** Exposes a secure path using `x-arenaos-test-secret` (as implemented in [production-verify.test.ts](file:///D:/fifaworldcup/apps/admin/src/tests/production-verify.test.ts)) to allow end-to-end command redirection simulation and SSE telemetry capture post-deployment without human auth intervention.

### B. Out-of-Band Schema Migrations
* **Description:** Running database schema updates via a dedicated step in the CI/CD deployment pipeline using `drizzle-kit migrate` rather than runtime code.
* **Why it is a differentiator:** Decouples code delivery from schema alterations, preventing write collisions and keeping the Vercel function footprint light.

### C. Workspace-Aware Build Filtering (`vercel-ignore.sh`)
* **Description:** Git diff checks running on Vercel deployment scripts to skip builds of unchanged workspace components.
* **Why it is a differentiator:** If a developer edits a styling asset in the `admin` app, Vercel will skip building the `fan` app, dramatically cutting down deployment times, build minutes, and concurrency blockages.

---

## 4. Anti-Features (What to Avoid / Over-Engineering)

### A. Runtime Database Migration Hooks
* **Mistake:** Calling `migrate()` inside a Next.js API route or page server component on load.
* **Consequence:** Causes severe cold-start penalties (adds 1-3 seconds to requests), risks database locks when concurrent functions trigger the hook, and risks partial migrations due to serverless execution limits (typically 10-15s on free/standard tiers).

### B. Persistent WebSocket Gateways on Vercel
* **Mistake:** Porting old WebSocket logic or implementing persistent socket listeners in Vercel edge/serverless routes.
* **Consequence:** Vercel serverless routes run as short-lived processes and cannot maintain long-lived stateful TCP socket connections. WebSockets will be closed immediately after execution. Instead, stateless Server-Sent Events (SSE) backed by Upstash Redis REST connections must be used.

### C. High-Frequency Playwright Runs on Every Commit
* **Mistake:** Spawning extensive browser E2E test runs on every pull request commit.
* **Consequence:** Runs up massive CI build times and depletes external service quotas (Gemini API calls, database writes, Clerk test users). Commit checks should be limited to mock/unit/type tests, while full live verification runs on a scheduled cron or on merges to the `main` release branch.

---

## 5. Existing System Dependencies & Integration Details

1. **Neon PostgreSQL Pool Configuration**
   * Dependencies: [@arenaos/db](file:///D:/fifaworldcup/packages/db/src/index.ts)
   * The pool config must isolate read/write routes. The `fan` app should exclusively depend on `dbReadonly` using the `DATABASE_READONLY_URL` to limit query write permissions in public spaces.

2. **Upstash Redis REST API**
   * Dependencies: [@arenaos/lib/src/redis.ts](file:///D:/fifaworldcup/packages/lib/src/redis.ts)
   * Must use the `@upstash/redis` SDK, which uses HTTP fetch request protocols. This completely bypasses traditional TCP socket needs, making it optimal for stateless edge executions on Vercel.

3. **Clerk Middleware Routing**
   * Dependencies: [apps/admin/src/middleware.ts](file:///D:/fifaworldcup/apps/admin/src/middleware.ts)
   * Ensures dashboard subroutes remain protected. The middleware config must explicitly permit public endpoints (`/api/health`, `/api/telemetry/sse`) and mock bypass headers (`TEST_VERIFICATION_SECRET`) so that pipeline verification sweeps do not fail on login screens.
