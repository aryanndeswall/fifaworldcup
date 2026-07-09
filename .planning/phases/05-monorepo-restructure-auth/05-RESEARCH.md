# Phase 5: Monorepo Restructure & Auth - Research

**Researched:** 2026-07-09
**Domain:** pnpm workspaces, Next.js 15, Clerk Auth, Neon PostgreSQL RBAC, Upstash Redis telemetry cache
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01:** Structure the repository as a pnpm monorepo with `apps/fan/` (fan portal) and `apps/admin/` (command center).
- **D-02:** Move the existing flat root application to `apps/admin/` to preserve current admin features and build `apps/fan/` as a clean, minimal Next.js app.
- **D-03:** Extract shared workspace packages to `packages/db` (Drizzle client and schemas), `packages/ui` (reusable Tailwind UI components), and `packages/lib` (Gemini SDK wrapper, simulation logic, shared utils).
- **D-04:** Install Clerk SDK on the admin application (`apps/admin/`).
- **D-05:** Guard all admin routes (pages, API routes like `/api/command` and `/api/telemetry/sse`) via a global Next.js `middleware.ts` in `apps/admin/`, excluding Clerk auth public paths (sign-in/sign-up).
- **D-06:** Restrict access to the Gemini API key (`GEMINI_API_KEY`) strictly to the admin Vercel deployment variables.
- **D-07:** Split Neon database connection roles:
  - `apps/fan/` connection uses `DATABASE_URL` for `readonly` role (SELECT-only on schema tables).
  - `apps/admin/` connection uses `DATABASE_URL` for `readwrite` role.
- **D-08:** Move simulation and telemetry state to Upstash Redis (replacing in-process memory).
- **D-09:** Store simulation metrics (occupancy, capacity, active alerts) in a Redis hash key (`stadium:telemetry`). The `/api/telemetry/sse` route will retrieve updates from this Redis cache to stream updates to dashboards and clients.

### the agent's Discretion
- Clerk layout elements and login/signup page styling.
- Local development scripts to run apps concurrently.
- Specific Redis key structure and TTL (Time-To-Live) configurations.

### Deferred Ideas (OUT OF SCOPE)
- Offline Wayfinding and Web Push notifications for the Fan App PWA — Seeded in `.planning/seeds/fan-app-pwa-features.md`.

</user_constraints>

<architectural_responsibility_map>
## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Monorepo Workspace Split | pnpm workspace | Vercel Deployment | Separates deployments at the CDN level. |
| Admin Route Protection | Frontend Server (Next.js Middleware) | Clerk Auth API | Intercepts request before executing route handler. |
| Database Operations Security | Database/Storage (Neon RBAC) | Drizzle ORM | Controls data mutation capability based on app role. |
| Telemetry Simulation State | Database/Storage (Upstash Redis Cache) | Serverless SSE | Decouples simulation state from in-process memory. |

</architectural_responsibility_map>

<research_summary>
## Summary

Researched best practices for implementing a split pnpm monorepo with Next.js 15, Clerk Auth, Neon DB role splitting, and Upstash Redis.

Key recommendations:
1. Use `pnpm` workspaces for the monorepo split. Move existing root code into `apps/admin/` and create `apps/fan/` as a clean workspace project. Export shared code as local npm dependencies from `packages/` to apps using `workspace:*` specifiers.
2. Secure the admin app via Clerk. Implement standard Clerk middleware in `apps/admin/src/middleware.ts` to guard `/api/command` and all `/overview` dashboard endpoints.
3. Configure Neon RBAC. Split connection strings between `arenaos_readonly` (for fan app) and `arenaos_readwrite` (for admin app). Test and verify that write operations fail on the readonly connection pool.
4. Implement telemetry caching using `@upstash/redis` in next.js route handlers. Replace global in-memory state with Redis Hash commands (`hset`/`hgetall`).

**Primary recommendation:** Build packages incrementally starting with `packages/db` and `packages/lib`, verify build pipelines for individual apps inside their new folders, then set up the Clerk middleware in the admin workspace.
</research_summary>

<standard_stack>
## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @clerk/nextjs | ^6.0.0 | Admin auth middleware & layout components | Standard Next.js auth client |
| @upstash/redis | ^1.34.3 | Stateless Redis HTTP client | Connection-pool friendly client for Vercel Edge functions |
| pg | ^8.22.0 | PostgreSQL database driver | Standard pg connection driver |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| @clerk/nextjs | NextAuth.js | NextAuth requires session DB persistence, Clerk handles sessions natively and provides prebuilt TUI/UI screens |
| pg | @vercel/postgres | Vercel Postgres uses Neon under the hood; pg package is more versatile and direct |

