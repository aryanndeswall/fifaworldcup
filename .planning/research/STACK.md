# Stack & Environment Configuration Research — Milestone v3.0 (Deployment & Environment)

This document establishes the production deployment stack, connection pooling mechanisms, Vercel monorepo configurations, environment variables schema, and CI/CD configurations for ArenaOS.

---

## 1. Production Dependency Matrix

The following table lists the specific library versions utilized or required for production deployment on Vercel:

| Dependency | Active Version | Recommended Prod Target | Purpose / Role |
| :--- | :--- | :--- | :--- |
| **Next.js** | `15.0.0-rc.1` | `^15.0.0` (Stable) | Core full-stack application framework. |
| **React** | `19.0.0-rc.0` | `^19.0.0` (Stable) | Frontend rendering library. |
| **@neondatabase/serverless** | `^1.1.0` | `^1.1.0` | Serverless database client querying Neon over WebSockets/HTTP. |
| **drizzle-orm** | `^0.45.2` | `^0.45.2` | Typesafe ORM mapping queries to PostGIS schema. |
| **pg** (node-postgres) | `^8.22.0` | `^8.22.0` | Native Node.js TCP driver for local/script fallback. |
| **@upstash/redis** | `^1.34.0` | `^1.34.0` | Stateless HTTP-based Redis client for telemetry caches. |
| **@clerk/nextjs** | `^6.0.0` | `^6.0.0` | Serverless authentication SDK. |
| **drizzle-kit** | `^0.31.10` | `^0.31.10` | Database migration and generation tool (dev dependency). |
| **tsx** | `^4.23.0` | `^4.23.0` | TypeScript execution environment for test runners and verify scripts. |

---

## 2. Neon PostgreSQL Serverless Connection Pooling

