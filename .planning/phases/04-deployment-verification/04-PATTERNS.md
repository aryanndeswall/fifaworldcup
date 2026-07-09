# Phase 4: Deployment & Verification - Patterns

This document maps out the specific files that need to be created or modified to complete **Phase 4: Deployment & Verification**, along with their roles, data flows, codebase analogs, and code excerpts.

---

## 1. Files to Create

### A. Next.js Configuration Files
*   **File Path:** `apps/admin/next.config.js` (or `next.config.ts`)
    *   **Role:** Configuration setup for compilation and bundling settings of the `@arenaos/admin` monorepo application on Vercel.
    *   **Data Flow:** Build time compilation pipeline -> Next.js dev server/build process -> transpiles imported packages.
    *   **Closest Analog:** Root [tailwind.config.js](file:///D:/fifaworldcup/tailwind.config.js) or [tsconfig.json](file:///D:/fifaworldcup/tsconfig.json) (which direct paths and build boundaries).
    *   **Code Excerpt:**
        ```javascript
        /** @type {import('next').NextConfig} */
        const nextConfig = {
          transpilePackages: ['@arenaos/db', '@arenaos/ui', '@arenaos/lib'],
        };

        module.exports = nextConfig;
        ```
*   **File Path:** `apps/fan/next.config.js` (or `next.config.ts`)
    *   **Role:** Configuration setup for compilation and bundling settings of the `@arenaos/fan` monorepo application on Vercel.
    *   **Data Flow:** Build time compilation pipeline -> transpiles shared local packages.
    *   **Closest Analog:** `apps/admin/next.config.js` (identical template due to matching monorepo dependencies).
    *   **Code Excerpt:** Same as admin Next.js config.

### B. Vercel Build Ignore Script
*   **File Path:** `scripts/vercel-ignore.sh`
    *   **Role:** Conditional build gatekeeper script executed by Vercel's Git deployment integration.
    *   **Data Flow:** Git commit/push event -> Vercel checks project root build criteria -> Executes shell script comparing Git SHA changes -> Exits 1 (build) or 0 (cancel).
    *   **Closest Analog:** None (first shell/CI configuration script in this codebase).
    *   **Code Excerpt:**
        ```bash
        #!/bin/bash
        PROJECT=$1

        if [ -z "$VERCEL_GIT_PREVIOUS_SHA" ]; then
          echo "Initial build. Proceeding."
          exit 1
        fi

        # Check for changes in common files
        git diff --quiet $VERCEL_GIT_PREVIOUS_SHA HEAD -- packages/ package.json pnpm-lock.yaml pnpm-workspace.yaml
        COMMON_CHANGED=$?

        # Check for changes in the specific app
        git diff --quiet $VERCEL_GIT_PREVIOUS_SHA HEAD -- apps/$PROJECT/
        PROJECT_CHANGED=$?

        if [ $COMMON_CHANGED -eq 1 ] || [ $PROJECT_CHANGED -eq 1 ]; then
          echo "Changes detected in packages/ or apps/$PROJECT. Proceeding with build."
          exit 1
        else
          echo "No relevant changes. Skipping build."
          exit 0
        fi
        ```

### C. Health Check Endpoints
*   **File Path:** `apps/admin/src/app/api/health/route.ts`
    *   **Role:** Publicly accessible monitoring endpoint to check database and cache connectivity.
    *   **Data Flow:** Diagnostic check request -> GET Route Handler -> Executes test queries against database and Upstash Redis -> Returns JSON health payload.
    *   **Closest Analog:** [apps/admin/src/app/api/command/route.ts](file:///D:/fifaworldcup/apps/admin/src/app/api/command/route.ts)
    *   **Code Excerpt:**
        ```typescript
        import { NextResponse } from 'next/server';
        import { db } from '@arenaos/db';
        import { redis } from '@arenaos/lib';
        import { sql } from 'drizzle-orm';

        export const dynamic = 'force-dynamic';

        export async function GET() {
          let dbStatus = 'disconnected';
          let redisStatus = 'disconnected';
          let hasError = false;

          try {
            await db.execute(sql`SELECT 1`);
            dbStatus = 'connected';
          } catch (err: any) {
            dbStatus = `error: ${err.message || err}`;
            hasError = true;
          }

          try {
            const pingResponse = await redis.ping();
            if (pingResponse === 'PONG' || pingResponse) {
              redisStatus = 'connected';
            } else {
              redisStatus = 'unexpected response';
              hasError = true;
            }
          } catch (err: any) {
            redisStatus = `error: ${err.message || err}`;
            hasError = true;
          }

          const payload = {
            status: hasError ? 'error' : 'ok',
            services: {
              db: dbStatus,
              redis: redisStatus,
            },
          };

          return NextResponse.json(payload, { status: hasError ? 500 : 200 });
        }
        ```
*   **File Path:** `apps/fan/src/app/api/health/route.ts`
    *   **Role:** Diagnostic endpoint for the public-facing application using the read-only database client.
    *   **Data Flow:** Same as admin check, verifying read-only credentials connection.
    *   **Closest Analog:** `apps/admin/src/app/api/health/route.ts`
    *   **Code Excerpt:** Same as admin health check, but imports and uses `dbReadonly` instead of `db`.

### D. Automated E2E Production Verification
*   **File Path:** `apps/admin/src/tests/production-verify.test.ts`
    *   **Role:** Verification test script to be run locally or in CI environments to validate the sanity of a live deployment.
    *   **Data Flow:** Run locally -> Outbound HTTPS requests to target URL -> Sends command prompts -> Asserts response payloads (Health check, AI command bypass, Telemetry stream).
    *   **Closest Analog:** [apps/admin/src/tests/command.test.ts](file:///D:/fifaworldcup/apps/admin/src/tests/command.test.ts)
    *   **Code Excerpt:**
        ```typescript
        import assert from 'assert';

        const targetUrl = process.env.TARGET_URL || 'http://localhost:3000';
        const testSecret = process.env.TEST_VERIFICATION_SECRET || 'test-secret-bypass';

        async function verifyDeployment() {
          console.log(`Starting E2E deployment verification on: ${targetUrl}`);

          // Health Check Verification
          const healthRes = await fetch(`${targetUrl}/api/health`);
          assert.strictEqual(healthRes.status, 200, 'Health check should return 200 OK');
          const healthBody = await healthRes.json();
          assert.strictEqual(healthBody.status, 'ok', 'Health status should be ok');
          assert.strictEqual(healthBody.services.db, 'connected', 'Database must connect');
          assert.strictEqual(healthBody.services.redis, 'connected', 'Redis must connect');

          // Command Endpoint Verification (Bypass mode)
          const commandPayload = { command: 'Redirect crowd from Gate 3 to Gate 4.' };
          const commandRes = await fetch(`${targetUrl}/api/command`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-arenaos-test-secret': testSecret
            },
            body: JSON.stringify(commandPayload)
          });
          assert.strictEqual(commandRes.status, 200);
          const commandBody = await commandRes.json();
          assert.ok(commandBody.success);

          console.log('✓ Deployment verification successfully complete!');
          process.exit(0);
        }

        verifyDeployment().catch(err => {
          console.error('✗ Deployment verification failed:', err);
          process.exit(1);
        });
        ```

---

## 2. Files to Modify

### A. Database Client Connection Pool Setup
*   **File Path:** [packages/db/src/index.ts](file:///D:/fifaworldcup/packages/db/src/index.ts)
    *   **Role:** Database connection establishment utility.
    *   **Modification Description:** Configure pool constraint options (`max: 1` and `idleTimeoutMillis: 10000`) for serverless function concurrency mitigation.
    *   **Code Excerpt:**
        ```diff
        const writePool = new Pool({
          connectionString: dbUrl,
          ssl: dbUrl.includes('neon.tech') ? { rejectUnauthorized: false } : false,
+         max: 1,
+         idleTimeoutMillis: 10000,
        });

        const readPool = new Pool({
          connectionString: readonlyDbUrl,
          ssl: readonlyDbUrl.includes('neon.tech') ? { rejectUnauthorized: false } : false,
+         max: 1,
+         idleTimeoutMillis: 10000,
        });
        ```

### B. Clerk Authentication Middleware
*   **File Path:** [apps/admin/src/middleware.ts](file:///D:/fifaworldcup/apps/admin/src/middleware.ts)
    *   **Role:** Gatekeeping middleware intercepting application endpoints.
    *   **Modification Description:** Expose `/api/health` route matchers publicly and parse `x-arenaos-test-secret` headers to allow automated test run bypasses.
    *   **Code Excerpt:**
        ```diff
-const isPublicRoute = createRouteMatcher(['/sign-in(.*)', '/sign-up(.*)']);
+const isPublicRoute = createRouteMatcher(['/sign-in(.*)', '/sign-up(.*)', '/api/health(.*)']);

 export default clerkMiddleware(async (auth, request) => {
+  const testHeader = request.headers.get('x-arenaos-test-secret');
+  const testSecret = process.env.TEST_VERIFICATION_SECRET;
+  const isBypass = testSecret && testHeader === testSecret;
+
-  if (!isPublicRoute(request)) {
+  if (!isPublicRoute(request) && !isBypass) {
     await auth.protect();
   }
 });
        ```

### C. Admin Package Manifest Scripts
*   **File Path:** [apps/admin/package.json](file:///D:/fifaworldcup/apps/admin/package.json)
    *   **Role:** App project structure definition and npm run script mapping.
    *   **Modification Description:** Add automated test script hook `test:verify` that uses `tsx` runner on the verification code.
    *   **Code Excerpt:**
        ```diff
     "scripts": {
       "dev": "next dev",
       "build": "next build",
       "start": "next start",
-      "lint": "next lint"
+      "lint": "next lint",
+      "test:verify": "tsx src/tests/production-verify.test.ts"
     },
        ```
