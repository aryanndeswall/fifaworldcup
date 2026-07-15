# Phase 8: Ingress Analytics & Volunteer Dispatch (v2.0) - Context

**Gathered:** 2026-07-15
**Status:** Ready for planning

<domain>
## Phase Boundary

Implement live turnstile throughput rate area charts, zone capacity distribution bar charts, and reactive volunteer task checklists that synchronize with the command center via Server-Sent Events (SSE).

Specifically, this phase anchors the:
*   Real-time Area Chart rendering gate throughput speeds based on active turnstile telemetry.
*   Zone-by-zone Capacity Distribution Bar Chart rendering occupancy details in a collapsible HUD overlay.
*   Stateless reactive SSE subscription mapping database incidents to dynamic checklist dispatches.
*   Volunteer Client integration with dynamic checklists, task acceptance, and resolution callbacks.

Other external WebSockets or 3D rendering updates are out of scope.
</domain>

<decisions>
## Implementation Decisions

### Charts Engine & Style
*   **D-01 (Charts Library)**: Implement custom SVG React charts. This ensures lightweight, high-performance, and 100% compatible rendering under React 19 / Next.js 15 Release Candidate, avoiding external package/SSR type warnings.
*   **D-02 (Charts Placement)**: Floating HUD Map overlays:
    - Render the Live Turnstile Throughput Rate Area Chart nested inside the floating "Gate Diagnostics" overlay card (which is triggered when clicking a gate marker on the map).
    - Render the Stadium Capacity Distribution Bar Chart inside a new collapsible floating panel overlay (e.g., "Capacity Distribution HUD") positioned on the map canvas.

### Real-Time Synchronization Channel
*   **D-03 (SSE Synchronization)**: Consolidated SSE Stream. Extend the existing `/api/telemetry/sse` route to query the database `incidents` table and stream active incidents inside the telemetry snapshot. This keeps state updates unified and prevents duplicate browser TCP connections.

### Task Schema & Checklists mapping
*   **D-04 (Task Schema & Mapping)**: Dynamic Incident Mapping. Map database `incidents` to volunteer tasks dynamically in memory/Zustand based on category, keeping the database schema lean:
    - `medical` incidents generate medical checklist tasks (e.g. "Locate Patient", "Provide First Aid").
    - `crowd` / `security` incidents generate crowd management checklists (e.g. "Deploy barriers", "Redirect spectators").
    - `infrastructure` incidents generate hardware checklists (e.g. "Verify connections", "Reboot nodes").
*   **D-05 (Volunteer Role Testing)**: Include a dropdown selector on the volunteer screen (`/volunteer`) to select/toggle active roles (Medical, Security, Ops) so developers can easily test and preview different dynamic checklists inline.
*   **D-06 (Action Callbacks)**: Implement a REST endpoint (e.g., `POST /api/incidents/resolve`) to allow the volunteer client to mark database incidents as resolved, propagating the resolution state back to the command center via the SSE loop.

### Claude's Discretion
*   Exact SVG layout parameters (margins, gridlines, colors, tooltips) for custom charts.
*   Detailed list of checklist tasks mapping to each incident category.
*   Pacing of SSE reconnection timeouts on client connection aborts.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Local Source Files
*   [apps/admin/src/app/(dashboard)/overview/page.tsx](file:///D:/fifaworldcup/apps/admin/src/app/(dashboard)/overview/page.tsx) — Target location for capacity distribution HUD and gate diagnostics throughput area charts.
*   [apps/admin/src/app/(volunteer)/volunteer/page.tsx](file:///D:/fifaworldcup/apps/admin/src/app/(volunteer)/volunteer/page.tsx) — Target location for dynamic checklists, role selectors, and task sync.
*   [apps/admin/src/lib/simulation.ts](file:///D:/fifaworldcup/apps/admin/src/lib/simulation.ts) — Telemetry snapshot simulation generator.
*   [apps/admin/src/app/api/telemetry/sse/route.ts](file:///D:/fifaworldcup/apps/admin/src/app/api/telemetry/sse/route.ts) — SSE stream endpoint.
*   [apps/admin/src/stores/useVolunteerStore.ts](file:///D:/fifaworldcup/apps/admin/src/stores/useVolunteerStore.ts) — Volunteer Zustand store.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
*   [useTelemetry hook](file:///D:/fifaworldcup/apps/admin/src/hooks/useTelemetry.ts): Listens to SSE and supplies live gates/zones snapshot datasets.
*   [useVolunteerStore](file:///D:/fifaworldcup/apps/admin/src/stores/useVolunteerStore.ts): Manages volunteer active role and tasks client-side.

### Established Patterns
*   Drizzle ORM queries using `db` instance from `@arenaos/db` packages.
*   Cyberpunk obsidian containers (`.glass-panel`) and Framer Motion spring overlays.

### Integration Points
*   `/api/telemetry/sse` route inside Next.js server route tree.
*   Volunteer task actions (Accept, Complete) binding.

</code_context>

<specifics>
## Specific Ideas
*   Make the custom area chart support real-time historical tracking (e.g. tracking the last 10 ticks of throughput for the selected gate node and updating the line trail smoothly).
*   Add a subtle neon glowing aura matching `SEVERITY_COLORS` to the SVG bar chart columns.

</specifics>

<deferred>
## Deferred Ideas
*   None — discussion stayed within the visual telemetry charts and dispatch scope.

</deferred>

---

*Phase: 08-ingress-analytics-volunteer-dispatch*
*Context gathered: 2026-07-15*
