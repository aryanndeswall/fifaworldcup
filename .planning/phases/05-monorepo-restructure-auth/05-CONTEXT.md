# Phase 5: Monorepo Restructure & Auth - Context

**Gathered:** 2026-07-09
**Status:** Ready for planning
**Source:** Recommended Defaults

<domain>
## Phase Boundary

Restructure the single flat Next.js repository into a pnpm monorepo consisting of two independent Next.js 15 apps (`apps/fan` and `apps/admin`) and shared workspace packages (`packages/db`, `packages/ui`, `packages/lib`, `packages/hooks`). Protect all admin-facing pages, routes, and API endpoints (including `/api/command`) under `apps/admin/` with Clerk authentication middleware. Implement separate database access roles in Neon PostgreSQL (readonly for fan app, readwrite for admin app) and cache simulation telemetry state in Upstash Redis.

</domain>

<decisions>
## Implementation Decisions

### Monorepo Restructure Strategy
- **D-01:** Structure the repository as a pnpm monorepo with `apps/fan/` (fan portal) and `apps/admin/` (command center).
- **D-02:** Move the existing flat root application to `apps/admin/` to preserve the current admin features (Operations Command Center, telemetry hooks, command APIs) and build `apps/fan/` as a clean, minimal Next.js app.
- **D-03:** Extract shared workspace packages to `packages/db` (Drizzle client and schemas), `packages/ui` (reusable Tailwind UI components), and `packages/lib` (Gemini SDK wrapper, simulation logic, shared utils).

### Admin Authentication & Security
- **D-04:** Install Clerk SDK on the admin application (`apps/admin/`).
- **D-05:** Guard all admin routes (pages, API routes like `/api/command` and `/api/telemetry/sse`) via a global Next.js `middleware.ts` in `apps/admin/`, excluding Clerk auth public paths (sign-in/sign-up).
- **D-06:** Restrict access to the Gemini API key (`GEMINI_API_KEY`) strictly to the admin Vercel deployment variables (public fan app must not have access to this key).

### Database Access Separation
- **D-07:** Split Neon database connection roles:
  - `apps/fan/` connection uses `DATABASE_URL` for `readonly` role (having SELECT-only permission on all schema tables).
  - `apps/admin/` connection uses `DATABASE_URL` for `readwrite` role.

### Telemetry Cache and Pub-Sub
- **D-08:** Move simulation and telemetry state to Upstash Redis (replacing in-process memory). 
- **D-09:** Store simulation metrics (occupancy, capacity, active alerts) in a Redis hash key (`stadium:telemetry`). The `/api/telemetry/sse` route will retrieve updates from this Redis cache to stream updates to dashboards and clients.

### the agent's Discretion
- Clerk layout elements and login/signup page styling.
- Local development scripts to run apps concurrently.
- Specific Redis key structure and TTL (Time-To-Live) configurations.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Monorepo Architecture & Security Gaps
- `.planning/notes/monorepo-split-architecture.md` — Monorepo split layout, package structure, and environment variables scoping.
- `.planning/notes/critical-security-gaps.md` — Security issues resolved by splitting backend, clerk integration, and database readonly/readwrite roles.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/lib/gemini.ts` — Port to `packages/lib/src/gemini.ts` to be reusable.
- `src/lib/db/` — Port to `packages/db/src/` to export Drizzle connection and schemas.
- `src/hooks/useTelemetry.ts` — Move to shared package or duplicate as needed for fan/admin subscription.

### Integration Points
- `src/app/api/command/route.ts` — Relocate to `apps/admin/src/app/api/command/route.ts` and guard with auth middleware.
- `src/app/(dashboard)/` — Relocate to `apps/admin/src/app/` folder.

</code_context>

<specifics>
## Specific Ideas
- The monorepo setup should use `pnpm-workspace.yaml` at root.
- In-memory simulation loop should be moved out to client-triggered SSE scheduler that updates Redis, allowing Vercel functions to remain stateless.

</specifics>

<deferred>
## Deferred Ideas
- Offline Wayfinding and Web Push notifications for the Fan App PWA — Seeded in `.planning/seeds/fan-app-pwa-features.md` to be tackled post monorepo split.

</deferred>

---
*Phase: 05-monorepo-restructure-auth*
*Context gathered: 2026-07-09*
