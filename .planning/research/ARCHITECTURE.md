# Architecture Integration & Environment Setup — Milestone v3.0

This document defines the production-ready architecture for ArenaOS, detailing the integration of Vercel serverless functions, Neon PostgreSQL connection pooling, Upstash Redis caching, Clerk authentication, and GitHub Actions CI/CD pipelines.

---

## 1. System Architecture Overview

ArenaOS is deployed as a serverless monorepo on Vercel. Since serverless lambdas are stateless and dynamic, traditional persistent connections are replaced with connectionless REST APIs or highly optimized connection-pooled drivers.

```mermaid
flowchart TD
    subgraph GitHub CI/CD [GitHub Actions CI/CD Pipeline]
        git[Git Push] --> build[Build & Lint Checks]
        build --> migrate[Run DB Migrations\nUsing Direct Connection]
        migrate --> deploy[Deploy to Vercel]
        deploy --> verify[E2E Verification Test\nproduction-verify.test.ts]
    end

    subgraph Vercel [Vercel Serverless Hosting]
        subgraph AdminApp [Admin App: apps/admin]
            clerk[Clerk Middleware\nJWT Auth Gate] --> adminApi[API Route Handler\n/api/command, /api/health]
            adminApi --> sse[SSE Telemetry Stream\n/api/telemetry/sse]
        end

        subgraph FanApp [Fan App: apps/fan]
            fanApi[API Route Handler\n/api/health] --> fanPage[Fan Dashboard]
        end
    end

    subgraph ThirdParty [Managed Cloud Infrastructure]
        neonPooled[(Neon PostgreSQL\nConnection Pooler\npgBouncer - Port 5432)]
        neonDirect[(Neon PostgreSQL\nDirect Node\nMigrations - Port 5432)]
        upstash[(Upstash Redis\nREST HTTP Cache)]
        clerkAuth{Clerk Identity\nProvider}
    end

    %% Database Connections
    adminApi -->|Read-Write Connection| neonPooled
    fanApi -->|Read-Only Connection| neonPooled
    migrate -->|DDL/Schema Update| neonDirect

    %% Redis / SSE Connection
    sse -->|Stateless Telemetry| upstash
    fanPage -->|Read Telemetry| upstash

    %% Auth Flows
    clerk -.->|Session Verify| clerkAuth
    verify -->|Post-Deploy Probe| adminApi
```

---

## 2. Neon Database & Connection Pooling

In a serverless environment, database connection exhaustion is a primary risk due to concurrent Lambda instantiations. ArenaOS addresses this using Neon's connection pooling and configuration tuning.

### Connection Types & String Formats
1. **Pooled Connection String (`DATABASE_URL` / `DATABASE_READONLY_URL`)**:
   * **Target:** Neon's pgBouncer pooler endpoint (typically includes `-pooler` or mapped pooled hostnames).
   * **Mode:** Transaction pooling mode. Suitable for standard API requests and queries.
   * **Usage:** `apps/admin` (read-write) and `apps/fan` (read-only).
2. **Direct Connection String (`MIGRATION_DATABASE_URL`)**:
   * **Target:** Direct Postgres node endpoint (bypassing pgBouncer).
   * **Mode:** Session mode. Required for DDL migrations (e.g. `drizzle-kit push` or running migration scripts) because migrations perform operations like table locks and transaction management that pgBouncer's transaction mode rejects.

