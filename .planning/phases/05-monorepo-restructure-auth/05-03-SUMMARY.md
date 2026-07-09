---
phase: monorepo-restructure-auth
plan: "03"
subsystem: Telemetry
tech_stack:
  added:
    - "@upstash/redis"
  patterns:
    - Stateless Redis Cache
key_files:
  created:
    - packages/lib/src/redis.ts
  modified:
    - apps/admin/src/lib/simulation.ts
    - apps/admin/src/app/api/telemetry/sse/route.ts
key_decisions:
  - "Migrated simulation telemetry storage from in-process memory state to Upstash Redis REST key-value cache"
requirements_completed: ["ARCH-01"]
duration: 15 min
completed: 2026-07-10T00:03:42Z
---

# Phase 05 Plan 03: Wire Upstash Redis for pub-sub telemetry (replaces in-memory simulation) Summary

## Objective
Replace in-process memory simulation state with stateless Upstash Redis cache storage, allowing the SSE telemetry route to function reliably in serverless environments.

## Substantive Outcome
Refactored the digital twin simulation and telemetry pipeline. Installed and configured the `@upstash/redis` stateless REST client, exporting a unified connection pool singleton that fails back gracefully to an in-memory mock store in local development. Refactored the simulation tick engine to write randomized occupancy walks into the `stadium:telemetry` Redis Hash key via `redis.hset`, and configured the SSE stream handler to read live snapshots from this key using `redis.hgetall` every 3 seconds.

## Self-Check: PASSED
- Verified `@upstash/redis` integration compiles cleanly without type errors.
- Mock fallback allows local command center dev execution without Upstash credentials.
