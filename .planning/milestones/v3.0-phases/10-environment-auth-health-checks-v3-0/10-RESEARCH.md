# Phase 10: Environment, Auth, & Health Checks (v3.0) - Research

## Technical Discovery

### 1. Zod Environment Variable Validation in Next.js 15
To validate environment variables at build-time and run-time, we can construct a unified schemas file in `packages/lib/src/env.ts`. This file will utilize `zod` to parse and validate both secret server variables and public client variables.
To enforce build failures on invalid variables, we can import this validation script inside the Next.js configurations (`next.config.js` of both applications).
Because Node.js executes `next.config.js` as CommonJS, and Next.js's native transpilation for TS packages is only fully ready *after* configuration loading, we can require the TS file directly inside next.config.js using a lightweight runner or simply register/require the transpiled code. However, a cleaner and more standard approach that does not break the standard next build configuration is to:
1. Define the validation library in `packages/lib/src/env.ts`.
2. Import `packages/lib/src/env.ts` in critical application entrypoints (such as `apps/admin/src/middleware.ts` and `apps/fan/src/app/layout.tsx`). Since `next build` transpiles and evaluates these entrypoints to run static optimization/checks, this will immediately throw a compilation or runtime error, terminating the build pipeline with the Zod validation dump.
3. If `ENVIRONMENT === 'production'` or `NODE_ENV === 'production'`, we fail with an error. Otherwise, we warn.

### 2. Clerk Subdomain Wildcard Session Sharing
Clerk sharing across subdomains requires:
- Configuring Clerk middleware with options:
  ```typescript
  export default clerkMiddleware((auth, req) => {
    // ...
  }, {
    domain: '.arenaos.dev',
    isSatellite: true,
  });
  ```
- Specifying the environment variables:
  - `NEXT_PUBLIC_CLERK_DOMAIN=.arenaos.dev`
  - `NEXT_PUBLIC_CLERK_SIGN_IN_URL=https://admin.arenaos.dev/sign-in` (or sign-in page url)
  - `NEXT_PUBLIC_CLERK_SIGN_UP_URL=https://admin.arenaos.dev/sign-up`

### 3. Upstash Redis connectionless HTTP REST & SSE timeout
Serverless platforms have strict limits on connection times. The Server-Sent Events (SSE) telemetry endpoints in `apps/admin/src/app/api/telemetry/sse/route.ts` and `apps/fan/src/app/api/telemetry/sse/route.ts` must query Upstash Redis via connectionless HTTP REST calls (`@upstash/redis`), which is already implemented in `packages/lib/src/redis.ts`.
To avoid serverless execution timeout limits (Vercel has a 10s-30s limit), the route handler must count ticks or track elapsed time, and close the stream writer cleanly after 30 seconds (10 ticks * 3 seconds interval = 30 seconds).

### 4. Dynamic Health Check Cache Bypass
To prevent Next.js from caching dynamic connection checks on `/api/health`, the endpoints must:
- Export configuration parameters: `export const dynamic = 'force-dynamic';`
- Append explicit Cache-Control headers to the response:
  ```typescript
  return NextResponse.json(payload, {
    status: 200,
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    }
  });
  ```

---

## Validation Architecture

To verify environment variable validation and health endpoints, we will implement unit tests targeting:
- `packages/lib/src/env.ts` to verify Zod parsing, validation failure under production environment parameters, and fallback behavior.
- `/api/health` endpoints (verifying that they retrieve live database status and cache ping, returning HTTP 200 and setting proper cache-control headers).
- Telemetry SSE endpoints (verifying that the stream terminates after 30 seconds / 10 ticks).

The test suite will run using the standard `tsx` command against unit tests under `apps/admin/src/tests` and `apps/fan/src/tests`.

---

*Phase: 10-environment-auth-health-checks-v3-0*
*Research completed: 2026-07-18*
