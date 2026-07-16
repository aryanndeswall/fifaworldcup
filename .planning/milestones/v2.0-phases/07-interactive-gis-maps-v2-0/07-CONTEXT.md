# Phase 7: Interactive GIS Maps (v2.0) - Context

**Gathered:** 2026-07-13
**Status:** Ready for planning

<domain>
## Phase Boundary

Integrate Mapbox/react-map-gl canvas with turnstile status overlays and flow coordination route animations. 

Specifically, this phase anchors the:
*   Integration of `react-map-gl` centered on stadium geographic coordinates.
*   Replacement of the static central dashboard grid with a full-screen Mapbox canvas.
*   Plotting of turnstile/gate nodes as custom pulsing SVG markers color-coded by real-time congestion.
*   Rendering of animated flow paths indicating route directions on redirection actions.

Other analytical overlays and volunteer SSE checklist tasking are deferred to subsequent phases.
</domain>

<decisions>
## Implementation Decisions

### Map Style & Hosting
*   **D-01**: Map engine: Use Mapbox GL JS via `react-map-gl` package.
*   **D-02**: API Keys: Requires `NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN` in frontend environment variables. Provide a graceful fallback or developer placeholder warning if missing.
*   **D-03**: Styling approach: Programmatic custom style overrides applied on top of standard `mapbox://styles/mapbox/dark-v11` to achieve a dark, high-contrast cyberpunk theme.

### Node Visualization
*   **D-04**: Node representation: Custom pulsing SVG markers rendered via React overlays or HTML markers on top of the Mapbox canvas.
*   **D-05**: Node color states: Color-coded based on live occupancy severity levels (`#00f3ff` for normal, `#f59e0b` for elevated, `#ff00ff` for congested/critical). Markers will feature an animated expanding glowing halo representing high-density areas.

### Route Path Animations
*   **D-06**: Flow animation style: SVG vector paths with animated `stroke-dasharray` properties (flowing dashes) representing the direction, target, and estimated flow speed of redirection instructions.

### Map Layout & HUD Integration
*   **D-07**: Layout placement: Replace the central Zone cards grid on [page.tsx](file:///D:/fifaworldcup/apps/admin/src/app/(dashboard)/overview/page.tsx) with the map container. Zones and Gates summaries are relocated to overlay panels or floating HUD panels.
*   **D-08**: Marker interactivity: Clicking a node displays a translucent glass popup (`.glass-panel`) showing throughput rate (throughput/min), gate state, and capacity percent.

### the agent's Discretion
*   Exact pulsing animation frequency coefficients for map markers.
*   Specific line widths and glow colors for route paths.
*   Exact visual coordinates layout for the stadium gates (e.g. mock coordinates surrounding a central stadium polygon).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Maps & APIs
*   [Mapbox GL JS API Reference](https://docs.mapbox.com/mapbox-gl-js/api/) — Map styling and marker layer mechanics.
*   [react-map-gl Getting Started Guide](https://visgl.github.io/react-map-gl/) — React integration patterns.

### Local Source Files
*   [apps/admin/src/app/(dashboard)/overview/page.tsx](file:///D:/fifaworldcup/apps/admin/src/app/(dashboard)/overview/page.tsx) — Target container layout where map will be embedded.
*   [apps/admin/src/hooks/useTelemetry.ts](file:///D:/fifaworldcup/apps/admin/src/hooks/useTelemetry.ts) — Live digital twin telemetry subscription hook.
*   [apps/admin/src/app/globals.css](file:///D:/fifaworldcup/apps/admin/src/app/globals.css) — Cyberpunk styling rules and animation keys.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
*   [useTelemetry hook](file:///D:/fifaworldcup/apps/admin/src/hooks/useTelemetry.ts): Supplies the `snapshot` data including `zones` and `gates` metrics.
*   [globals.css styling](file:///D:/fifaworldcup/apps/admin/src/app/globals.css): Backdrop utilities such as `.glass-panel`, `.shadow-neon-cyan`, scrollbars.

### Established Patterns
*   Client-side Zustand state stores (`useIncidentStore`, `useCrowdStore`) mapped to coordinate fields.

### Integration Points
*   Admin dashboard layout file [overview/page.tsx](file:///D:/fifaworldcup/apps/admin/src/app/(dashboard)/overview/page.tsx) central layout container.

</code_context>

<specifics>
## Specific Ideas

*   Plot mock turnstile lat/long positions matching actual layout markers. Since this is a digital twin simulation, markers should form a circle or oval representing gates surrounding the main stadium bowl zone.
*   Utilize glowing neon colors that match the global CSS colors: `SEVERITY_COLORS` for consistency.

</specifics>

<deferred>
## Deferred Ideas

*   **Ingress Area Analytics Charts** — Defer to Phase 8.
*   **Volunteer SSE checklists sync** — Defer to Phase 8.
*   **3D WebGL meshes for stadium visualization** — Defer to Milestone v3.0.

</deferred>

---

*Phase: 07-interactive-gis-maps*
*Context gathered: 2026-07-13*
