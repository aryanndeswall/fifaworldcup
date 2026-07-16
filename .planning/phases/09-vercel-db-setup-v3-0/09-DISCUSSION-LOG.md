# Phase 09: Vercel & DB Setup (v3.0) - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-16
**Phase:** 09-vercel-db-setup-v3-0
**Areas discussed:** Vercel Project Setup, Drizzle Config & Migration Location, Migration Pipeline Strategy, Neon Pool Capacity Configuration

---

## Vercel Project Setup

| Option | Description | Selected |
|--------|-------------|----------|
| Separate projects on Vercel with vercel-ignore.sh build skip checks | Cuts build times and enforces security boundaries | ✓ |
| Single Vercel project with multi-zone routing | More complex setup, routing overhead | |

**User's choice:** Separate projects on Vercel with vercel-ignore.sh build skip checks (cuts build times and enforces security boundaries)
**Notes:** Decided to separate projects on Vercel, targeting each monorepo app individually, enabling build filters.

---

## Drizzle Config & Migration Location

| Option | Description | Selected |
|--------|-------------|----------|
| Output migrations to 'packages/db/drizzle' | Keeps the database package self-contained and clean | ✓ |
| Output migrations to root 'drizzle/' directory | Places database files at the repository root level | |

**User's choice:** Output migrations to 'packages/db/drizzle' (keeps the database package self-contained and clean)
**Notes:** Storing database schema migrations close to database workspace packages.

---

## Migration Pipeline Strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Out-of-band migrations via GitHub Actions utilizing direct database URL | Prevents transaction lock issues and cold-start route latencies | ✓ |
| Runtime migrations inside serverless functions on request | Increases cold start times, risks connection slot lockups | |

**User's choice:** Out-of-band migrations via GitHub Actions utilizing direct database URL (prevents transaction lock issues and cold-start route latencies)
**Notes:** Bypassing pgBouncer pooled ports using direct host for migrations in build pipeline.

---

## Neon Pool Capacity Configuration

| Option | Description | Selected |
|--------|-------------|----------|
| Make pool settings dynamic | Read 'DB_POOL_MAX' from environment variables, defaulting to '1' for serverless safety | ✓ |
| Keep pool settings hardcoded | Hardcoded 'max: 1' inside packages/db/src/index.ts | |

**User's choice:** Make pool settings dynamic (read 'DB_POOL_MAX' from environment variables, defaulting to '1' for serverless safety)
**Notes:** Connecting dynamically to pool size values while keeping safety boundaries for Edge routes.

---

## Deferred Ideas
- Clerk wildcard auth cookie subdomain integration (Phase 10).
- Upstash Redis HTTP client configurations (Phase 10).
- Health check dynamic endpoints (Phase 10).
- GitHub actions deployment files (Phase 11).
