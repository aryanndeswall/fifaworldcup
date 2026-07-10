## RESEARCH COMPLETE

This document provides the research findings required to plan and execute **Phase 4: Deployment & Verification** for ArenaOS.

---

### 1. Vercel Monorepo Configuration

To deploy our pnpm monorepo architecture, we must configure two independent projects in Vercel to split our admin and fan applications.

#### Vercel Project Split Settings
*   **Admin App Project (`arenaos-admin`)**:
    *   **Root Directory**: Set to `apps/admin` (configured in Vercel Project Settings -> General -> Root Directory).
    *   **Build Command**: Default Next.js build (`next build`).
    *   **Install Command**: Default. Vercel automatically detects the pnpm workspace root (`pnpm-workspace.yaml`) and runs `pnpm install` at the workspace root, which links local dependencies.
*   **Fan App Project (`arenaos-fan`)**:
    *   **Root Directory**: Set to `apps/fan`.
    *   **Build Command**: Default Next.js build (`next build`).
    *   **Install Command**: Default.

#### Next.js Transpile Scoping
Because both apps depend on local workspace packages in `packages/` (namely `@arenaos/db`, `@arenaos/ui`, and `@arenaos/lib`), Next.js needs to transpile these TypeScript files during the build phase. We must create/update `next.config.ts` or `next.config.js` in both `apps/admin` and `apps/fan` projects:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@arenaos/db', '@arenaos/ui', '@arenaos/lib'],
};

module.exports = nextConfig;
```

#### Custom Ignore Build Step
To prevent Vercel from building `arenaos-fan` when only `apps/admin` code has changed, we should configure a custom ignore script in Vercel. We can create a script `scripts/vercel-ignore.sh` at the workspace root:

```bash
#!/bin/bash
# Vercel Custom Ignore Build Step (Exit 1: Build, Exit 0: Skip)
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
In Vercel Git Settings, set the **Ignore Build Step** command to:
*   For admin: `bash ../../scripts/vercel-ignore.sh admin`
*   For fan: `bash ../../scripts/vercel-ignore.sh fan`

---

### 2. Environment Variable Scoping & Propagation

Environment variables are isolated at the project level to secure admin credentials from the public-facing fan app.