**Installation:**
```bash
# Workspace root package additions
pnpm install --workspace
```
</standard_stack>

<architecture_patterns>
## Architecture Patterns

### Recommended Project Structure
```
D:\fifaworldcup/
├── apps/
│   ├── admin/             # Clerk guarded Operations Center
│   │   ├── package.json
│   │   └── src/app/
│   └── fan/               # Minimal spectator interface
│       ├── package.json
│       └── src/app/
├── packages/
│   ├── db/                # Shared drizzle schemas & connection pool
│   │   ├── package.json
│   │   └── src/index.ts
│   ├── ui/                # Shared Tailwind design components
│   │   ├── package.json
│   │   └── src/index.ts
│   └── lib/               # Shared logic (Gemini gateway, SSE types)
│       ├── package.json
│       └── src/index.ts
├── package.json
└── pnpm-workspace.yaml
```

### Pattern 1: pnpm Workspace Config (`pnpm-workspace.yaml`)
```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

### Pattern 2: Next.js Clerk Middleware (`apps/admin/src/middleware.ts`)
```typescript
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isPublicRoute = createRouteMatcher(['/sign-in(.*)', '/sign-up(.*)']);

export default clerkMiddleware((auth, request) => {
  if (!isPublicRoute(request)) {
    auth().protect();
  }
});

export const config = {
  matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'],
};
```

### Anti-Patterns to Avoid
- **Hardcoded Secret Keys:** Do not commit `CLERK_SECRET_KEY` or `DATABASE_URL` credentials. Use workspace `.env.local` files and link them dynamically.
- **Direct Imports:** Never import files across workspaces relatively (e.g. `../../apps/admin/...`). Always use workspace dependencies defined in `package.json` (`"@arenaos/db": "workspace:*"`).
</architecture_patterns>

<dont_hand_roll>
## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Authentication | Custom cookies, sessions, JWT parsing | Clerk | Session renewal, MFA, OAuth, CSRF mitigation |
| Database Connections | Manual pg connection pools per route | Shared `packages/db` singleton | Prevents database connection exhaustion in serverless environments |
| Redis Connection | Direct TCP client | @upstash/redis REST | REST protocol eliminates TCP connection overhead on serverless cold starts |

</dont_hand_roll>

<common_pitfalls>
## Common Pitfalls

### Pitfall 1: Next.js 15 Import Resolution Gaps
**What goes wrong:** Shared packages fail to resolve inside Next.js during build (Webpack errors).
**Why it happens:** Next.js by default does not transpile workspace packages from `node_modules` during server-side compilation.
**How to avoid:** Enable `transpilePackages: ["@arenaos/db", "@arenaos/ui", "@arenaos/lib"]` inside `apps/admin/next.config.js` and `apps/fan/next.config.js`.

### Pitfall 2: Neon Readonly Mutation Failures
**What goes wrong:** Readonly connection string fails to query or crashes the app.
**Why it happens:** Attempts to perform DB updates (e.g., seeding layout if empty) on the readonly instance throw database exceptions.
**How to avoid:** Ensure that only `apps/admin` performs writes or auto-seeding. `apps/fan` should only invoke `SELECT` statements and handle connection errors gracefully.
</common_pitfalls>

<code_examples>
## Code Examples

### Shared DB Package Export (`packages/db/src/index.ts`)
```typescript
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

export * from './schema';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const db = drizzle(pool, { schema });
```

### Telemetry Redis Client Wrapper (`packages/lib/src/redis.ts`)
```typescript
import { Redis } from '@upstash/redis';

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});
```
</code_examples>

<sota_updates>
## State of the Art (2025-2026)

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| npm/yarn workspaces | pnpm workspaces | 2024+ | Much faster installs, robust node_modules link handling |
| NextAuth | Clerk | 2025 | Eliminates auth database schema maintenance on the client |

</sota_updates>

<sources>
## Sources

### Primary (HIGH confidence)
- Clerk Next.js SDK Documentation — middleware and layouts config.
- pnpm Workspace Handbook — workspace layout guidelines.
- Upstash Redis REST SDK Documentation — REST client initialization.

</sources>

<metadata>
## Metadata
- Research scope: monorepo workspaces, auth middleware, database access roles, Redis HTTP telemetry cache.
- Research date: 2026-07-09
- Valid until: 2026-08-09
</metadata>

---
*Phase: 05-monorepo-restructure-auth*
*Research completed: 2026-07-09*
*Ready for planning: yes*