### The Serverless Connection Problem
Traditional long-lived applications maintain persistent TCP connection pools (e.g. standard `new Pool` with `max: 20` or higher from `pg`). In serverless architectures like Vercel, functions spin up instantly in response to client traffic, creating many isolated execution containers.
* **The Risk:** If each container creates its own connection pool, concurrent requests will immediately hit PostgreSQL's server-side connection limits (typically 20 connections on Hobby tiers, 100–500 on Pro tiers), leading to database crashes.
* **The Solution:** We implement a two-pronged pooling strategy:
  1. **Application-level pool limits:** In [packages/db/src/index.ts](file:///D:/fifaworldcup/packages/db/src/index.ts#L15), we enforce `max: 1` per instance and set a low `idleTimeoutMillis: 10000` to quickly release idle connections.
  2. **Neon Connection Pooler (PgBouncer):** In production, we connect using Neon's connection pooler string (containing `-pooler` in the hostname). PgBouncer runs in **Transaction Mode**, allowing thousands of stateless serverless instances to share a small, highly optimized pool of physical database connections.

### Driver & Pooling Integration Configuration
Depending on the Next.js runtime environment (standard Serverless vs. Edge Runtime), we must use the correct driver:

#### A. Standard Node.js Serverless Runtime
For standard serverless routes (`export const runtime = 'nodejs'`), we use the `@neondatabase/serverless` WebSocket pool or direct pooled connection strings:
```typescript
import { Pool } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL, // Must be the pooled (-pooler) connection string
  max: 1, // Restrict connection size per serverless container
  idleTimeoutMillis: 10000,
});

export const db = drizzle(pool);
```
> [!IMPORTANT]
> Since Neon's PgBouncer pooler runs in transaction mode, **Prepared Statements** must be disabled. This prevents session collisions. In Drizzle ORM, prepared statements can be turned off globally by using the HTTP-based driver or configuring the connection parameter `prepare: false` if executing via specialized WebSocket configurations.

#### B. Vercel Edge Runtime
Edge functions do not support persistent TCP pools or WebSockets in the same manner. For Edge-runtime endpoints, we must use Neon's HTTP client which is 100% connectionless:
```typescript
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';

const sql = neon(process.env.DATABASE_URL!); // Wire-compatible connectionless client
export const db = drizzle(sql);
```

---

## 3. Upstash Redis Connection Pooling & REST Edge Bindings

### The "No-Pool" Rationale
Traditional Redis clients (like `ioredis` or `redis`) require persistent TCP socket connections (`net.Socket`), which quickly saturate connection pools under serverless horizontal scaling.
* **Connectionless HTTP REST Model:** `@upstash/redis` interacts with Redis using secure stateless HTTP requests via standard `fetch`.
* **Zero Pooling Overhead:** Because every query is a single HTTP request/response cycle, there are **no persistent TCP connections** maintained.
* **Benefits:** 
  1. No risk of running out of Redis connection slots in a serverless environment.
  2. Complete compatibility with the Vercel Edge Runtime (no TCP/UDP restrictions block it).
  3. No configuration or pool sizing code is needed in [redis.ts](file:///D:/fifaworldcup/packages/lib/src/redis.ts).

---

## 4. Clerk Auth Production Integration

In production, Clerk operates securely via middleware layer verification with low overhead.
* **Middleware Scope Optimization:** In [apps/admin/src/middleware.ts](file:///D:/fifaworldcup/apps/admin/src/middleware.ts), Clerk middleware handles request decoration. To prevent performance penalties on static assets, we map the matcher strictly to target routes:
  ```typescript
  export const config = {
    matcher: [
      '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
      '/(api|trpc)(.*)',
    ],
  };
  ```
* **Bypass Secret for CI/CD Pipeline:** Automated verification scripts like [production-verify.test.ts](file:///D:/fifaworldcup/apps/admin/src/tests/production-verify.test.ts) require access to endpoints like `/api/command` without human credentials. We use the custom `x-arenaos-test-secret` header which matches the server-side environment variable `TEST_VERIFICATION_SECRET` to bypass checks during deployment workflows.
* **Custom Wildcard Domain Mapping:** For production subdomain session sharing between `@arenaos/admin` and `@arenaos/fan` (e.g. `admin.arenaos.dev` and `fan.arenaos.dev`), Clerk's configuration requires mapping wildcard cookie domains (e.g., `.arenaos.dev`) inside the Clerk dashboard.

---

## 5. Vercel Monorepo Configuration

Since ArenaOS is structured as a pnpm monorepo, Vercel must build the applications using correct root directories while resolving shared workspace packages: `@arenaos/db`, `@arenaos/ui`, and `@arenaos/lib`.

### Recommended Vercel Project Configurations

#### Admin Application Project Settings
* **Framework Preset:** Next.js
* **Root Directory:** `apps/admin`
* **Build Command:** `pnpm run build`
* **Output Directory:** `.next`
* **Workspace Settings:** Enable **"Include files from outside of the Root Directory in the Build Step"** (essential for local packages to compile).

#### Fan Application Project Settings
* **Framework Preset:** Next.js
* **Root Directory:** `apps/fan`
* **Build Command:** `pnpm run build`
* **Output Directory:** `.next`
* **Workspace Settings:** Enable **"Include files from outside of the Root Directory in the Build Step"**.

### Project `vercel.json` Schema (e.g., `apps/admin/vercel.json`)
To define custom routing behaviors, headers, and security features:
```json
{
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        { "key": "Access-Control-Allow-Credentials", "value": "true" },
        { "key": "Access-Control-Allow-Origin", "value": "https://fan.arenaos.dev" },
        { "key": "Access-Control-Allow-Methods", "value": "GET,DELETE,PATCH,POST,PUT,OPTIONS" },
        { "key": "Access-Control-Allow-Headers", "value": "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization" }
      ]
    }
  ]
}
```

---

## 6. Environment Variables Schema

### Admin Application Environment Variables (`apps/admin/.env`)
| Variable Name | Required In | Type | Target Value / Format | Description |
| :--- | :--- | :--- | :--- | :--- |
| `DATABASE_URL` | Prod/Staging/Local | Secret | `postgresql://[user]:[pwd]@[host]-pooler.neon.tech/neondb` | Transaction pooled write connection (PgBouncer). |
| `DATABASE_READONLY_URL` | Prod/Staging/Local | Secret | `postgresql://[user]:[pwd]@[host]-pooler.neon.tech/neondb` | Read-only connection string (for queries). |
| `UPSTASH_REDIS_REST_URL` | Prod/Staging/Local | Secret | `https://[instance].upstash.io` | Upstash Redis REST URL. |
| `UPSTASH_REDIS_REST_TOKEN` | Prod/Staging/Local | Secret | `[token]` | Upstash Redis authentication token. |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Prod/Staging/Local | Public | `pk_live_...` or `pk_test_...` | Clerk application identifier. |
| `CLERK_SECRET_KEY` | Prod/Staging/Local | Secret | `sk_live_...` or `sk_test_...` | Clerk authentication private key. |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Prod/Staging/Local | Public | `/sign-in` | Clerk sign-in routing path. |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Prod/Staging/Local | Public | `/sign-up` | Clerk sign-up routing path. |
| `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` | Prod/Staging/Local | Public | `pk.eyJ1...` | Access token for Mapbox GL maps. |
| `GEMINI_API_KEY` | Prod/Staging/Local | Secret | `AIzaSy...` | Gemini AI developer API token. |
| `TEST_VERIFICATION_SECRET` | Prod/Staging/Local | Secret | `[random-guid-secret]` | Secret header key to bypass auth in E2E tests. |

### Fan Application Environment Variables (`apps/fan/.env`)
| Variable Name | Required In | Type | Target Value / Format | Description |
| :--- | :--- | :--- | :--- | :--- |
| `DATABASE_URL` | Prod/Staging/Local | Secret | `postgresql://[user]:[pwd]@[host]-pooler.neon.tech/neondb` | Read-only pooled connection to Postgres. |
| `UPSTASH_REDIS_REST_URL` | Prod/Staging/Local | Secret | `https://[instance].upstash.io` | Upstash Redis REST URL (read-only queries). |
| `UPSTASH_REDIS_REST_TOKEN` | Prod/Staging/Local | Secret | `[token]` | Upstash Redis authentication token. |

---

## 7. CI/CD Integration Pipeline Design

The following GitHub Actions configuration checks and validates the codebase before deploying.

### GitHub Actions Workflow File (`.github/workflows/ci.yml`)
```yaml
name: ArenaOS CI Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

jobs:
  validate:
    runs-on: ubuntu-latest
    env:
      # Mock values required to bypass build-time env validation guards
      DATABASE_URL: postgresql://mock:mock@localhost:5432/mock
      DATABASE_READONLY_URL: postgresql://mock:mock@localhost:5432/mock
      UPSTASH_REDIS_REST_URL: https://mock.upstash.io
      UPSTASH_REDIS_REST_TOKEN: mock-token
      NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: pk_test_ZHVtbXkuY2xlcmsuYWNjb3VudHMuZGV2JA
      CLERK_SECRET_KEY: sk_test_mock_secret
      NEXT_PUBLIC_CLERK_SIGN_IN_URL: /sign-in
      NEXT_PUBLIC_CLERK_SIGN_UP_URL: /sign-up
      GEMINI_API_KEY: mock-gemini-key
      TEST_VERIFICATION_SECRET: test-secret-bypass

    steps:
      - name: Checkout Code
        uses: actions/checkout@v4

      - name: Install Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20

      - name: Install pnpm
        uses: pnpm/action-setup@v3
        with:
          version: 8

      - name: Get pnpm cache directory
        id: pnpm-cache
        shell: bash
        run: |
          echo "STORE_PATH=$(pnpm store path)" >> $GITHUB_OUTPUT

      - name: Setup pnpm cache
        uses: actions/cache@v4
        with:
          path: ${{ steps.pnpm-cache.outputs.STORE_PATH }}
          key: ${{ runner.os }}-pnpm-store-${{ hashFiles('**/pnpm-lock.yaml') }}
          restore-keys: |
            ${{ runner.os }}-pnpm-store-

      - name: Install Dependencies
        run: pnpm install --frozen-lockfile

      - name: Run Type Compile Verification
        run: pnpm -r exec tsc --noEmit

      - name: Run Code Linter
        run: pnpm lint

      - name: Compile Next.js Build Artifacts
        run: pnpm build

      - name: Run Unit & Integration Tests
        run: pnpm --filter @arenaos/admin test
```

---

## 8. Post-Deployment Verification Pipeline (Integration Diagnostics)

Once Vercel deploys a preview or production release, the CI pipeline triggers the out-of-band verification script to confirm database connectivity, cache layers, and AI translation:

```bash
# Verify the live deployment url
pnpm --filter @arenaos/admin test:verify
```
* **Variables mapped to the verify runner:**
  * `TARGET_URL`: The live Vercel deployment URL (e.g. `https://arenaos-admin-preview.vercel.app`).
  * `TEST_VERIFICATION_SECRET`: The match code configured in Vercel to bypass Clerk checks on the health test route.
