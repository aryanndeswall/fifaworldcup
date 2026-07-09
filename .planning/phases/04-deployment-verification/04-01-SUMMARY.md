---
plan: "04-01"
phase: "04"
status: complete
started: "2026-07-10T00:36:00.000Z"
completed: "2026-07-10T00:47:00.000Z"
---

# Summary: Plan 04-01 — Deployment & Verification

## What Was Built

Configured the ArenaOS monorepo for serverless deployment readiness across four tasks:

1. **Next.js transpilePackages** — Both `apps/admin/next.config.js` and `apps/fan/next.config.js` created with `transpilePackages: ['@arenaos/db', '@arenaos/ui', '@arenaos/lib']` so shared workspace packages compile correctly during Vercel production builds.

2. **Serverless DB pool limits** — `packages/db/src/index.ts` updated to set `max: 1` and `idleTimeoutMillis: 10000` on both `writePool` and `readPool` pg.Pool instances. Prevents serverless function invocations from exhausting Neon's connection limits across cold starts.

3. **Vercel build-ignore script + fan config** — `scripts/vercel-ignore.sh` created to detect relevant git changes (`packages/`, app-specific dirs, lock files) and exit `0` (skip) or `1` (proceed) accordingly. Reduces redundant deployments in a monorepo when only unrelated apps change.

4. **Health endpoints, auth bypass, and E2E test runner**:
   - `apps/admin/src/app/api/health/route.ts` — Checks write-db (`db`) and redis connectivity; returns `{ status, services }` JSON.
   - `apps/fan/src/app/api/health/route.ts` — Checks read-only-db (`dbReadonly`) and redis; enforces that the public app cannot mutate data.
   - `apps/admin/src/middleware.ts` — Extended Clerk middleware to expose `/api/health` as a public route and add `x-arenaos-test-secret` header bypass for E2E testing without a Clerk session.
   - `apps/admin/package.json` — Added `"test:verify": "tsx src/tests/production-verify.test.ts"` script and `tsx ^4.7.0` devDependency.
   - `apps/admin/src/tests/production-verify.test.ts` — E2E runner that verifies health endpoint, AI command endpoint (with bypass header), and SSE telemetry stream against `TARGET_URL`.

## Self-Check: PASSED

| Check | Status |
|-------|--------|
| `apps/admin/next.config.js` contains `transpilePackages` | ✓ |
| `apps/fan/next.config.js` contains `transpilePackages` | ✓ |
| `packages/db/src/index.ts` pool limits `max: 1` present | ✓ |
| `scripts/vercel-ignore.sh` exists | ✓ |
| `apps/admin/src/middleware.ts` contains `x-arenaos-test-secret` bypass | ✓ |
| `apps/admin/src/app/api/health/route.ts` exists | ✓ |
| `apps/fan/src/app/api/health/route.ts` exists | ✓ |
| `apps/admin/src/tests/production-verify.test.ts` exists | ✓ |
| `apps/admin/package.json` has `test:verify` script | ✓ |
| TypeScript compilation `tsc --noEmit` passes | ✓ |

## Key Files

### Created
- `apps/admin/next.config.js`
- `apps/fan/next.config.js`
- `scripts/vercel-ignore.sh`
- `apps/admin/src/app/api/health/route.ts`
- `apps/fan/src/app/api/health/route.ts`
- `apps/admin/src/tests/production-verify.test.ts`

### Modified
- `packages/db/src/index.ts` — Added `max: 1`, `idleTimeoutMillis: 10000` to both pools
- `apps/admin/src/middleware.ts` — Added `/api/health` public route and test bypass header
- `apps/admin/package.json` — Added `test:verify` script and `tsx` devDependency

## Deviations

None. All tasks executed exactly as specified in the plan.

## Commits

- `bdd7427` — feat(04-01): configure transpilePackages for @arenaos/admin
- `87d7f28` — feat(04-01): restrict Neon DB pool limits for serverless (max:1, idle:10s)
- `c9bfdbe` — feat(04-01): add vercel-ignore.sh and configure fan transpilePackages
- `47c487f` — feat(04-01): add health endpoints, auth bypass, and E2E verification script
