# Phase 8: Ingress Analytics & Volunteer Dispatch (v2.0) - Research

**Researched:** 2026-07-15
**Domain:** React 19 Client-Side Custom SVGs / SSE Stream Synchronization / Next.js 15 route handlers
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01 (Charts Library)**: Implement custom SVG React charts. This ensures lightweight, high-performance, and 100% compatible rendering under React 19 / Next.js 15 Release Candidate, avoiding external package/SSR type warnings.
- **D-02 (Charts Placement)**: Floating HUD Map overlays:
  - Render the Live Turnstile Throughput Rate Area Chart nested inside the floating "Gate Diagnostics" overlay card (which is triggered when clicking a gate marker on the map).
  - Render the Stadium Capacity Distribution Bar Chart inside a new collapsible floating panel overlay ("Capacity Distribution HUD") positioned on the map canvas.
- **D-03 (SSE Synchronization)**: Consolidated SSE Stream. Extend the existing `/api/telemetry/sse` route to query the database `incidents` table and stream active incidents inside the telemetry snapshot. This keeps state updates unified and prevents duplicate browser TCP connections.
- **D-04 (Task Schema & Mapping)**: Dynamic Incident Mapping. Map database `incidents` to volunteer tasks dynamically in memory/Zustand based on category, keeping the database schema lean:
  - `medical` incidents generate medical checklist tasks.
  - `crowd` / `security` incidents generate crowd management checklists.
  - `infrastructure` incidents generate hardware checklists.
- **D-05 (Volunteer Role Testing)**: Include a dropdown selector on the volunteer screen (`/volunteer`) to select/toggle active roles (Medical, Security, Ops) so developers can easily test and preview different dynamic checklists inline.
- **D-06 (Action Callbacks)**: Implement a REST endpoint (e.g., `POST /api/incidents/resolve`) to allow the volunteer client to mark database incidents as resolved, propagating the resolution state back to the command center via the SSE loop.

### the agent's Discretion
- Exact SVG layout parameters (margins, gridlines, colors, tooltips) for custom charts.
- Detailed list of checklist tasks mapping to each incident category.
- Pacing of SSE reconnection timeouts on client connection aborts.

### Deferred Ideas (OUT OF SCOPE)
- **External WebSockets / Socket.io channel** — SSE is the locked synchronization standard.
- **3D WebGL meshes for stadium visualization** — Defer to Milestone v3.0.
</user_constraints>

<architectural_responsibility_map>
## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| **SVG Area Chart Rendering** | Browser/Client | — | Renders real-time gate flow rates dynamically inside the Gate Diagnostics card. |
| **SVG Bar Chart Rendering** | Browser/Client | — | Visualizes zone occupancy distribution in a collapsible overlay panel. |
| **Consolidated SSE Broadcast** | API/Backend | Database/Postgres | Periodically ticks simulation and reads database `incidents` to stream unified state. |
| **Telemetry & Incident Capture** | Browser/Client | Zustand Store | Connects to `/api/telemetry/sse` and syncs database changes with the client store. |
| **Incident Resolution Callback** | API/Backend | Database/Postgres | Exposes `POST /api/incidents/resolve` to update incident states to `resolved`. |
| **Dynamic Checklist Processing** | Browser/Client | Zustand Store | Maps categories (`medical`, `crowd`, etc.) to specific workflows on `/volunteer`. |
</architectural_responsibility_map>

<research_summary>
## Summary

This research establishes the technical foundation for integrating custom SVG charts, configuring a single consolidated SSE stream, implementing a volunteer dispatch coordinator client, and writing the endpoint callback to resolve active incidents.

By utilizing pure SVG elements (`<svg>`, `<path>`, `<rect>`, `<defs>`) styled with Tailwind classes, the chart components bypass all React 19 hydration conflicts and require zero npm dependencies. Historical throughput rates are accumulated directly in client-side state for the active gate selection. The consolidated SSE endpoint queries Postgres via Drizzle ORM to append active database incidents to the telemetry snapshot. The client-side hook (`useTelemetry`) intercepts this stream and synchronizes the global incident store, generating reactive check-lists on the volunteer client page `/volunteer` matching selected roles.

**Primary recommendation:** Extend the current digital-twin `getSnapshot()` call to query the database `incidents` table using Drizzle ORM. Modify `useTelemetry` to synchronize the Zustand `useIncidentStore` on every stream tick, enabling dynamic, real-time visual charts and volunteer dispatches in response to system changes.
</research_summary>

