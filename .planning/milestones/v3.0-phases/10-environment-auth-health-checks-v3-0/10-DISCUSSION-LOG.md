# Phase 10: Environment, Auth, & Health Checks (v3.0) - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-18
**Phase:** 10-environment-auth-health-checks-v3-0
**Areas discussed:** Environment Variable Validation, Clerk Subdomain Auth, SSE Telemetry & Upstash Redis REST, Dynamic Health Checks

---

## Environment Variable Validation

| Option | Description | Selected |
|--------|-------------|----------|
| Build-time in Next.js config & Run-time in shared packages | Run Zod-based validation during build-time (in next.config.js) and run-time. Define schemas in `packages/lib/src/env.ts`. | ✓ |
| Only run-time on app initialization | Check variables dynamically at startup, allowing builds to pass but crashing on start. | |
| Pre-build script | Run checks in a standalone script before `next build`. | |

**User's choice:** Build-time in Next.js config & Run-time in shared packages (Recommended Default)
**Notes:** Auto-selected as the standard approach.

---

## Clerk Subdomain Auth

| Option | Description | Selected |
|--------|-------------|----------|
| Clerk Middleware with custom domain & isSatellite configuration | Configure Clerk with `domain: ".arenaos.dev"` and `isSatellite: true` on subdomains to share cookies across wildcard domains. | ✓ |
| Separate sessions per subdomain | Each subdomain requires separate logins. | |

**User's choice:** Clerk Middleware with custom domain & isSatellite configuration (Recommended Default)
**Notes:** Auto-selected as the standard approach to support wildcard session sharing.

---

## SSE Telemetry & Upstash Redis REST

| Option | Description | Selected |
|--------|-------------|----------|
| Server-side connection termination at 30 seconds with automatic client reconnection | Enforce a strict server-side connection timeout of 30 seconds in the Next.js SSE endpoint, writing a final close message. Client reconnects automatically. | ✓ |
| Client-side timeout | Rely on client-side timers to close the connection, which is unreliable in serverless functions. | |

**User's choice:** Server-side connection termination at 30 seconds with automatic client reconnection (Recommended Default)
**Notes:** Auto-selected to prevent Vercel serverless execution timeouts.

---

## Dynamic Health Checks

| Option | Description | Selected |
|--------|-------------|----------|
| Force dynamic routing and set no-cache headers | Configure endpoint with `export const dynamic = 'force-dynamic'` and `Cache-Control: no-store, no-cache, must-revalidate` to avoid static caching. | ✓ |
| Time-based revalidation | Allow cached dynamic stats with short TTL. | |

**User's choice:** Force dynamic routing and set no-cache headers (Recommended Default)
**Notes:** Auto-selected to ensure real-time liveness diagnostic results.

---

## the agent's Discretion

- Precise schema definitions under Zod.
- Exact log warning output format when fallbacks are used.
- Dynamic health check payload key naming.

---

## Deferred Ideas

- CI/CD automated pipeline build/lint/test runs (Phase 11).
- Production verification integration script (Phase 11).
