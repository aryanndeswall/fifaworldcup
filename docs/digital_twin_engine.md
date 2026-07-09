# ArenaOS: Digital Twin & Real-Time Stadium Engine Blueprint
## Production-Grade Digital Twin Specifications

This document outlines the real-time synchronization pipelines, entity structures, state machines, crowd simulators, routing engines, density equations, and WebSocket networks for the **ArenaOS** Digital Twin Engine.

---

## 1. Digital Twin Architecture

The Digital Twin is the single source of truth for the platform, synchronizing physical stadium states with all consumption layers:

```mermaid
graph TD
    User[Fan / Operator / Volunteer App] -->|HTTPS Command / WS Telemetry| API[FastAPI Gateway]
    API -->|Write State / Emit Event| TwinEngine[Digital Twin Engine]
    TwinEngine -->|Publish Event| RedisBus[Redis Pub/Sub Event Bus]
    TwinEngine -->|Audit Log / Geo Schema| DB[(PostgreSQL + PostGIS)]
    RedisBus -->|Distribute Message| WSServer[FastAPI WebSockets Server]
    WSServer -->|JSON Update Streams| Clients[Active WebSocket Clients]
```

### Component Explanations
1.  **FastAPI Gateway:** Exposes REST endpoints and WebSocket channels.
2.  **Digital Twin Engine:** Updates the in-memory representation of physical assets and volunteers, performing real-time density calculations.
3.  **Redis Pub/Sub Event Bus:** An in-memory event mesh that routes updates to the WebSocket server for real-time streaming.
4.  **PostgreSQL + PostGIS Database:** Persistent, queryable storage for spatial logs and audit records.
5.  **WebSocket Clients:** Frontend dashboards, fan wayfinding maps, and volunteer checklists that receive real-time updates.

---

## 2. Stadium Object Model (Digital Twin Entities)

Every stadium asset is represented as an object containing:
- **`id`**: Unique UUIDv4 identifier.
- **`state`**: Current operational status.
- **`position`**: Geolocation coordinates (Point/Polygon).
- **`metadata`**: Key-value metadata specific to the asset type (e.g., concession type, battery levels).
- **`relationships`**: Links to other entities in the system.

### Core Objects
1.  **Stadium:** The parent venue (contains boundary polygon, total capacity metadata).
2.  **Gate:** Perimeter entry node (tracks open status and scanner connection rates).
3.  **Zone:** Spatial subdivision (tracks max capacity, active crowd density percentage, and warning flags).
4.  **Section:** Seating block (coordinates seating coordinates and tickets).
5.  **Seat:** Individual seat (occupied/vacant status).
6.  **Path:** Wayfinding node representing walkways (tracks coordinate line geometry and congestion weight).
7.  **Volunteer / Staff / Security / Medical Team:** Active responders (tracks shift status, battery life, and live GPS coordinate points).
8.  **Fan:** Spectators navigating the stadium (tracks seat location, GPS coordinate point, and route path history).
9.  **Incident:** Safety issues (tracks status, severity, coordinates, and dispatcher comments).
10. **Task:** Tasks assigned to responders (tracks status, checklists, and timestamps).
11. **Digital Sign:** Dynamic signage screens (tracks current content, screen health, and override flags).
12. **Crowd Cluster:** Algorithmic groupings of high-density coordinates identified by telemetry.

---

## 3. State Management (State Machines)

```mermaid
stateDiagram-v2
    [*] --> Gate_Open
    Gate_Open --> Gate_Busy : Scan Rate > 60/min
    Gate_Busy --> Gate_Congested : Queue Length > 100 fans
    Gate_Congested --> Gate_Restricted : Safety Detour Triggered
    Gate_Restricted --> Gate_Closed : Perimeter Incident Reported
    Gate_Closed --> Gate_Open : Hazard Resolved
```

### Incident State Machine
`Reported` ➔ `Dispatching` ➔ `Active` ➔ `Resolved`

### Volunteer State Machine
`Offline` ➔ `Idle` (On Shift) ➔ `Busy` (Assigned to Task) ➔ `Offline`

### Task State Machine
`Pending` ➔ `Active` (Accepted) ➔ `Completed` OR `Failed` (Timeout/Rejected)

