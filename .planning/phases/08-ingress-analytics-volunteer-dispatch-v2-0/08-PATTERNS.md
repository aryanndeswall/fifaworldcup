# Phase 8: Ingress Analytics & Volunteer Dispatch (v2.0) - Patterns Map

This patterns map identifies files to be created or modified for Phase 8, defines their closest structural analogs in the codebase, and extracts concrete code snippets to establish the design implementation standard.

---

## 1. Files to be Created or Modified

Based on the [08-CONTEXT.md](file:///D:/fifaworldcup/.planning/phases/08-ingress-analytics-volunteer-dispatch-v2-0/08-CONTEXT.md), [08-RESEARCH.md](file:///D:/fifaworldcup/.planning/phases/08-ingress-analytics-volunteer-dispatch-v2-0/08-RESEARCH.md), and [08-UI-SPEC.md](file:///D:/fifaworldcup/.planning/phases/08-ingress-analytics-volunteer-dispatch-v2-0/08-UI-SPEC.md), the following files are mapped for development:

| Target File | Status | Description |
| :--- | :--- | :--- |
| [apps/admin/src/components/charts/ThroughputAreaChart.tsx](file:///D:/fifaworldcup/apps/admin/src/components/charts/ThroughputAreaChart.tsx) | **CREATE** | Custom SVG React component for Gate Ingress Throughput (last 10 ticks). |
| [apps/admin/src/components/charts/CapacityBarChart.tsx](file:///D:/fifaworldcup/apps/admin/src/components/charts/CapacityBarChart.tsx) | **CREATE** | Collapsible capacity horizontal bar chart HUD with custom SVG filters. |
| [apps/admin/src/app/api/incidents/resolve/route.ts](file:///D:/fifaworldcup/apps/admin/src/app/api/incidents/resolve/route.ts) | **CREATE** | API route handler to update incident database status to 'resolved'. |
| [apps/admin/src/tests/ingress-dispatch.test.ts](file:///D:/fifaworldcup/apps/admin/src/tests/ingress-dispatch.test.ts) | **CREATE** | Integration validation script verifying database queries and SSE-to-API resolution loop. |
| [apps/admin/src/app/(dashboard)/overview/page.tsx](file:///D:/fifaworldcup/apps/admin/src/app/(dashboard)/overview/page.tsx) | **MODIFY** | Nest `ThroughputAreaChart` inside Gate Diagnostics overlay; mount `CapacityBarChart` HUD. |
| [apps/admin/src/app/(volunteer)/volunteer/page.tsx](file:///D:/fifaworldcup/apps/admin/src/app/(volunteer)/volunteer/page.tsx) | **MODIFY** | Support dynamic checklists matching roles, shift connection states, and API call on complete. |
| [apps/admin/src/lib/simulation.ts](file:///D:/fifaworldcup/apps/admin/src/lib/simulation.ts) | **MODIFY** | Update `getSnapshot()` to query Postgres active incidents table using Drizzle ORM. |
| [apps/admin/src/hooks/useTelemetry.ts](file:///D:/fifaworldcup/apps/admin/src/hooks/useTelemetry.ts) | **MODIFY** | Feed incoming active incident arrays from SSE stream into the Zustand `useIncidentStore`. |
| [apps/admin/src/tests/run-all.ts](file:///D:/fifaworldcup/apps/admin/src/tests/run-all.ts) | **MODIFY** | Register the new integration script path into the test harness runner. |

---

## 2. Established Codebase Analogs

### A. Custom SVG Charts
* **Analog Location**: [PulsingMarker.tsx](file:///D:/fifaworldcup/apps/admin/src/components/InteractiveMap/PulsingMarker.tsx) & [overview/page.tsx:L316-L350](file:///D:/fifaworldcup/apps/admin/src/app/(dashboard)/overview/page.tsx#L316-L350) (Zone Status HUD).
* **Rationale**: Zone Status HUD utilizes cyberpunk styling, container spacing, and dynamic progress bar widths based on severity levels. `PulsingMarker` showcases dynamic class theme mapping based on congestion status:

```typescript
// From apps/admin/src/components/InteractiveMap/PulsingMarker.tsx
const COLOR_THEMES: Record<string, { ring: string; dot: string; glow: string }> = {
  normal: {
    ring: 'bg-[#00f3ff] text-[#00f3ff]',
    dot: 'bg-[#00f3ff]',
    glow: 'shadow-[0_0_12px_rgba(0,243,255,0.6)]',
  },
  elevated: {
    ring: 'bg-[#f59e0b] text-[#f59e0b]',
    dot: 'bg-[#f59e0b]',
    glow: 'shadow-[0_0_12px_rgba(245,158,11,0.6)]',
  },
  congested: {
    ring: 'bg-[#ff00ff] text-[#ff00ff]',
    dot: 'bg-[#ff00ff]',
    glow: 'shadow-[0_0_12px_rgba(255,0,255,0.6)]',
  },
  critical: {
    ring: 'bg-[#f43f5e] text-[#f43f5e]',
    dot: 'bg-[#f43f5e]',
    glow: 'shadow-[0_0_12px_rgba(244,63,94,0.6)]',
  },
};
```

* **Proposed SVG Implementation Pattern**:
  Using pure SVG structures inside components to guarantee React 19 / Next.js 15 layout hydration compatibility:
```tsx
// Pattern for horizontal capacity bars with SVGs
export function CapacityBarChart({ zones }) {
  return (
    <svg width={220} height={112} className="overflow-visible font-mono text-[9px]">
      <defs>
        <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {zones.map((zone, idx) => (
        <rect
          key={zone.id}
          x={44}
          y={8 + idx * 28}
          width={(zone.percentFull / 100) * 140}
          height={12}
          fill={COLOR_THEMES[zone.congestionLevel]?.dot || '#00f3ff'}
          filter="url(#neonGlow)"
          className="transition-all duration-700 ease-out"
        />
      ))}
    </svg>
  );
}
```

---

### B. Next.js API Route Handlers
* **Analog Location**: [route.ts (API Command)](file:///D:/fifaworldcup/apps/admin/src/app/api/command/route.ts)
* **Rationale**: Features request body reading, database updates via Drizzle ORM, response serialization via Next.js `NextResponse`, and error status code handling:

```typescript
// From apps/admin/src/app/api/command/route.ts
import { db, incidents, gates, zones } from '@arenaos/db';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { command } = await request.json();
    if (!command) {
      return NextResponse.json({ success: false, error: 'Command prompt is required' }, { status: 400 });
    }

    // ... (logic and database operations)

    return NextResponse.json({
      success: true,
      ...action
    });
  } catch (error: any) {
    console.error('API /api/command failure:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Internal Server Error'
    }, { status: 500 });
  }
}
```

* **Proposed `/api/incidents/resolve` Pattern**:
```typescript
// Target for apps/admin/src/app/api/incidents/resolve/route.ts
import { db, incidents } from '@arenaos/db';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { incidentId } = await request.json();
    if (!incidentId) {
      return NextResponse.json({ success: false, error: 'Incident ID is required' }, { status: 400 });
    }

    await db.update(incidents)
      .set({ status: 'resolved' })
      .where(eq(incidents.id, incidentId));

    return NextResponse.json({ success: true, status: 'resolved' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
```

---

### C. Zustand Stores and Hooks
* **Analog Locations**: [useIncidentStore.ts](file:///D:/fifaworldcup/apps/admin/src/stores/useIncidentStore.ts) and [useTelemetry.ts](file:///D:/fifaworldcup/apps/admin/src/hooks/useTelemetry.ts)
* **Rationale**: Shows how client-side state is defined, modified, and integrated with live network streams (SSE).

```typescript
// From apps/admin/src/stores/useIncidentStore.ts
import { create } from 'zustand';

export interface Incident {
  id: string;
  zoneId: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'reported' | 'dispatching' | 'active' | 'resolved';
  location: { latitude: number; longitude: number };
  reportedAt: string;
}

interface IncidentStore {
  incidents: Incident[];
  setIncidents: (incidents: Incident[]) => void;
}

export const useIncidentStore = create<IncidentStore>((set) => ({
  incidents: [],
  setIncidents: (incidents) => set({ incidents }),
}));
```

In the telemetry hook, state is written directly:
```typescript
// From apps/admin/src/hooks/useTelemetry.ts
import { useIncidentStore } from '@/stores/useIncidentStore';

// Inside EventSource.onmessage callback:
const data: TelemetrySnapshot = JSON.parse(event.data);
// Synchronize streamed incidents with the Zustand store:
if (data.incidents) {
  useIncidentStore.getState().setIncidents(data.incidents);
}
```

---

### D. Server-Sent Events (SSE) Stream Integration
* **Analog Location**: [route.ts (SSE Telemetry)](file:///D:/fifaworldcup/apps/admin/src/app/api/telemetry/sse/route.ts)
* **Rationale**: Illustrates standard SSE streaming configuration, chunked text encoding, interval-ticking, and client abort event handling:

```typescript
// From apps/admin/src/app/api/telemetry/sse/route.ts
export async function GET(request: Request) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      // Send initial data snapshot
      const snapshot = await getSnapshot();
      controller.enqueue(encoder.encode(`data: ${JSON.stringify(snapshot)}\n\n`));

      const interval = setInterval(async () => {
        try {
          const snapshot = await getSnapshot();
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(snapshot)}\n\n`));
        } catch (err) {
          clearInterval(interval);
          controller.close();
        }
      }, 3000);

      request.signal.addEventListener('abort', () => {
        clearInterval(interval);
        try { controller.close(); } catch (_) {}
      });
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
```

---

## 3. Integration Testing & Verification
* **Analog Location**: [command.test.ts](file:///D:/fifaworldcup/apps/admin/src/tests/command.test.ts)
* **Rationale**: Demonstrates scripting tests using local Drizzle DB connections and direct route execution verification.

```typescript
// From apps/admin/src/tests/command.test.ts
import assert from 'assert';
import { db, incidents } from '@arenaos/db';
import { POST } from '../app/api/command/route';

// Testing sequence matches standard script:
const mockRequest = new Request('http://localhost/api/command', {
  method: 'POST',
  body: JSON.stringify({ command: 'Test' }),
});
const response = await POST(mockRequest);
assert.strictEqual(response.status, 200);
```

We will build `ingress-dispatch.test.ts` exactly conforming to this structural format, registering it inside `run-all.ts`.