<standard_stack>
## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React 19 | RC | User interface rendering | Leverages lightweight custom SVG rendering and client-side hooks. |
| Next.js | ^15.0.0-rc | Server routing & api endpoint | Exposes App Router REST routes and streams Event Sources. |
| Drizzle ORM | ^0.30.0 | Database abstraction query | Interacts with PostgreSQL `incidents` schema. |
| Zustand | ^4.5.2 | Client state management | Maintains live local incidents list on operations dashboard. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Lucide React | ^0.368.0 | Vector UI Icons | Standardizing status and role iconography. |
| Framer Motion | ^11.0.0 | Cyberpunk panel animations | Smoothly toggling the Collapsible HUD panels and task alert slides. |
</standard_stack>

<architecture_patterns>
## Architecture Patterns

### System Architecture Diagram

```mermaid
graph TD
    %% Telemetry Stream & Sync
    A[PostgreSQL db.incidents] -->|Query active incidents| B["getSnapshot() (simulation.ts)"]
    Redis[(Upstash Redis)] <-->|Read/Write digital-twin telemetry| B
    B -->|Return snap + active incidents| C["/api/telemetry/sse Route"]
    C -->|SSE Stream event| D[useTelemetry Hook]

    %% Client State & UI Integration
    D -->|Updates state.incidents| E[useIncidentStore]
    D -->|Reads snapshot.incidents| F[Volunteer Screen /volunteer]
    
    %% Chart Rendering Pipeline
    E -->|Selected Gate Telemetry History| G[Gate Diagnostics Panel]
    G -->|Render dynamic ticks| H[ThroughputAreaChart SVG]
    
    I[Collapsible Overlay HUD] -->|Render zone pct capacity| J[CapacityDistributionBarChart SVG]

    %% Volunteer Dispatch Loop
    F -->|Filters active incident by role| K[Volunteer Task Card]
    K -->|Displays dynamic checklist items| L[Brutalist Task Checklist]
    L -->|All checked + Complete Task| M[POST /api/incidents/resolve]
    M -->|Updates status to resolved| A
```

### Recommended Project Structure
```
apps/admin/src/
├── app/
│   ├── (volunteer)/
│   │   └── volunteer/
│   │       └── page.tsx        # Volunteer client screen with role selector
│   └── api/
│       └── incidents/
│           └── resolve/
│               └── route.ts    # REST endpoint to resolve active database incidents
├── components/
│   ├── charts/
│   │   ├── ThroughputAreaChart.tsx # Custom SVG line/area chart for Gate Diagnostics
│   │   └── CapacityBarChart.tsx     # Custom SVG horizontal bar chart for Zone HUD
│   └── InteractiveMap/
│       └── ...
├── hooks/
│   └── useTelemetry.ts         # Modified hook syncing state to useIncidentStore
└── lib/
    └── simulation.ts           # Modified getSnapshot including db incidents
```
</architecture_patterns>

## 1. Custom SVG React Area/Bar Charts (CHARTS-01, CHARTS-02)

To ensure zero dependencies and avoid SSR layout shifts in Next.js 15, we design custom pure SVG charts. These components map data values to viewport coordinates programmatically.

### A. Live Gate Throughput Area Chart (CHARTS-01)
- **Placement**: Nested inside the floating **Gate Diagnostics** panel on the map.
- **Data Capture**: Displays the last 10 historical ticks of throughput for the selected gate.
- **Visual Design**: Cyberpunk neon theme with a glowing area gradient, gridlines, and coordinate ticks.

#### Mathematics of SVG Area Chart mapping
- **Viewport Dimensions**: $w = 240\text{px}$, $h = 120\text{px}$.
- **Margins/Padding**: $\text{left} = 30$, $\text{right} = 10$, $\text{top} = 10$, $\text{bottom} = 20$.
- **Chart Area**: $W_{\text{chart}} = w - \text{left} - \text{right} = 200\text{px}$, $H_{\text{chart}} = h - \text{top} - \text{bottom} = 90\text{px}$.
- **X-Scale mapping**: An index $i \in [0, N-1]$ maps to coordinate:
  $$x_i = \text{left} + \frac{i}{N-1} \times W_{\text{chart}}$$
