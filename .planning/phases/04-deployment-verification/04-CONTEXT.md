# Phase 4: Deployment & Verification - Context

**Gathered:** 2026-07-10
**Status:** Ready for planning
**Source:** Recommended Defaults

<domain>
## Phase Boundary

Configure production environment variables, deploy the monorepo applications to Vercel, and execute end-to-end user-acceptance testing (UAT) to verify real-time routing under production serverless constraints.

</domain>

<decisions>
## Implementation Decisions

### Vercel Project Architecture
- **D-01:** Deploy the monorepo applications as **two separate Vercel projects**:
  - `apps/admin` (admin command center, simulation engine endpoints, coordinator dashboard, and command APIs).
  - `apps/fan` (minimal public fan portal).
- **D-02:** Isolate environment secrets at the Vercel project level. `GEMINI_API_KEY` and `CLERK_SECRET_KEY` are only configured in the `admin` project. The `fan` project must not have access to these secrets.

### Production Database Strategy
- **D-03:** Configure a live Neon serverless Postgres database for production.
- **D-04:** Setup `DATABASE_URL` as a Vercel project environment variable.
  - `apps/admin` uses the connection string with readwrite database role.
  - `apps/fan` uses the connection string with readonly database role (limiting access to SELECT queries).
- **D-05:** Run Drizzle schema migrations to ensure tables (zones, gates, turnstiles, incidents) and PostGIS spatial indices are created in the production database.

### Real-Time Telemetry Cache Strategy
- **D-06:** Configure live Upstash Redis connection parameters (`UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`) on Vercel.
- **D-07:** Share the same Upstash Redis instance between the `admin` and `fan` Vercel projects so that the admin simulator writes and the fan reader reads from the same telemetry cache.

### Verification Loop Strategy
- **D-08:** Add a hidden `/api/health` diagnostic endpoint in both `apps/admin` and `apps/fan` that queries the database and Redis cache to verify connection liveness.
- **D-09:** Create a local verification test script (`apps/admin/src/tests/production-verify.test.ts`) that runs against the deployed Vercel URL. This script performs health checks, sends a mock command payload, and verifies the simulation update loop.

### the agent's Discretion
- Vercel project configuration names and custom domains.
- Local verification test command structure.
- Health check API payload structure and response codes.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Monorepo & Deployment Spec
- `.planning/notes/monorepo-split-architecture.md` — Monorepo split layout, package structure, and environment variables scoping.
- `.planning/notes/critical-security-gaps.md` — Security issues resolved by splitting backend, clerk integration, and database readonly/readwrite roles.

</canonical_refs>

<specifics>
## Specific Ideas
- The `/api/health` endpoint should return `{ status: 'ok', services: { db: 'connected', redis: 'connected' } }` or return `500` if any backend connection fails.

</specifics>

<deferred>
## Deferred Ideas
None — discussion stayed within phase scope.

</deferred>

---

*Phase: 04-deployment-verification*
*Context gathered: 2026-07-10*
