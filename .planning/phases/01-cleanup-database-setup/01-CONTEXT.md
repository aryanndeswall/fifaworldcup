# Phase 1: Cleanup & Database Setup - Context

**Gathered:** 2026-07-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Consolidate the monorepo by removing Python backend dependencies, migrating the Next.js frontend code to the root folder for flat-directory simplicity, and establishing a type-safe Drizzle ORM PostGIS schema for serverless Postgres.

</domain>

<decisions>
## Implementation Decisions

### Directory Consolidation
- **D-01:** Delete `apps/backend/` and merge the Next.js app from `apps/frontend/` directly to the project root directory. This eliminates monorepo complexity (YAGNI style).

### Database ORM
- **D-02:** Use **Drizzle ORM** for lightweight database queries. It supports standard SQL-like syntax and minimizes cold-start latency in serverless environments.

### Migration Management
- **D-03:** Apply database schemas automatically using `drizzle-kit push:pg` (or equivalent Drizzle push commands) during deployment hooks rather than managing raw SQL files manually.

### the agent's Discretion
- Drizzle table structure details and geometry formatting (e.g. lat/lng storage configuration) are left to agent discretion.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

- No external specs — requirements fully captured in decisions above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/components/SideRays.tsx` — Map overlays and visual styling.
- `src/stores/` — Zustand store definitions for crowd, fan, volunteer, and incident management.

### Integration Points
- Root folder will hold Next.js configuration files (`next.config.js`, `tsconfig.json`, `package.json`).

</code_context>

<specifics>
## Specific Ideas
- No specific requirements — open to standard approaches.

</specifics>

<deferred>
## Deferred Ideas
- None — discussion stayed within phase scope.

</deferred>

---
*Phase: 01-cleanup-database-setup*
*Context gathered: 2026-07-09*
