# Pitfalls Research — Milestone v3.0 (Vercel Deployment & Environment Setup)

This document outlines critical deployment, database, and infrastructure integration pitfalls when deploying Next.js 15 monorepos to Vercel, integrating with Neon Serverless Postgres, Upstash Redis, Clerk Authentication, and establishing automated CI/CD pipelines.

---

## 1. Next.js 15 Monorepos & Vercel Build Configurations

### Pitfall 1.1: Missing Root Directory and Build Command Scoping
* **Problem:** In a monorepo setup, Vercel needs to know which application it is building. If the root directory is left as default, Vercel will attempt to build the entire monorepo from the root, leading to dependency conflicts or build route failures.
* **Mistake:** Deploying without specifying the sub-project build root or leaving the build settings at default settings.
* **Prevention & Action:** 
  * Create separate Vercel projects for `@arenaos/admin` and `@arenaos/fan`.
  * In each project settings, set the **Root Directory** to `apps/admin` and `apps/fan` respectively.
  * Keep the **Build Command** override to `next build` (Vercel automatically detects the workspace framework and runs it in the sub-project context, resolving workspace dependencies like `@arenaos/db` and `@arenaos/lib` from the root node_modules directory).

### Pitfall 1.2: Vercel Serverless Function Build Size Limits
* **Problem:** Vercel enforces a zipped serverless function size limit of 50MB (and 250MB unzipped). Since ArenaOS uses heavy client-side visualization dependencies (e.g., `mapbox-gl`, `framer-motion`, `ogl`), importing these dependencies on the server side will bloat serverless function bundle sizes.
* **Mistake:** Importing client-side visualization libraries into server component pages or API routes, which causes them to be compiled into the serverless function build bundle.
* **Prevention & Action:**
  * Strictly isolate client-side rendering code. Any component referencing Mapbox GL, Framer Motion, or custom Canvas elements must have the `"use client"` directive at the top of the file (e.g., [SideRays.tsx](file:///D:/fifaworldcup/packages/ui/src/SideRays.tsx)).
  * Use Next.js dynamic imports (`next/dynamic`) with `{ ssr: false }` to load heavy visualization maps and dashboard widgets, preventing the compiler from bundling them into the server build output.
  * Ensure that `@arenaos/lib` imports in server components contain only utility logic (such as [gemini.ts](file:///D:/fifaworldcup/packages/lib/src/gemini.ts) and [redis.ts](file:///D:/fifaworldcup/packages/lib/src/redis.ts)) and avoid importing React UI packages.

---

## 2. Serverless Database Connection Exhaustion (Neon Postgres & Drizzle)

### Pitfall 2.1: Serverless Cold Starts and Connection Pool Leakage
* **Problem:** Serverless functions scale horizontally instantly under load. Each serverless function execution container runs in its own sandbox. If a database client pool is initialized globally in a file without strict limits, concurrent requests will quickly exhaust the PostgreSQL connection limit.
* **Mistake:** Setting default pool sizing (`max: 10` or higher) in [packages/db/src/index.ts](file:///D:/fifaworldcup/packages/db/src/index.ts#L11-L24). If 30 serverless functions spin up concurrently, they will request 300 database connections, crashing the Neon Database (which has typical connection caps on free/hobby tiers of 20, and 100-500 on pro).
* **Prevention & Action:**
  * For production serverless environments, limit the connection pool maximum size to exactly `1` or `2` inside [packages/db/src/index.ts](file:///D:/fifaworldcup/packages/db/src/index.ts#L15).
  * Use Neon's **Connection Pooler** endpoint (usually contains `-pooler` in the host, running on port `6543`) for the `DATABASE_URL` instead of connecting to the database directly (port `5432`). Transaction pooling enables PgBouncer to safely manage thousands of stateless serverless clients.
  * Keep connection definitions cached globally in development to avoid leaking connections during hot reloads:
    ```typescript
    // Global caching pattern for hot reload environment
    let writePool: Pool;
    if (process.env.NODE_ENV === 'production') {
      writePool = new Pool({ connectionString: dbUrl, max: 1 });
    } else {
      if (!(global as any).writePool) {
        (global as any).writePool = new Pool({ connectionString: dbUrl });
      }
      writePool = (global as any).writePool;
    }
    ```

### Pitfall 2.2: Edge Runtime Incompatibility with Node `pg` TCP sockets
* **Problem:** API routes configured with `export const runtime = 'edge'` do not have access to standard TCP socket APIs (e.g. Node's `net` or `tls` modules), meaning the Node `pg` pool driver will fail immediately.
* **Mistake:** Running Edge-runtime API routes that query Drizzle using the standard `pg` Pool wrapper.
* **Prevention & Action:**
  * For any Edge-runtime configurations, use the `@neondatabase/serverless` package to query Postgres over HTTP fetch queries or WebSockets rather than direct TCP connection pools:
    ```typescript
    import { neon } from '@neondatabase/serverless';
    import { drizzle } from 'drizzle-orm/neon-http';
    const sql = neon(process.env.DATABASE_URL!);
    export const db = drizzle(sql);
    ```
  * Keep key endpoints that require standard pooling and transaction isolation on the standard Node.js serverless runtime (`export const runtime = 'nodejs'`).

### Pitfall 2.3: Build-Time Database Connections & Migration Table Locking
* **Problem:** Next.js tries to statically optimize routes during the `next build` command. If pages or routes attempt to connect to the database during the build phase (e.g. to pre-fetch dynamic layouts), the build will fail in CI if database variables are missing or mock.
* **Mistake:** Triggering database migrations during application startup or running builds without mock database variables.
* **Prevention & Action:**
  * Mark all routes communicating with PostgreSQL with `export const dynamic = 'force-dynamic'` (as done in [health/route.ts](file:///D:/fifaworldcup/apps/admin/src/app/api/health/route.ts#L6)).
  * Never run database migrations (`drizzle-kit push` or `drizzle-kit migrate`) inside application routes. Run migrations sequentially in the CI/CD pipeline (GitHub Actions) using a separate, direct migration step before triggering Vercel build compilation.
  * In the CI/CD environment, provide a mock database string `DATABASE_URL=postgresql://mock:mock@localhost:5432/mock` during the build step to prevent compiler crashes.

---

## 3. Edge Function Runtime & Timeout Constraints

### Pitfall 3.1: Serverless SSE Stream Cost Exhaustion
* **Problem:** The telemetry endpoint [sse/route.ts](file:///D:/fifaworldcup/apps/admin/src/app/api/telemetry/sse/route.ts#L4-L6) initiates a long-lived SSE connection utilizing `ReadableStream` and `setInterval`. In serverless environments, Vercel billing is based on function run duration. An infinite SSE connection keeps the function instance alive, accumulating massive execution runtime costs and quickly reaching function limits.
* **Mistake:** Running an infinite `setInterval` loop in a Vercel serverless function without closing.
* **Prevention & Action:**
  * Close the stream after a strict maximum duration (e.g. 30 seconds) using a `setTimeout` inside the route, and let the frontend client's SSE library handle automatic reconnects:
    ```typescript
    const timer = setTimeout(() => {
      clearInterval(interval);
      try { controller.close(); } catch (_) {}
    }, 30000); // Terminate after 30s to release serverless resource
    ```
  * For real-time updates at scale, transition from serverless SSE to a managed stateful pub-sub provider (e.g., Pusher, Ably, or Upstash Pub/Sub) to avoid running serverless CPU instances just for idle holding.

### Pitfall 3.2: Gemini SDK Execution Timeout
* **Problem:** Standard Vercel Serverless Functions have a maximum execution wall-clock time limit (10–15 seconds on the Hobby plan; up to 900 seconds on Pro). If a coordinator command processor prompt has high latency (e.g. multiple parallel model lookups or detailed schema translations in [command/route.ts](file:///D:/fifaworldcup/apps/admin/src/app/api/command/route.ts#L7-L15)), the route may timeout.
* **Mistake:** Configuring the AI command API route as an Edge function (`export const runtime = 'edge'`) where CPU time limits are strictly capped at 1.5 seconds.
* **Prevention & Action:**
  * Configure all routes invoking the Gemini API to run on the standard Node.js serverless runtime (`export const runtime = 'nodejs'`).
  * In the API route file, declare the configuration option `export const maxDuration = 30;` to explicitly raise the Vercel execution timeout allowance for processing LLM payloads.

---

## 4. Cross-App CORS and Authentication Policies

### Pitfall 4.1: Cross-Origin Resource Sharing (CORS) Blocks
* **Problem:** The ArenaOS platform is divided into the `@arenaos/admin` app (handling telemetry, command dispatch, and dashboard configurations) and `@arenaos/fan` app. When these applications are deployed to different subdomains on Vercel (e.g., `admin.arenaos.dev` and `fan.arenaos.dev`), cross-origin client fetch requests will be blocked by browsers.
* **Mistake:** Attempting to query `/api/telemetry` or `/api/command` from the Fan application without enabling explicit CORS policies.
* **Prevention & Action:**
  * Configure custom CORS headers inside Next.js config or middleware. Make sure to validate the requesting origin against an array of allowed subdomains rather than using a wildcard (`Access-Control-Allow-Origin: *`) if cookies or credentials (like Clerk authentication tokens) are passed.
  * In the response headers of public API endpoints:
    ```typescript
    const origin = request.headers.get('origin');
    const allowedOrigins = ['https://admin.arenaos.dev', 'https://fan.arenaos.dev'];
    const responseHeaders = {
      'Access-Control-Allow-Origin': allowedOrigins.includes(origin || '') ? origin! : '',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };
    ```

### Pitfall 4.2: Clerk Cross-Subdomain Session Sharing
* **Problem:** By default, Clerk authentication cookies are scoped to the exact domain they are issued on. If a volunteer or administrator signs in on `admin.arenaos.dev`, their session state will not be readable on `fan.arenaos.dev`.
* **Mistake:** Expecting Clerk session verification middleware to succeed across subdomains without custom domain mapping.
* **Prevention & Action:**
  * In the Clerk dashboard production configuration, set the **Cookie Domain** to your wildcard apex domain (e.g., `.arenaos.dev`).
  * Configure Clerk's multi-domain settings in Next.js middleware by passing `isSatellite` and specifying the `satelliteUrl` for the secondary subdomain applications.

---

## 5. CI/CD Pipeline Security & Build-Time Secrets

### Pitfall 5.1: Sensitive Secrets Leaked in Static Client Bundle
* **Problem:** Next.js exposes environment variables to the browser only if they are prefixed with `NEXT_PUBLIC_`.
* **Mistake:** Naming server-only variables with the `NEXT_PUBLIC_` prefix (e.g. `NEXT_PUBLIC_DATABASE_URL` or `NEXT_PUBLIC_GEMINI_API_KEY`). This embeds database credentials and private API keys directly into public JavaScript bundles, visible to anyone via developer tools.
* **Prevention & Action:**
  * Strictly reserve the `NEXT_PUBLIC_` prefix for client-safe tokens (e.g. `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, Mapbox tokens).
  * Read all other secrets (e.g., `CLERK_SECRET_KEY`, `DATABASE_URL`, `UPSTASH_REDIS_REST_TOKEN`, `GEMINI_API_KEY`) on the server side only, using environment variable verification guards in your API routes or library packages (as seen in [redis.ts](file:///D:/fifaworldcup/packages/lib/src/redis.ts#L25-L35)).

### Pitfall 5.2: Secret Leakage in GitHub Actions CI/CD Logs
* **Problem:** Running tests, linters, or diagnostics in CI pipelines can print variables to standard output logs, exposing API keys in GitHub history.
* **Mistake:** Logging complete configuration objects or database connection URIs in diagnostic tasks.
* **Prevention & Action:**
  * Use GitHub Actions **Secrets** storage. Always map secrets to env variables in the workflow YAML configuration, rather than hardcoding them:
    ```yaml
    env:
      DATABASE_URL: ${{ secrets.DATABASE_URL }}
      UPSTASH_REDIS_REST_URL: ${{ secrets.UPSTASH_REDIS_REST_URL }}
      UPSTASH_REDIS_REST_TOKEN: ${{ secrets.UPSTASH_REDIS_REST_TOKEN }}
    ```
  * In the health diagnostic tests (e.g., [production-verify.test.ts](file:///D:/fifaworldcup/apps/admin/src/tests/production-verify.test.ts#L4-L6)), sanitise any printed error logs to exclude URLs containing authentication credentials or user passwords.

---

## Appendix: Milestone v2.0 (Operations & Visuals) Common Mistakes

1. **Recharts SSR Hydration mismatch:** 
   * *Problem:* Recharts calculates element widths dynamically on the client, which causes hydration warning mismatches when Next.js prerenders the empty layout.
   * *Prevention:* Wrap Recharts containers in a `<ResponsiveContainer width="100%" height={...}>` inside a client-side component checking `isMounted` state before rendering.
2. **Mapbox Canvas resize layout-collapse:**
   * *Problem:* Mapbox GL maps initialized inside flex layouts often collapse to `0px` height because the WebGL canvas cannot auto-grow without fixed bounds.
   * *Prevention:* Place the Map component inside a relative wrapper (`relative w-full h-[400px]`) and trigger map.resize() on window size updates.
3. **Clerk Client handshakes locally:**
   * *Problem:* Testing protected routes locally without Clerk API keys causes runtime redirect loops.
   * *Prevention:* Conditionally omit the Clerk wrapper inside `layout.tsx` for placeholder setups.
4. **Framer Motion Layout shift during ticks:**
   * *Problem:* Pushing telemetry snapshots every 3 seconds can trigger component re-renders that reset active motion animations.
   * *Prevention:* Use fixed layout IDs or key props to preserve motion nodes across socket/stream ticks.
