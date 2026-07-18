# Phase 10: Environment, Auth, & Health Checks (v3.0) - Patterns

## Proposed File Changes

### 1. Centralized Env Validation (`packages/lib/src/env.ts`)
* **Role**: Config Validation
* **Data Flow**: Read from `process.env`, validate with Zod schema, export parsed object.
* **Closest Analog**: `packages/lib/src/redis.ts` (for loading process.env variables with fallback warnings).

### 2. Next Config Integrations (`apps/admin/next.config.js` and `apps/fan/next.config.js`)
* **Role**: Build configuration
* **Data Flow**: Import env validation module at build runtime to verify variable presence.
* **Closest Analog**: Current `next.config.js` configurations.

### 3. Middleware Subdomain Auth (`apps/admin/src/middleware.ts`)
* **Role**: Route Authentication Middleware
* **Data Flow**: Read incoming request subdomains and forward Clerk auth tokens to the root domain.
* **Closest Analog**: Current `apps/admin/src/middleware.ts` structure.

### 4. SSE Telemetry Lifespans (`apps/admin/src/app/api/telemetry/sse/route.ts` and `apps/fan/src/app/api/telemetry/sse/route.ts`)
* **Role**: Telemetry SSE stream push
* **Data Flow**: Terminate serverless stream pushing after 30 seconds (10 ticks * 3 seconds).
* **Closest Analog**: Current `apps/admin/src/app/api/telemetry/sse/route.ts`.

### 5. Health API Cache-Control (`apps/admin/src/app/api/health/route.ts` and `apps/fan/src/app/api/health/route.ts`)
* **Role**: System Diagnostics Endpoint
* **Data Flow**: Set dynamic route constraints and cache-control headers to bypass CDN caching.
* **Closest Analog**: Current `apps/admin/src/app/api/health/route.ts`.

---

## Code Excerpts & Patterns

### Next.js dynamic routing & dynamic headers
To prevent caching in dynamic API routes:
```typescript
export const dynamic = 'force-dynamic';

export async function GET() {
  // logic...
  return NextResponse.json(payload, {
    status: 200,
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    }
  });
}
```

### Clerk Subdomain satellite middleware
```typescript
import { clerkMiddleware } from '@clerk/nextjs/server';

export default clerkMiddleware(async (auth, request) => {
  // existing checks...
}, {
  domain: '.arenaos.dev',
  isSatellite: true,
});
```

### SSE Timeout in ReadableStream
```typescript
let ticks = 0;
const maxTicks = 10; // 30s at 3s interval

const interval = setInterval(async () => {
  ticks++;
  if (ticks >= maxTicks) {
    clearInterval(interval);
    controller.close();
    return;
  }
  // send tick...
}, 3000);
```