- **Y-Scale mapping**: A data point $v_i \in [0, V_{\text{max}}]$ maps to coordinate:
  $$y_i = \text{top} + H_{\text{chart}} - \left(\frac{v_i}{V_{\text{max}}}\right) \times H_{\text{chart}}$$
- **Area Path string**:
  $$d_{\text{area}} = \text{M } x_0\ y_0 \text{ L } x_1\ y_1 \dots \text{ L } x_{n-1}\ y_{n-1} \text{ L } x_{n-1}\ (H_{\text{chart}} + \text{top}) \text{ L } x_0\ (H_{\text{chart}} + \text{top}) \text{ Z}$$

#### Area Chart Implementation Example
```tsx
// apps/admin/src/components/charts/ThroughputAreaChart.tsx
import React from 'react';

interface ThroughputAreaChartProps {
  history: number[]; // Last N throughput ticks
  width?: number;
  height?: number;
  color?: string;
  maxThroughput?: number;
}

export function ThroughputAreaChart({
  history,
  width = 240,
  height = 120,
  color = '#00f3ff',
  maxThroughput = 200,
}: ThroughputAreaChartProps) {
  const paddingLeft = 30;
  const paddingRight = 10;
  const paddingTop = 10;
  const paddingBottom = 20;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;
  const maxVal = Math.max(...history, maxThroughput);

  // Map values to coordinates
  const points = history.map((val, idx) => {
    const x = paddingLeft + (idx / Math.max(history.length - 1, 1)) * chartWidth;
    const y = paddingTop + chartHeight - (val / maxVal) * chartHeight;
    return { x, y };
  });

  const linePath = points.length > 0
    ? points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
    : '';

  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z`
    : '';

  const yTicks = [0.25, 0.5, 0.75, 1.0].map((ratio) => {
    const y = paddingTop + chartHeight * (1 - ratio);
    const value = Math.round(maxVal * ratio);
    return { y, value };
  });

  return (
    <svg width={width} height={height} className="overflow-visible font-mono text-[8px] select-none">
      <defs>
        <linearGradient id="glowArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.3} />
          <stop offset="100%" stopColor={color} stopOpacity={0.0} />
        </linearGradient>
      </defs>

      {/* Grid & Y-Ticks */}
      {yTicks.map((tick, idx) => (
        <g key={idx}>
          <line
            x1={paddingLeft}
            y1={tick.y}
            x2={width - paddingRight}
            y2={tick.y}
            stroke="#1e293b"
            strokeDasharray="2 2"
            strokeWidth={1}
          />
          <text x={paddingLeft - 6} y={tick.y + 3} textAnchor="end" fill="#bbc9cd">
            {tick.value}
          </text>
        </g>
      ))}

      {/* Under Area */}
      {areaPath && <path d={areaPath} fill="url(#glowArea)" />}

      {/* Line Trail */}
      {linePath && (
        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth={2}
          className="transition-all duration-300 ease-out"
        />
      )}

      {/* Point Handles */}
      {points.map((p, idx) => (
        <circle
          key={idx}
          cx={p.x}
          cy={p.y}
          r={2.5}
          fill="#0c1324"
          stroke={color}
          strokeWidth={1.5}
        />
      ))}

      {/* Base Line */}
      <line
        x1={paddingLeft}
        y1={paddingTop + chartHeight}
        x2={width - paddingRight}
        y2={paddingTop + chartHeight}
        stroke="#1e293b"
        strokeWidth={1.5}
      />
    </svg>
  );
}
```

### B. Collapsible Zone Capacity Distribution Bar Chart (CHARTS-02)
- **Placement**: Positioned inside a floating HUD panel on the Map canvas. Collapsible via a click button.
- **Visual Design**: Horizontal bar chart reflecting individual zone occupancy percentages.
- **Neon Glow Aura**: Designed using an inline SVG glow filter applied dynamically to the bars.

#### Horizontal Bar Chart Implementation Example
```tsx
// apps/admin/src/components/charts/CapacityBarChart.tsx
import React from 'react';

interface ZoneOccupancy {
  id: string;
  name: string;
  capacity: number;
  occupancy: number;
  percentFull: number;
  congestionLevel: 'normal' | 'elevated' | 'congested' | 'critical';
}

interface CapacityBarChartProps {
  zones: ZoneOccupancy[];
  colors: Record<string, string>;
}