#### Configured Variables per Vercel Project
*   **`arenaos-admin` Project Settings**:
    *   `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: Public Clerk key.
    *   `CLERK_SECRET_KEY`: Server-only secret Clerk key (used in Next.js middleware).
    *   `NEXT_PUBLIC_CLERK_SIGN_IN_URL`: `/sign-in`
    *   `NEXT_PUBLIC_CLERK_SIGN_UP_URL`: `/sign-up`
    *   `GEMINI_API_KEY`: Server-only secret key for `@google/genai` client.
    *   `DATABASE_URL`: Server-only Postgres connection string using the **read-write** user.
    *   `UPSTASH_REDIS_REST_URL`: Telemetry cache REST API endpoint.
    *   `UPSTASH_REDIS_REST_TOKEN`: Telemetry cache authentication token.
    *   `TEST_VERIFICATION_SECRET`: High-entropy random secret key to authenticate automated test queries.

*   **`arenaos-fan` Project Settings**:
    *   `DATABASE_URL`: Server-only Postgres connection string using the **read-only** user.
    *   `UPSTASH_REDIS_REST_URL`: Shared Telemetry cache REST API endpoint.
    *   `UPSTASH_REDIS_REST_TOKEN`: Shared Telemetry cache token.
    *   *(Note: No Clerk or Gemini variables are configured for `arenaos-fan`, keeping the blast radius zero if the fan portal config leaks.)*

#### Local Workspace Propagation
*   For local dev, separate project-specific `.env.local` files should reside in `apps/admin/.env.local` and `apps/fan/.env.local` (added to `.gitignore`).
*   Next.js loads these files based on the working directory where the execution context originates.
*   Client variables are prefixed with `NEXT_PUBLIC_` for browser bundling, while secret variables remain accessible strictly within Server Components and route handlers.

---

### 3. Neon DB Connection Pool Limits & Read-Only Policies

In serverless execution environments, keeping connection pools optimized is crucial to avoid exhausting Neon db connection limits.

#### Optimizing Connection Pool Limits in Serverless
1.  **Use PgBouncer Connection String**: Always configure `DATABASE_URL` in Vercel using Neon's `-pooler` connection string, which leverages transaction mode (default on Neon pooler endpoints).
2.  **Define Pool Constraints**: In [packages/db/src/index.ts](file:///D:/fifaworldcup/packages/db/src/index.ts), configure the `pg.Pool` settings explicitly for serverless. Since a Lambda container processes only one query context at a time, limit pool sizing:
    ```typescript
    const pool = new Pool({
      connectionString: dbUrl,
      max: 1, // Restrict connection concurrency per container
      idleTimeoutMillis: 10000, // Terminate idle connections rapidly
    });
    ```
3.  **Stateless Option (HTTP Client)**: Consider using `neon` from `@neondatabase/serverless` to query the database over HTTPS. Since it does not require a persistent TCP socket handshake, it is naturally immune to connection spikes and pooling constraints.

#### Configuring Neon Read-Only User Role
To protect the core tables from any mutation via the public fan interface, configure a read-only role policy:
1.  Connect to your Neon database console.
2.  Execute the following SQL instructions:
    ```sql
    -- Create the readonly role
    CREATE ROLE arenaos_readonly WITH LOGIN PASSWORD 'your_secure_readonly_password';

    -- Grant access to schemas and tables
    GRANT USAGE ON SCHEMA public TO arenaos_readonly;
    GRANT SELECT ON ALL TABLES IN SCHEMA public TO arenaos_readonly;
    
    -- Auto-grant access to tables created in future migrations
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO arenaos_readonly;

    -- Explicitly prevent write actions
    REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON ALL TABLES IN SCHEMA public FROM arenaos_readonly;
    ```
3.  Set the connection string for this user as `DATABASE_URL` for the `arenaos-fan` deployment.

---

### 4. Diagnostic `/api/health` Check Route

We need a diagnostic `/api/health` route in both applications to check database and Redis connection statuses.

#### Route Implementation: `apps/admin/src/app/api/health/route.ts` & `apps/fan/src/app/api/health/route.ts`
```typescript
import { NextResponse } from 'next/server';
import { db, dbReadonly } from '@arenaos/db';
import { redis } from '@arenaos/lib';
import { sql } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export async function GET() {
  let dbStatus = 'disconnected';
  let redisStatus = 'disconnected';
  let hasError = false;

  // 1. Validate Database Connectivity
  try {
    // For admin app: db, For fan app: dbReadonly
    const client = process.env.DATABASE_READONLY_URL ? dbReadonly : db;
    await client.execute(sql`SELECT 1`);
    dbStatus = 'connected';
  } catch (err: any) {
    dbStatus = `error: ${err.message || err}`;
    hasError = true;
  }

  // 2. Validate Upstash Redis Connectivity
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

#### Middleware Guard Adjustment
Since the admin app protects all routes by default, we must allow access to `/api/health` by modifying the public route matcher in [apps/admin/src/middleware.ts](file:///D:/fifaworldcup/apps/admin/src/middleware.ts):
```typescript
const isPublicRoute = createRouteMatcher([
  '/sign-in(.*)', 
  '/sign-up(.*)', 
  '/api/health(.*)' // Expose health endpoint for external monitoring and UAT
]);
```

---

### 5. Local E2E Verification Targeting Production

Since our admin application will be secured behind Clerk, we need a way for automated local tests to authenticate without standard browser flow.

#### Bypass Header Strategy
We can configure a custom header bypass in [apps/admin/src/middleware.ts](file:///D:/fifaworldcup/apps/admin/src/middleware.ts) that allows requests passing a secure verification secret to execute without a valid Clerk session token:

```typescript
export default clerkMiddleware(async (auth, request) => {
  const testHeader = request.headers.get('x-arenaos-test-secret');
  const testSecret = process.env.TEST_VERIFICATION_SECRET;
  const isBypass = testSecret && testHeader === testSecret;

  if (!isPublicRoute(request) && !isBypass) {
    await auth.protect();
  }
});
```

#### E2E Local Test Script: `apps/admin/src/tests/production-verify.test.ts`
We will implement an automated local test script targeting the active Vercel functions:

```typescript
import assert from 'assert';

const targetUrl = process.env.TARGET_URL || 'http://localhost:3000';
const testSecret = process.env.TEST_VERIFICATION_SECRET || 'test-secret-bypass';

async function verifyDeployment() {
  console.log(`Starting E2E deployment verification on: ${targetUrl}`);

  // Step 1: Query API Health Check
  console.log('Step 1: Checking API health endpoint...');
  const healthRes = await fetch(`${targetUrl}/api/health`);
  assert.strictEqual(healthRes.status, 200, 'Health check should return 200 OK');
  const healthBody = await healthRes.json();
  assert.strictEqual(healthBody.status, 'ok', 'Health status should be ok');
  assert.strictEqual(healthBody.services.db, 'connected', 'Database must connect');
  assert.strictEqual(healthBody.services.redis, 'connected', 'Redis must connect');
  console.log('✓ API health verified successfully.');

  // Step 2: Trigger AI Command Endpoint
  console.log('Step 2: Testing Clerk protected AI Command execution...');
  const commandPayload = {
    command: 'Redirect crowd from Gate 3 to Gate 4 because of congestion.'
  };
  const commandRes = await fetch(`${targetUrl}/api/command`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-arenaos-test-secret': testSecret
    },
    body: JSON.stringify(commandPayload)
  });
  
  assert.strictEqual(commandRes.status, 200, 'AI Command endpoint should return 200 OK');
  const commandBody = await commandRes.json();
  assert.ok(commandBody.success, 'Command processing should return success: true');
  assert.ok(commandBody.redirection, 'Should extract redirection metadata');
  assert.strictEqual(commandBody.redirection.sourceGateId, 'Gate 3', 'Redirection source gate mismatch');
  assert.strictEqual(commandBody.redirection.targetGateId, 'Gate 4', 'Redirection target gate mismatch');
  console.log('✓ Protected AI Command processing verified.');

  // Step 3: Validate Telemetry SSE Flow
  console.log('Step 3: Checking telemetry streaming snapshot...');
  const sseRes = await fetch(`${targetUrl}/api/telemetry/sse`);
  assert.strictEqual(sseRes.status, 200, 'SSE endpoint should return 200 OK');
  
  // Read first stream chunk to verify snapshot payload
  const reader = sseRes.body?.getReader();
  if (!reader) {
    throw new Error('SSE stream body not readable');
  }

  const { value } = await reader.read();
  const text = new TextDecoder().decode(value);
  assert.ok(text.startsWith('data:'), 'SSE stream chunk must start with data prefix');
  
  const rawJson = text.replace(/^data:\s*/, '').trim();
  const snapshot = JSON.parse(rawJson);
  assert.ok(snapshot.timestamp, 'Snapshot must include a timestamp');
  assert.ok(Array.isArray(snapshot.zones), 'Snapshot must list zones');
  assert.ok(Array.isArray(snapshot.gates), 'Snapshot must list gates');
  
  console.log('✓ Telemetry SSE stream data verified.');
  console.log('Deployment verification successfully complete!');
  process.exit(0);
}

verifyDeployment().catch(err => {
  console.error('✗ Deployment verification failed:', err);
  process.exit(1);
});
```

To run this verification locally or via GitHub actions:
```json
"scripts": {
  "test:verify": "tsx src/tests/production-verify.test.ts"
}
```
Run command:
`TARGET_URL=https://arenaos-admin.vercel.app TEST_VERIFICATION_SECRET=your-secret pnpm --filter @arenaos/admin test:verify`
