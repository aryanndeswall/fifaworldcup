# Requirements: Milestone v2.0 (Operations & Visuals)

## Scoped Requirements

### 1. Interactive GIS Maps (MAP)
- [x] **MAP-01**: Integrate `react-map-gl` and vector tile rendering for stadium coordinates.
- [x] **MAP-02**: Plot turnstile nodes as pulsing markers glowing colored by occupancy status.
- [x] **MAP-03**: Render animated route path coordination coordinates.

### 2. Animated UI Redesign (UI)
- [x] **UI-01**: Restyle dashboards using `ui-ux-pro-max` custom design guidelines and tokens.
- [x] **UI-02**: Implement smooth Framer Motion drawers and alerts overlay transitions.
- [x] **UI-03**: Integrate click/hover active micro-animations on interactive UI nodes.

### 3. Ingress Analytics Charts (CHARTS)
- [x] **CHARTS-01**: Render client-side area chart showing real-time turnstile throughput rates.
- [x] **CHARTS-02**: Render bar chart showing capacity distribution across stadium zones.

### 4. Reactive Volunteer Dispatch (DISPATCH)
- [x] **DISPATCH-01**: Sync task checklists reactively using Zustand SSE bindings.

## Future Requirements (Deferred)
- **3D Stadium Models** — Defer rendering full WebGL 3D meshes to v3.0.
- **Multilingual Support** — Coordinate interface translations deferred.

## Out of Scope
- **Dedicated WebSocket Servers** — Telemetry pushes strictly leverage stateless SSE and caching.

## Traceability Matrix

| Requirement ID | Phase | Plan | Verified |
|----------------|-------|------|----------|
| MAP-01         | Phase 7 | Plan 1 | Yes      |
| MAP-02         | Phase 7 | Plan 3 | Yes      |
| MAP-03         | Phase 7 | Plan 4 | Yes      |
| UI-01          | Phase 6 | Plan 1-3| Yes      |
| UI-02          | Phase 6 | Plan 2 | Yes      |
| UI-03          | Phase 6 | Plan 3 | Yes      |
| CHARTS-01      | Phase 8 | Plan 1 | Yes      |
| CHARTS-02      | Phase 8 | Plan 1 | Yes      |
| DISPATCH-01    | Phase 8 | Plan 2 | Yes      |