### Database Pool Tuning
Drizzle ORM is initialized with the `pg` client inside `@arenaos/db` ([index.ts](file:///packages/db/src/index.ts)):
* **Max Connections (`max: 1`)**: Limits each serverless function container to exactly 1 open connection. This prevents a sudden spike in Vercel function instances from exhausting the Neon backend connection limit.
* **Idle Timeout (`idleTimeoutMillis: 10000`)**: Closes idle database connections after 10 seconds, returning them back to the global Neon pool.
* **SSL Requirement**: Enforced via `ssl: { rejectUnauthorized: false }` when connecting to `neon.tech` hosts to ensure secure transit.

### Role Separation
* **Admin Application (`apps/admin`)**: Uses a read-write database connection credentials string to allow incident dispatch insertion and configuration updates.
* **Fan Application (`apps/fan`)**: Uses read-only database credentials (`DATABASE_READONLY_URL`) to strictly prevent any write-level exploits from public endpoints.

---

## 3. Caching & Telemetry Layer (Upstash Redis)

Vercel Serverless and Edge runtimes have strict protocol limitations (e.g., standard TCP connections are not supported in Vercel Edge functions without specialized tunnels). 

* **Protocol:** ArenaOS uses `@upstash/redis` which connects to Upstash Redis using its **REST API** over HTTPS. This is entirely connectionless, avoids the overhead of TCP handshakes on cold starts, and is fully compatible with Edge runtimes.
* **Stateless SSE Stream:** The Server-Sent Events endpoint `/api/telemetry/sse` reads the active crowd congestion telemetry snapshots from Upstash Redis via REST. This design keeps the API serverless-friendly, doing away with the need for a persistent WebSocket container.
* **Mock Fallback:** If `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are not provided, the code falls back gracefully to `MockRedis` (an in-memory store) to guarantee local environment execution stability.

---

## 4. Authentication & Security (Clerk)

Clerk intercepts incoming requests in `apps/admin` via middleware ([middleware.ts](file:///apps/admin/src/middleware.ts)).

### Environment Strategy
* **Staging/Production:** Enforced using `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`. Requests to non-public endpoints are validated using Clerk JWT parsing.
* **Local Development & E2E CI:** 
  1. **Dummy Key Recognition:** The middleware checks if `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` contains the substring `ZHVtbXkuY2xlcmsuYWNjb3VudHMuZGV2JA` (Clerk dummy placeholder). If detected, it bypasses authorization check to prevent blocking developers when internet connectivity or test credentials are absent.
  2. **Secret Header Bypass:** Integrations and E2E post-deploy verifications can bypass Clerk using a secure header `x-arenaos-test-secret` mapped to `TEST_VERIFICATION_SECRET`.

---

## 5. CI/CD Pipeline Design (GitHub Actions)

The deployment pipeline is built to enforce code quality gates before running database migrations and deploying the code, followed by a live production verification check.

### GitHub Actions Build Order & Steps
1. **Lint and Validation (Gate 1)**:
   * Installs Node.js & `pnpm` workspace packages.
   * Runs `pnpm run lint` to enforce standard coding guidelines.
   * Runs TypeScript validation (`pnpm build` or monorepo compilation verification).
2. **Local Test Execution (Gate 2)**:
   * Executes local unit and integration tests using mocked configurations: `pnpm --filter @arenaos/admin test`.
3. **Database Migration Phase (Gate 3)**:
   * Connects to the Neon database using the **direct connection string** (`MIGRATION_DATABASE_URL`).
   * Runs Drizzle schema migrations to update tables: `pnpm --filter @arenaos/db db:migrate`.
4. **Vercel Deploy Trigger (Gate 4)**:
   * Deploys the Next.js applications (Admin and Fan) to Vercel via Vercel CLI or Git Integration.
   * Vercel performs static production compilation.
5. **Post-Deployment E2E Verification (Gate 5)**:
   * Executes the verification script targeting the newly deployed live URL:
     ```bash
     TARGET_URL="https://arenaos-admin-production.vercel.app" \
     TEST_VERIFICATION_SECRET="your-production-verify-secret" \
     pnpm --filter @arenaos/admin test:verify
     ```

---

## 6. Health Diagnostics Architecture

Ready-to-query diagnostics endpoints verify system functionality and form the baseline for live environment monitoring.

### Diagnostic API `/api/health`
The health route ([route.ts](file:///apps/admin/src/app/api/health/route.ts)) performs live status checks on crucial integration points:
1. **PostgreSQL Check:** Executes a light SQL command `SELECT 1` on the connection pool. If database connection fails, returns `disconnected` or the specific SQL error.
2. **Upstash Redis Check:** Dispatches a `ping()` request to Redis. If the return is not `PONG`, labels the service status as `unexpected response` or returns the connection error.

If any integration point fails, the route responds with `HTTP 500 Internal Server Error`, notifying the CI/CD pipeline or health checker of an integration breakdown.

### Verification Flow
```
[CI Script / Health Monitor]
             │
             ▼
      ( GET /api/health )
             │
      ┌──────┴──────┐
      ▼             ▼
[Neon Query]   [Redis Ping]
  (SELECT 1)     (ping())
      │             │
      └──────┬──────┘
             ▼
┌───────────────────────────┐
│     All OK (HTTP 200)?    │
├─────────────┬─────────────┤
│     YES     │     NO      │
▼             ▼             ▼
[Verify Cmd]  [Return HTTP 500] ──► [Fail Pipeline / Alert]
(/api/command)
```
