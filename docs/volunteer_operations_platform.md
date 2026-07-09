# ArenaOS: Volunteer Operations Platform Blueprint
## Mobile Client Specifications

This document outlines the user workflows, Next.js page routing structures, task lifecycle states, Mapbox navigation overlays, and offline queue synchronization engines for the **ArenaOS** Volunteer Operations Client.

---

## 1. Volunteer Journey Workflow

We model the volunteer's ground operations through a closed loop:

1.  **Check In:** The volunteer arrives on shift and marks themselves as `"Online"` in the app. The app registers their geolocation and places them in the `"Idle"` queue.
2.  **Receive Assignment:** The Digital Twin detects an incident (e.g. medical hazard) and assigns the closest volunteer. The app flashes a high-urgency task request card.
3.  **Navigate:** The volunteer accepts the task. The app launches Mapbox, loading walking directions and an estimated time of arrival (ETA).
4.  **Perform Task:** Upon arrival, the volunteer clicks `"Start Task"`. The app displays a contextual checklist (e.g., standard medical protocol steps).
5.  **Complete Task:** The volunteer completes the task checklist and submits a photo/status report.
6.  **Next Assignment:** The app updates their status to `"Idle"`, returning them to the queue for their next dispatch.

---

## 2. Route Structure

```
src/app/
└── (volunteer)/
    └── volunteer/
        ├── page.tsx        # Volunteer Dashboard (active task, status, checklist)
        ├── tasks/
        │   └── page.tsx    # History of completed dispatches and stats
        ├── navigation/
        │   └── page.tsx    # Live Mapbox Wayfinding Screen
        └── team/
            └── page.tsx    # Team coordination map (view nearby security/medical staff)
```

---

## 3. Dashboard Layout Wireframe

A clean, mobile-first view optimized for one-handed operation under bright sunlight or dark conditions:

```
┌────────────────────────────────────────┐
│  [Shift Status]  ● ONLINE (Security)   │
├────────────────────────────────────────┤
│                                        │
│  [Active Dispatch Card]                │
│  CRITICAL: Incident at Gate B          │
│  - Task: Queue crowd control           │
│  - ETA: 2 mins 15s (120m away)         │
│                                        │
│  [ ACCEPT DISPATCH ] [ ESCALATE ]      │
│                                        │
├────────────────────────────────────────┤
│  [Navigation Minimap]                  │
│  * Red Pulse (Incident)                │
│  * Blue Arrow (Your location)          │
│                                        │
├────────────────────────────────────────┤
│  [Team Stats]                          │
│  Nearby: 3 Security | 1 Medical        │
├────────────────────────────────────────┤
│  [Quick SOS Action]                    │
│  [ Request Supervisor Help ]           │
└────────────────────────────────────────┘
```

---

## 4. Task Management Lifecycle States

Volunteers manage task transitions through distinct states:
- **`Assigned`:** Task dispatched by the Digital Twin, awaiting responder response.
- **`Accepted`:** Responder accepted; walking navigation begins.
- **`In Progress`:** Responder arrived at coordinates and commenced work.
- **`Waiting`:** Responder is waiting for assistance (e.g. backup medical/security team).
- **`Completed`:** Checklist cleared; success logged.
- **`Cancelled`:** Task recalled by the operations center (e.g., duplicate reporter resolved).

---

## 5. Offline Queue Synchronization

To ensure continuous operation inside stadium concrete corridors:
1.  **Write-Ahead Log:** Offline status updates and checklist actions are stored in a local SQLite queue (`IndexedDB`).
2.  **Telemetry Synchronization:** When a network connection is re-established, the app sends queued actions to the server in chronological order.
3.  **Conflict Resolution:** If a task was reassigned to another volunteer while offline, the local client gracefully aborts and updates to show the new state.

---

## 6. State Management (Zustand Stores)

- **`useVolunteerStore`:** Tracks active shift role (`ops`, `medical`, `security`), current coordinate coordinates, and shift state (`offline`, `idle`, `active`).
- **`useTaskStore`:** Holds current task details, checklist steps, and state transition histories.
- **`useIncidentStore`:** Caches active incidents within a 100m geofence radius.
