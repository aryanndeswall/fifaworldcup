# Phase 10: Environment, Auth, & Health Checks (v3.0) - Context

**Gathered:** 2026-07-18
**Status:** Ready for planning

<domain>
## Phase Boundary

Implement validation of staging and production environment configurations, Clerk middleware wildcard sessions, connectionless Upstash Redis HTTP REST bindings, and dynamic health check endpoints.

Specifically, this phase anchors:
- Designing a centralized environment variable schema using Zod, integrated to crash builds/starts if required vars are missing.
- Configuring Clerk middleware to support wildcard subdomain sessions across `*.arenaos.dev` subdomains.
- Verifying connectionless Upstash Redis HTTP REST client integration, ensuring Server-Sent Events (SSE) telemetry endpoints close connection streams cleanly at 30 seconds to prevent lambda execution timeouts.
- Implementing a dynamic `/api/health` diagnostic route for both Admin and Fan apps to verify Neon DB and Upstash Redis connectivity with strict no-cache settings.

</domain>

<decisions>
## Implementation Decisions

### Environment Variable Validation
- **D-01:** Run Zod-based environment variable validation during Next.js build-time (integrated into `next.config.js` or via entry-point module imports) and run-time.
- **D-02:** Define schemas in `packages/lib/src/env.ts` splitting variables into:
  - **Server variables:** `DATABASE_URL`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `CLERK_SECRET_KEY`, `TEST_VERIFICATION_SECRET`, `GEMINI_API_KEY`.
  - **Client/Public variables:** `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN`, `NEXT_PUBLIC_API_URL`.
- **D-03:** Skip strict crashing validation for missing secrets only during local development if dummy/placeholder values are present (e.g., local SQLite/postgres, local MockRedis), but enforce immediate build termination when `NODE_ENV` or `ENVIRONMENT` is set to `production` or `staging`.

### Clerk Subdomain Auth
- **D-04:** Update `apps/admin/src/middleware.ts` to support wildcard subdomain auth sharing across the root domain `.arenaos.dev`. Configure the Clerk middleware options with `domain: ".arenaos.dev"` and `isSatellite: true` when running on a subdomain.

### SSE Telemetry & Upstash Redis REST
- **D-05:** Telemetry SSE endpoints must query Upstash Redis strictly using HTTP REST bindings (via `@upstash/redis` in `packages/lib/src/redis.ts`) to stay serverless-friendly.
- **D-06:** Enforce a strict server-side connection timeout of 30 seconds in the Next.js SSE endpoint to prevent serverless function execution timeouts. Cleanly write a final close message and end the response writer, allowing the client-side UI to reconnect automatically if needed.

### Dynamic Health Checks
- **D-07:** Create dynamic `/api/health` endpoints (in both `apps/admin` and `apps/fan` as required) returning JSON statuses of Neon DB and Upstash Redis connectivity.
- **D-08:** Set route configurations to `export const dynamic = 'force-dynamic'` and configure headers `Cache-Control: no-store, no-cache, must-revalidate` to prevent Next.js from caching dynamic connection checks.

### the agent's Discretion
- The exact structure of Zod schemas and validation helper outputs.
- The warning log format when falling back to MockRedis or placeholder Clerk credentials.
- The precise JSON payload keys for `/api/health` (e.g. `{ status: "ok", services: { db: "connected", redis: "connected" } }`).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Configuration & Auth
- `apps/admin/src/middleware.ts` — Existing Clerk auth middleware & bypass configuration.
- `packages/lib/src/redis.ts` — Upstash Redis connectionless client client and MockRedis.
- `packages/db/src/index.ts` — Database connection pooling limits.

### Requirements & Roadmap
- `.planning/ROADMAP.md` — Goals and success criteria for Phase 10.
- `.planning/REQUIREMENTS.md` — Core specifications for DEPLOY-03 and DEPLOY-05.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- [packages/lib/src/redis.ts](file:///packages/lib/src/redis.ts): Upstash client with in-memory MockRedis fallback already set up.
- [apps/admin/src/middleware.ts](file:///apps/admin/src/middleware.ts): Clerk middleware with public route matchers and test bypass headers already implemented.

### Established Patterns
- Monorepo package transpilation (`packages/lib`, `packages/db`) enabled in `next.config.js`.
- Zod is already included as a dependency in the admin application for validation.

### Integration Points
- `next.config.js` of both Next.js applications (for build-time environment checks).
- `/api/health` path route handler.

</code_context>

<specifics>
## Specific Ideas

- Check if `DATABASE_URL` is configured correctly, and issue a simple `SELECT 1;` query in `/api/health` using the `@arenaos/db` pooler to verify connection.
- Ensure the SSE stream closes cleanly in Next.js by calling `writer.close()` or returning a `ReadableStream` that cancels itself.

</specifics>

<deferred>
## Deferred Ideas

- **CI/CD Automated Pipelines (DEPLOY-04)** — Deferred to Phase 11.
- **E2E verification tests (DEPLOY-05)** — Production post-deployment verify script deferred to Phase 11.

</deferred>

---

*Phase: 10-environment-auth-health-checks-v3-0*
*Context gathered: 2026-07-18*