### Digital Sign State Machine
`Normal` (Showing ads/signs) ➔ `Alert` (Showing route redirection directions) ➔ `Emergency` (Flashing exit arrows)

---

## 4. Event Engine & Redis Event Bus

The Digital Twin publishes events to the Redis event bus to notify downstream services:

| Event Name | Source Publisher | Target Subscribers | Description |
| :--- | :--- | :--- | :--- |
| `FanEnteredGate` | Gate Telemetry Agent | Crowd Density Engine | Triggered when a ticket is scanned. |
| `GateCongestionDetected`| Crowd Density Engine | AI Director / Navigation | Triggered when queue time exceeds 15 minutes. |
| `VolunteerAssigned` | Safety Dispatch Service | WebSocket Manager / SMS Gateway | Dispatches a volunteer to an incident. |
| `IncidentCreated` | Fan App / Staff App | AI Director / Command Map | Reports a new hazard. |
| `CrowdDensityUpdated` | Crowd Density Engine | Live Heatmap / Dynamic Signs | Publishes the latest zone density metrics. |

---

## 5. Crowd Density Engine

Density is computed using real-time telemetry inputs (scans, Wi-Fi AP ping volumes):

### Formulas

#### 1. Zone Density Percentage ($D_z$)
$$D_z = \left( \frac{O_z}{C_z} \right) \times 100$$
Where:
- $O_z$ = Current estimated zone occupancy (count of active fans in zone).
- $C_z$ = Maximum safe zone capacity.

#### 2. Risk Score ($R_z$)
$$R_z = D_z \times (1 + \text{ActiveIncidents}) \times (1 + \text{EmergencyOverrides})$$
Where:
- $D_z$ = Density percentage.
- ActiveIncidents = Count of open incidents within zone boundaries.

---

## 6. Route Engine (PostGIS Dijkstra Pathfinding)

Wayfinding uses a **weighted Dijkstra graph** calculated over PostGIS lines (`ST_SpatialGraph`):
1.  **Shortest Path:** Standard route based strictly on physical distance (meters).
2.  **Least Congested Path:** Route that avoids zones with high density. Zone congestion percentages ($D_z$) are applied as multipliers to path segment weights.
3.  **Accessible Route:** Excludes path segments marked with stairs or steep inclines.
4.  **Emergency Route:** Evacuation routing that guides fans to the nearest exit point while avoiding active incident coordinates.

---

## 7. Synchronization & Reconnect Protocol

1.  **Read-Through Cache:** Real-time state reads are served from Redis to optimize performance.
2.  **Write-Through Persistence:** All state changes are written to PostgreSQL/PostGIS. Redis caches are updated only after the database write succeeds, ensuring consistency.
3.  **WebSocket Reconnection Protocol:**
    - On reconnection, the client requests the latest state snapshot via HTTP (`GET /api/v1/twin/snapshot`).
    - The client then reconnects to the WebSocket channel and replays missed events based on a sequence ID, ensuring a smooth transition without data loss.

---

## 8. WebSocket Channel Registry

We define the following channels:
- **`ws://arenaos.com/ws/stadium`**: Overall system heartbeat.
- **`ws://arenaos.com/ws/crowd`**: Heatmap density updates.
- **`ws://arenaos.com/ws/volunteers`**: Live volunteer coordinates (restricted to operators).
- **`ws://arenaos.com/ws/incidents`**: Real-time safety logs.

### Payload Schema (JSON Structure)
```json
{
  "event": "CrowdDensityUpdated",
  "sequence_id": 10582,
  "timestamp": "2026-07-07T07:15:00Z",
  "data": {
    "zone_id": "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
    "density_percentage": 78.50,
    "occupancy_count": 11775,
    "risk_score": 78.50
  }
}
```

---

## 9. Performance & Failure Recovery

- **Message Batching:** Dynamic telemetry updates (e.g. volunteer location movements) are aggregated and broadcast in batches every 500ms rather than sent as individual events.
- **Out-of-Order Recovery:** Message payloads include a monotonically increasing `sequence_id`. Clients reject messages with sequence IDs lower than the last processed ID, ensuring out-of-order events are ignored.
- **Database Failure Fallback:** If the PostgreSQL database becomes unavailable, the Digital Twin continues to update in-memory state in Redis and logs updates to a local disk file to prevent data loss.