export function CapacityBarChart({ zones, colors }: CapacityBarChartProps) {
  const width = 220;
  const barHeight = 12;
  const barSpacing = 14;
  const paddingLeft = 45;
  const paddingRight = 35;
  const chartWidth = width - paddingLeft - paddingRight;

  return (
    <svg width={width} height={zones.length * (barHeight + barSpacing) + 10} className="overflow-visible font-mono text-[9px] select-none">
      <defs>
        {/* Glow Filter for Cyberpunk effect */}
        <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {zones.map((zone, idx) => {
        const y = 10 + idx * (barHeight + barSpacing);
        const barWidth = Math.max(2, (zone.percentFull / 100) * chartWidth);
        const color = colors[zone.congestionLevel] || '#00f3ff';

        return (
          <g key={zone.id}>
            {/* Zone ID Label */}
            <text x={paddingLeft - 8} y={y + 9} textAnchor="end" fill="#bbc9cd" className="font-bold text-[8px]">
              {zone.id.replace('Zone ', '')}
            </text>

            {/* Background Empty Bar */}
            <rect
              x={paddingLeft}
              y={y}
              width={chartWidth}
              height={barHeight}
              fill="#1e293b"
              rx={1}
            />

            {/* Glowing Fill Bar */}
            <rect
              x={paddingLeft}
              y={y}
              width={barWidth}
              height={barHeight}
              fill={color}
              rx={1}
              filter="url(#neonGlow)"
              className="transition-all duration-700 ease-out"
            />

            {/* Capacity Ratio Ticks */}
            <text x={paddingLeft + chartWidth + 6} y={y + 9} textAnchor="start" fill="#dce1fb" className="font-bold">
              {zone.percentFull}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}
```

### C. Smooth Real-time Updates in React 19
To handle incoming 3-second ticks smoothly:
1. **Maintain History on Dashboard Page**:
   Inside [overview/page.tsx](file:///D:/fifaworldcup/apps/admin/src/app/(dashboard)/overview/page.tsx), use a stateful object to track history queues map for each gate, capped at 10 ticks.
   ```typescript
   const [gateHistories, setGateHistories] = useState<Record<string, number[]>>({});

   useEffect(() => {
     if (!snapshot?.gates) return;
     setGateHistories(prev => {
       const updated = { ...prev };
       snapshot.gates.forEach(g => {
         const currentHistory = updated[g.id] || Array(10).fill(g.throughputRate);
         updated[g.id] = [...currentHistory.slice(1), g.throughputRate];
       });
       return updated;
     });
   }, [snapshot]);
   ```
2. **React 19 Transitions**: Use `useTransition` when switching between gates to avoid UI blocking while rebuilding SVG geometry points:
   ```typescript
   const [isPending, startTransition] = React.useTransition();
   const handleSelectGate = (gateId: string) => {
     startTransition(() => {
       setSelectedGateId(gateId);
     });
   };
   ```

---

## 2. Consolidated SSE Stream (DISPATCH-01)

Rather than setting up a new socket connection or route, we modify `getSnapshot()` to fetch active database incidents, and capture this stream in the telemetry hook to sync the Zustand store.

### A. Modifying `getSnapshot` in `apps/admin/src/lib/simulation.ts`
We update `TelemetrySnapshot` to carry an array of active incidents queried from Postgres using Drizzle:

```diff
// apps/admin/src/lib/simulation.ts
-import { db, zones, gates } from '@arenaos/db';
+import { db, zones, gates, incidents } from '@arenaos/db';
 import { redis } from '@arenaos/lib';
+import { eq } from 'drizzle-orm';

 export interface TelemetrySnapshot {
   timestamp: string;
   zones: Array<{...}>;
   gates: Array<{...}>;
   globalStats: {...};
+  incidents: Array<{
+    id: string;
+    title: string;
+    category: 'crowd' | 'security' | 'medical' | 'infrastructure';
+    severity: 'low' | 'medium' | 'high' | 'critical';
+    zoneId: string | null;
+    description: string | null;
+    status: 'active' | 'resolved';
+    createdAt: string;
+  }>;
 }
```

In `getSnapshot()` we retrieve records whose status equals `active`:

```typescript
// Inside getSnapshot() implementation
export async function getSnapshot(): Promise<TelemetrySnapshot> {
  const state = await loadSimulationState();
  tickSimulation(state);
  await saveSimulationState(state);

  const dbZones = await db.select().from(zones);
  const dbGates = await db.select().from(gates);
  
  // Query active database incidents
  const dbIncidents = await db.select()
    .from(incidents)
    .where(eq(incidents.status, 'active'));

  const activeIncidents = dbIncidents.map(inc => ({
    id: inc.id,
    title: inc.title,
    category: inc.category as any,
    severity: inc.severity as any,
    zoneId: inc.zoneId,
    description: inc.description,
    status: inc.status as any,
    createdAt: inc.createdAt.toISOString(),
  }));

  // ... (calculate occupancies, counts, alerts)

  return {
    timestamp: new Date().toISOString(),
    zones: zoneSnapshots.sort((a, b) => a.id.localeCompare(b.id)),
    gates: gateSnapshots.sort((a, b) => a.id.localeCompare(b.id)),
    globalStats: {
      totalOccupancy,
      totalCapacity,
      percentFull: totalCapacity > 0 ? Math.round((totalOccupancy / totalCapacity) * 100) : 0,
      activeAlerts,
    },
    incidents: activeIncidents, // Stream to client
  };
}
```

### B. Modifying client `useTelemetry` to capture incident changes
Update the telemetry hook in [useTelemetry.ts](file:///D:/fifaworldcup/apps/admin/src/hooks/useTelemetry.ts) to push streamed incidents into the global `useIncidentStore` Zustand container.

```typescript
// apps/admin/src/hooks/useTelemetry.ts
'use client';

import { useEffect, useState, useRef } from 'react';
import type { TelemetrySnapshot } from '@/lib/simulation';
import { useIncidentStore } from '@/stores/useIncidentStore';

// Map zone IDs to geographic markers
const ZONE_COORDINATES: Record<string, { latitude: number; longitude: number }> = {
  'Zone A': { latitude: 34.0528, longitude: -118.2437 },
  'Zone B': { latitude: 34.0516, longitude: -118.2437 },
  'Zone C': { latitude: 34.0522, longitude: -118.2427 },
  'Zone D': { latitude: 34.0522, longitude: -118.2447 },
  'Zone E': { latitude: 34.0532, longitude: -118.2437 },
  'Zone F': { latitude: 34.0512, longitude: -118.2437 },
};

export function useTelemetry() {
  const [snapshot, setSnapshot] = useState<TelemetrySnapshot | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    const es = new EventSource('/api/telemetry/sse');
    eventSourceRef.current = es;

    es.onopen = () => {
      setConnected(true);
      setError(null);
    };

    es.onmessage = (event) => {
      try {
        const data: TelemetrySnapshot = JSON.parse(event.data);
        setSnapshot(data);

        // Synchronize streamed incidents with the Zustand store
        if (data.incidents) {
          const formatted = data.incidents.map(inc => ({
            id: inc.id,
            zoneId: inc.zoneId || 'Zone A',
            title: inc.title,
            description: inc.description || 'No details provided.',
            severity: inc.severity,
            status: inc.status as any,
            location: ZONE_COORDINATES[inc.zoneId || 'Zone A'] || { latitude: 34.0522, longitude: -118.2437 },
            reportedAt: inc.createdAt,
          }));
          useIncidentStore.getState().setIncidents(formatted);
        }
      } catch (err) {
        console.error('[useTelemetry] Failed parsing SSE message:', err);
      }
    };

    es.onerror = () => {
      setConnected(false);
      setError('Connection interrupted. Retrying...');
    };

    return () => {
      es.close();
      setConnected(false);
    };
  }, []);

  return { snapshot, connected, error };
}
```

---

## 3. Dynamic Incident Mapping & Volunteer Roster check

Because database incident items are kept clean and light, we map categories to checklists and roles dynamically inside the client-side volunteer portal interface.

### A. Dynamic Checklist Mapping
In the volunteer screen, we match the incoming incident category to its specific checklist array:

```typescript
export const CATEGORY_CHECKLISTS: Record<string, string[]> = {
  medical: [
    "Retrieve emergency medical responder kit (First Aid, AED)",
    "Locate casualty in designated zone",
    "Perform primary assessment (airway, breathing, circulation)",
    "Administer emergency care and stabilize patient",
    "Clear path for stretcher/ambulance access and handoff"
  ],
  security: [
    "Establish security perimeter and isolate location",
    "De-escalate verbal or physical confrontation",
    "Request backup dispatch from command center if critical",
    "Detain bad actors or direct unruly fans to exits",
    "File incident security summary log"
  ],
  crowd: [
    "Deploy temporary barrier tapes at gate queues",
    "Initiate megaphone alerts for spectator guidance",
    "Redirect incoming flow to alternate low-congestion gate",
    "Clear congestion blockages from turnstile entry lanes",
    "Confirm flow rate normalization with command center"
  ],
  infrastructure: [
    "Verify power and terminal connections to scanner nodes",
    "Reboot local turnstile node computer and network switch",
    "Run loopback connection latency ping tests",
    "Report error status code to hardware support operations",
    "Confirm sensor data packet dispatch in telemetry logs"
  ]
};
```

### B. Role Selector on `/volunteer`
We replace the hardcoded checklist with a role selection list binding to `useVolunteerStore` state:

```tsx
// Role Selector layout fragment
import { useVolunteerStore } from '@/stores/useVolunteerStore';

export function RoleSelector() {
  const role = useVolunteerStore(state => state.role);
  const setRole = useVolunteerStore(state => state.setRole);

  const rolesList = [
    { value: 'medical', label: 'Medical Team', icon: 'medical_services' },
    { value: 'security', label: 'Security Unit', icon: 'security' },
    { value: 'ops', label: 'Hardware/Ops', icon: 'construction' },
    { value: 'volunteer', label: 'General Staff', icon: 'person' },
  ] as const;

  return (
    <div className="bg-[#191f31] border-2 border-[#1e293b] p-4 flex flex-col gap-2 font-mono shadow-[4px_4px_0_#1e293b]">
      <h4 className="text-xs font-bold text-white uppercase tracking-wider">Select Duty Role</h4>
      <div className="grid grid-cols-2 gap-2 mt-1">
        {rolesList.map(r => (
          <button
            key={r.value}
            onClick={() => setRole(r.value)}
            className={`flex items-center gap-2 py-2 px-3 border-2 text-[10px] font-bold uppercase transition-all ${
              role === r.value
                ? 'bg-[#22d3ee] text-[#070d1f] border-[#22d3ee] shadow-[2px_2px_0_#070d1f]'
                : 'bg-[#0c1324] text-[#bbc9cd] border-[#1e293b] hover:border-[#bbc9cd]'
            }`}
          >
            <span className="material-symbols-outlined text-[14px]">{r.icon}</span>
            {r.label}
          </button>
        ))}
      </div>
    </div>
  );
}
```

### C. Live Sync Integration Loop on `/volunteer`
When the volunteer logs `isOnline = true` on the screen, we start checking the telemetry snapshots for active incidents.

1. **Auto Dispatch Matching**:
   We scan `snapshot.incidents` for the first item matching the volunteer's role:
   - `medical` role: category `medical`
   - `security` role: category `security` or `crowd`
   - `ops` role: category `infrastructure`
   - `volunteer` role: matches any category
2. **Accept Task**:
   Accepting maps the incident checklist to local checklist state:
   ```typescript
   const handleAcceptTask = (incident: any) => {
     setTaskAccepted(true);
     // Initialize checklist item boolean records
     const tasks = CATEGORY_CHECKLISTS[incident.category] || [];
     const initialChecked = tasks.reduce((acc, task) => {
       acc[task] = false;
       return acc;
     }, {} as Record<string, boolean>);
     setChecklistItems(initialChecked);
   };
   ```
3. **External Completion Handling**:
   If an incident is resolved by command center while the volunteer is working on it, it will vanish from `snapshot.incidents`. We clean up gracefully:
   ```typescript
   useEffect(() => {
     if (!activeTask || !snapshot?.incidents) return;
     const activeStillExists = snapshot.incidents.some(i => i.id === activeTask.incidentId);
     if (!activeStillExists) {
       setActiveTask(null);
       setTaskAccepted(false);
       alert("Your current task was resolved or cancelled by command.");
     }
   }, [snapshot?.incidents, activeTask]);
   ```

---

## 4. Resolve Callback Endpoint

We implement `POST /api/incidents/resolve` in Next.js. This route updates the database record state to `resolved`. The telemetry stream loop picks this up automatically on the next simulation tick.

```typescript
// apps/admin/src/app/api/incidents/resolve/route.ts
import { db, incidents } from '@arenaos/db';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { incidentId } = await request.json();
    if (!incidentId) {
      return NextResponse.json(
        { success: false, error: 'Incident ID parameter is required' },
        { status: 400 }
      );
    }

    // Update status field of the target incident to 'resolved'
    const updated = await db
      .update(incidents)
      .set({ status: 'resolved' })
      .where(eq(incidents.id, incidentId))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Incident not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      incidentId,
      status: 'resolved',
    });
  } catch (error: any) {
    console.error('[API] /api/incidents/resolve error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
```

---

## 5. Validation Architecture

We provide test specifications using the project's direct `node + tsx` asset validation script system.

### Test Spec: Telemetry & Resolve Workflow Integration
This script seeds an incident, queries it in the telemetry snapshot, resolves it via mock API routing, and checks that the next snapshot returns zero active incidents.

Create this validation spec at `apps/admin/src/tests/ingress-dispatch.test.ts`:

```typescript
// apps/admin/src/tests/ingress-dispatch.test.ts
import assert from 'assert';
import { db, incidents } from '@arenaos/db';
import { eq } from 'drizzle-orm';
import { getSnapshot } from '../lib/simulation';
import { POST } from '../app/api/incidents/resolve/route';

async function runTests() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(' GSD ► VALIDATING INGRESS ANALYTICS & VOLUNTEER DISPATCH');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  const testIncidentId = 'TEST-INCIDENT-999';

  // Clean up any stale test records first
  await db.delete(incidents).where(eq(incidents.id, testIncidentId));

  // 1. Seed Active Incident
  console.log('Step 1: Inserting active incident into database...');
  await db.insert(incidents).values({
    id: testIncidentId,
    title: 'Volunteer Test Crowd Block',
    category: 'crowd',
    severity: 'high',
    status: 'active',
    zoneId: 'Zone A',
    description: 'Blocked turnstiles Gate 1',
  });

  // 2. Fetch Telemetry Snapshot & verify incident is streamed
  console.log('Step 2: Testing getSnapshot contains active database incident...');
  const snapshot = await getSnapshot();
  assert.ok(snapshot.incidents, 'Telemetry snapshot must contain an incidents array');
  const found = snapshot.incidents.find(i => i.id === testIncidentId);
  assert.ok(found, 'Seeded incident must be returned inside the active telemetry list');
  assert.strictEqual(found.status, 'active');
  assert.strictEqual(found.category, 'crowd');

  // 3. Resolve incident using the resolve Route handler
  console.log('Step 3: Triggering resolve callback API endpoint...');
  const mockRequest = new Request('http://localhost/api/incidents/resolve', {
    method: 'POST',
    body: JSON.stringify({ incidentId: testIncidentId }),
  });
  
  const response = await POST(mockRequest);
  assert.strictEqual(response.status, 200, 'Resolve callback should return HTTP 200 OK');
  const resBody = await response.json();
  assert.strictEqual(resBody.success, true);
  assert.strictEqual(resBody.status, 'resolved');

  // 4. Verify telemetry snapshot no longer contains the resolved incident
  console.log('Step 4: Verifying resolved incident is removed from active streams...');
  const snapshotPostResolve = await getSnapshot();
  const foundPostResolve = snapshotPostResolve.incidents.find(i => i.id === testIncidentId);
  assert.ok(!foundPostResolve, 'Resolved incident must not appear in active telemetry snapshot');

  console.log('✓ Ingress Telemetry & Resolution Workflow successfully verified.');

  // Clean up
  await db.delete(incidents).where(eq(incidents.id, testIncidentId));
}

runTests().catch(err => {
  console.error('✗ Ingress & Dispatch tests failed:', err);
  process.exit(1);
});
```

To run this test locally, the planner registers the test path in `apps/admin/src/tests/run-all.ts`:
```diff
 const testFiles = [
   'src/tests/redis.test.ts',
   'src/tests/simulation.test.ts',
   'src/tests/database.test.ts',
   'src/tests/command.test.ts',
   'src/tests/map-dependencies.test.ts',
   'src/tests/map-coordinate-seeding.test.ts',
   'src/tests/map-components.test.ts',
+  'src/tests/ingress-dispatch.test.ts',
 ];
```

Then executes:
```bash
pnpm --filter @arenaos/admin test
# or
npx tsx src/tests/run-all.ts
```
