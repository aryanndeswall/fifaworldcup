# ArenaOS: Operations Command Center Blueprint
## Production-Grade Admin Dashboard Specifications

This document outlines the frontend components, Next.js routing, Mapbox coordinate renderings, Zustand stores, layout parameters, and accessibility settings for the **ArenaOS** Admin Command Center.

---

## 1. Dashboard Architecture

The frontend is structured as a composition of decoupled, reactive UI panels that synchronize with the shared Zustand store state:

```mermaid
graph TD
    Dashboard[Operations Dashboard Root] --> MapPanel[Stadium Digital Map]
    Dashboard --> Console[Floating AI Command Console]
    Dashboard --> Sidebar[Operations Control Sidebar]
    
    Sidebar --> Incidents[Live Incident Feed Panel]
    Sidebar --> Volunteers[Volunteer Status Panel]
    Sidebar --> Analytics[Telemetry Analytics Cards]
    
    Dashboard --> NotifyDrawer[Notification System Drawer]
    Dashboard --> Status[System Health Bottom Bar]
```

### Module Explanations
- **Stadium Digital Map:** Implements Mapbox GL JS to display real-time coordinate coordinates of gates, incidents, and volunteers.
- **Floating AI Command Console:** floating command input box simulating natural language command parsing.
- **Live Incident Feed Panel:** Prioritized, filterable list of active emergencies.
- **Volunteer Status Panel:** Dispatch coordinator tracking responder coordinates.
- **Telemetry Analytics Cards:** Dynamic metrics displaying crowd densities and queue wait times.

---

## 2. Route Structure (Next.js 15 App Router)

We use the group router syntax `(dashboard)` to apply a unified, glassmorphism layout across all operational pages:

```
src/app/
├── layout.tsx              # Root HTML wrapper
├── page.tsx                # Redirects directly to /overview
└── (dashboard)/
    ├── layout.tsx          # Shared sidebars, AI console, and notification drawers
    ├── overview/
    │   └── page.tsx        # Central operations center dashboard (split map grid)
    ├── incidents/
    │   └── page.tsx        # High-fidelity incident logs and history tables
    ├── volunteers/
    │   └── page.tsx        # Responders rosters and check-in logs
    └── analytics/
        └── page.tsx        # Time-series analytics graphs (wait times, ingress metrics)
```

---

## 3. Folder Structure

We organize the frontend using a **layer-first** pattern:

```
src/
├── app/                    # Routing pages
├── components/             # Reusable UI primitives (buttons, inputs, status badges)
├── features/               # Complex logic modules (Mapbox GL JS, AI Console)
├── hooks/                  # Custom hooks (e.g. useWebSocket, useGeofence)
├── stores/                 # Zustand telemetry stores
├── services/               # TanStack query service fetching interfaces
├── providers/              # Layout wrapping providers (QueryClient, ThemeProvider)
├── layouts/                # Shared header, status, sidebar shells
├── types/                  # TypeScript interface structures
└── utils/                  # Coordinate calculations and formatting helpers
```

---

## 4. UI Layout & Wireframe Grid

We implement a highly polished **glassmorphism dark theme** grid (NASA/Formula 1 race control aesthetic):

```
┌────────────────────────────────────────────────────────────────────────┐
│  [Logo] ArenaOS   |  Overview   Incidents   Volunteers   Analytics     │
├───────────────────────┬────────────────────────────────────────────────┤
│                       │                                                │
│                       │          Stadium Digital Twin Map              │
│                       │                 (Mapbox)                       │
│                       │                                                │
│                       │    * Gate A Ingress: 78% (Restricted)          │
│                       │    * Incident #24: Active Medical Support      │
│   Live Incident Feed  │    * Volunteer John Doe (En route)             │
│   [Critical] [High]   │                                                │
│                       ├────────────────────────────────────────────────┤
│   - Alarm in Sec 102  │   [ Recharts: Crowd Ingress Wait Times Graph ] │
│   - RFID Gate B Error ├────────────────────────────────────────────────┤
│                       │  [Status Bar] DB: OK | Redis: OK | FPS: 60     │
└───────────────────────┴────────────────────────────────────────────────┘
```

---

## 5. Stadium Map Components (Mapbox GL JS)

The Mapbox component consumes real-time telemetry coordinates to draw interactive layers:
- **Terrain Source:** Coordinates the 3D stadium boundary mesh.
- **Heatmap Layer:** Shows crowd densities based on active coordinates.
- **Responders Layer:** Displays medical and security personnel as custom icons.
- **Incident Pin Layer:** Displays red pulses for critical emergencies and orange pulses for minor incidents.

---

## 6. Floating AI Command Console

The `CommandConsole` is a floating console triggered by `Cmd + K`:
1.  **Input State:** User types a command (e.g., `"Redirect Gate A traffic"`).
2.  **AI Response Simulation:** Displays the reasoning steps generated by the backend AI layer.
3.  **Generated Actions Card:** Shows the proposed actions (e.g., `"Redirect Gate A flow to Gate C. Offer discount coupon at concession Stand B"`).
4.  **Confirm Execution Call:** The operator approves the action. The console updates to show execution success.

---

## 7. State Management (Zustand Stores)

We maintain local frontend states using Zustand stores to avoid re-rendering layout wrapper trees:
- **`useIncidentStore`:** Holds a list of active incidents.
- **`useCrowdStore`:** Holds crowd density statistics and gate queue metrics.
- **`useVolunteerStore`:** Tracks volunteer locations and shift status.
- **`useMapStore`:** Manages Mapbox camera presets (e.g. zooming to Gate A or Section 102).

---

## 8. Data Fetching (TanStack Query)

- **Queries (`useQuery`):** Fetches static assets (e.g., seating layouts, gate rosters).
- **Mutations (`useMutation`):** Triggers action overrides (e.g., closing a gate, dispatching a task).
- **WebSocket Synchronization:** When a telemetry event is received over WebSockets (e.g. `CrowdDensityUpdated`), the payload is dispatched directly to the Zustand store, immediately updating the UI without triggering refetch queries.

---

## 9. Visual Motion Design (React Bits & Framer Motion)

Subtle, high-performance transitions enhance the premium feel:
- **AI Console:** Animates into view using a spring transition.
- **Alert Badges:** Flash with a soft pulse animation to draw attention.
- **Route Changes:** Draw paths on the Mapbox layer using a stroke-dashoffset transition.
- **Card Hover:** Subtle gradient glows (using CSS background positions).

---

## 10. Performance Optimization

- **Dynamic Imports:** Mapbox GL JS is loaded dynamically (`next/dynamic` with `ssr: false`) to minimize the initial JS bundle size.
- **Layer Optimization:** Coordinates are updated using Mapbox `setData()` on GeoJSON sources rather than creating new React elements, maintaining a smooth 60fps.
- **Memoization:** Incident lists are memoized (`useMemo`) to prevent unnecessary renders when coordinate streams are updated.
- **Virtual Lists:** Long history rosters are rendered using virtual lists to reduce DOM nodes.
