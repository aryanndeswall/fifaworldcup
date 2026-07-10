# Architecture Integration Research — Milestone v2.0 (Operations & Visuals)

## Data Flow & Integration Points
```mermaid
graph TD
    sse[SSE Telemetry Stream] -->|Events| store[Zustand useCrowdStore]
    store -->|Reactive Binding| charts[Recharts Analytics Components]
    store -->|Coordinates| mapbox[Mapbox GL Interactive Map]
    action[Coordinators AI Command] -->|DB Insert| incident[Incidents Table]
    incident -->|SSE Notification| volunteer[Volunteer Task List]
```

## Architectural Decoupling Rules
1. **No Canvas layout-thrashing:** Use pure CSS transitions where possible. Limit Framer Motion to overlay components (drawers, modal alerts) and route layout changes.
2. **Client-Side Map Wrapper:** Mapbox GL utilizes WebGL and browser APIs (`window`, `document`). Wrap the map component in Next.js `dynamic` with `ssr: false` to ensure it compiles static builds successfully.
3. **SSE Telemetry Binding:** Let the existing `/api/telemetry/sse` trigger state updates inside Zustand. Chart widgets should bind directly to Zustand state updates to avoid redundant fetch calls.
