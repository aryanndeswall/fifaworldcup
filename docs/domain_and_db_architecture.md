# ArenaOS: Domain Model & Database Architecture Blueprint
## FIFA World Cup 2026 Smart Stadium Digital Twin

This document compiles the domain modeling, bounded context boundaries, relational database schemas, spatial geometries (PostGIS), event models, state machines, and repository layers for **ArenaOS**, the Smart Stadium Operating System.

---

## 1. Domain Analysis & DDD Design

Under Domain Driven Design (DDD) principles, the ArenaOS ecosystem is partitioned into distinct domains to enforce clean separation of concerns:

1.  **Stadium Management (Core Domain):** Represents the physical structures (Stadium, Gates, Zones, Sections, Seats, Digital Signs, Devices, Medical Stations, Security Posts). This acts as the backbone of the Digital Twin.
2.  **Navigation & Spatial Routing (Core Domain):** Responsible for dynamic wayfinding calculations (Paths, Routes). Interacts with Stadium Management (weights) and Crowd Intelligence (congestion metrics).
3.  **Incident Management (Supporting Domain):** Registers hazards, scanner breakdowns, fire alarms, or medical alerts (Incidents). Handles triage.
4.  **Volunteer & Operations Coordination (Core Domain):** Dispatches and coordinates the workforce (Staff, Volunteers) and manages tasks (Tasks).
5.  **Crowd Intelligence (Core Domain):** Aggregates turnstile ticketing data and Wi-Fi densities (CrowdMetrics) to estimate zone congestion levels.
6.  **Notification & Signage System (Supporting Domain):** Handles event-driven broadcasts, SMS, mobile pushes, and updates digital display signage (Notifications, DigitalSign).
7.  **AI Command Center (Generic Domain):** Synthesizes multi-modal feeds into natural language commands, parsing text to structured actions.

### Core Domain Relationships
- **Stadium Management** contains all physical nodes and coordinates.
- **Incident Management** references specific stadium zones and geolocations, triggering **Volunteer Coordination** tasks when incidents are created.
- **Crowd Intelligence** measures occupancy inside stadium zones, outputting congestion data which is consumed by the **Navigation** engine to re-weigh routing edges.
- **Notification System** acts as the event-driven output interface for navigation redirects and active incident warnings.

---

## 2. Bounded Context Diagram

```mermaid
graph TD
    subgraph Stadium Management Context
        StadiumObj[Stadium] --> ZoneObj[Zone / Section]
        ZoneObj --> GateObj[Gate]
        ZoneObj --> AssetObj[Device / Sign / Post]
    end

    subgraph Crowd Intelligence Context
        Telemetry[Turnstile/Camera Log] --> Analytics[Density Evaluator]
        Analytics --> CrowdMetric[Crowd Metric]
    end

    subgraph Navigation Context
        GraphEngine[Dijkstra Graph Router] --> PathObj[Path Nodes]
        GraphEngine --> RouteObj[Spectator Route]
    end

    subgraph Incident & Workforce Context
        IncidentObj[Incident] --> TaskObj[Volunteer Task]
        TaskObj --> StaffObj[Staff / Volunteer]
    end

    subgraph Notification Context
        EventBroker[Event Mesh] --> PushService[Mobile Push / SMS]
        EventBroker --> SignageCtrl[Digital Sign Controller]
    end

    CrowdMetric -.->|Congestion Weight Updates| GraphEngine
    IncidentObj -.->|Triggers Dispatch| TaskObj
    RouteObj -.->|Triggers Redirect Notification| EventBroker
```

---

## 3. Core Entities

We model the entities below. Every entity uses **UUIDv4** primary keys, includes `created_at` and `updated_at` timestamps, audit track fields, and supports soft deletion (`is_deleted`).

### A. Stadium / Venue
*   **Purpose:** The root physical venue hosting the event.
*   **Attributes:** `id` (UUID), `name` (String), `city` (String), `capacity` (Integer), `boundary` (Polygon - PostGIS).
*   **Relationships:** Has many Zones, Gates, Staff.
*   **Lifecycle:** Long-lived.
*   **Ownership:** Operations Team.

### B. Gate
*   **Purpose:** Access control points at the stadium perimeter.
*   **Attributes:** `id` (UUID), `name` (String), `stadium_id` (UUID), `location` (Point - PostGIS), `status` (Enum: open, closed, restricted), `capacity_rate` (Integer/min).
*   **Relationships:** Belongs to Stadium. Has many Fans (scanned).
*   **Lifecycle:** Open/Closed dynamically during match days.
*   **Ownership:** Security & Gates Team.

### C. Zone
*   **Purpose:** Spatial subdivision of the stadium (Concessions, Plazas, Transit Nodes).
*   **Attributes:** `id` (UUID), `name` (String), `type` (Enum: concession, plaza, transit, seating), `boundary` (Polygon - PostGIS), `max_capacity` (Integer).
*   **Relationships:** Belongs to Stadium. Contains sections.
*   **Lifecycle:** Dynamic occupancy counts.
*   **Ownership:** Operations Team.

### D. Section
*   **Purpose:** Seating blocks inside the stadium.
*   **Attributes:** `id` (UUID), `name` (String), `zone_id` (UUID), `capacity` (Integer).
*   **Relationships:** Belongs to Zone. Contains Seats.
*   **Lifecycle:** Static.
*   **Ownership:** Ticketing Team.

### E. Seat
*   **Purpose:** Specific seat assignment for fans.
*   **Attributes:** `id` (UUID), `section_id` (UUID), `row_identifier` (String), `seat_number` (String), `status` (Enum: vacant, occupied).
*   **Relationships:** Belongs to Section.
*   **Lifecycle:** Static.
*   **Ownership:** Ticketing Team.

### F. StaffMember / Volunteer
*   **Purpose:** The physical workforce deployed to run operations.
*   **Attributes:** `id` (UUID), `name` (String), `role` (Enum: medical, security, volunteer, admin), `status` (Enum: idle, busy, offline), `current_location` (Point - PostGIS).
*   **Relationships:** Assigned to Tasks. Belongs to Stadium.
*   **Lifecycle:** Shifts change. Status updates dynamically based on tasks.
*   **Ownership:** Volunteer Managers.

### G. Fan
*   **Purpose:** Spectator ticket holders navigating the venue.
*   **Attributes:** `id` (UUID), `ticket_code` (String), `seat_id` (UUID), `current_location` (Point - PostGIS), `accessibility_req` (Boolean).
*   **Relationships:** Assigned to Seat.
*   **Lifecycle:** Active only during matches.
*   **Ownership:** Ticketing & Fans Experience Team.

### H. Incident
*   **Purpose:** Active hazards, failures, or emergencies requiring response.
*   **Attributes:** `id` (UUID), `title` (String), `description` (Text), `severity` (Enum: low, medium, high, critical), `status` (Enum: reported, dispatching, active, resolved), `location` (Point - PostGIS), `reporter_id` (UUID).
*   **Relationships:** Spawns Tasks. Associated with a Zone.
*   **Lifecycle:** Reported -> Dispatching -> Active -> Resolved.
*   **Ownership:** Operations & Safety Team.

### I. Task
*   **Purpose:** Actionable task dispatched to a volunteer to resolve an incident.
*   **Attributes:** `id` (UUID), `incident_id` (UUID), `staff_member_id` (UUID), `status` (Enum: pending, active, completed, failed), `assigned_at` (Timestamp), `completed_at` (Timestamp).
*   **Relationships:** Belongs to Incident and StaffMember.
*   **Lifecycle:** Pending -> Active -> Completed/Failed.
*   **Ownership:** Operations Center Dispatcher.

### J. Device / DigitalSign
*   **Purpose:** Digital signs and turnstiles deployed inside the stadium.
*   **Attributes:** `id` (UUID), `name` (String), `type` (Enum: digital_sign, rfid_turnstile), `status` (Enum: online, offline, error), `location` (Point - PostGIS), `current_content` (Text - for signs).
*   **Relationships:** Belongs to Stadium Zone.
*   **Lifecycle:** Managed via IoT health checks.
*   **Ownership:** IT Operations Team.

---

## 4. Entity Relationship (ER) Diagram

```mermaid
erDiagram
    STADIUM ||--o{ STADIUM_ZONE : contains
    STADIUM_ZONE ||--o{ SECTION : contains
    SECTION ||--o{ SEAT : contains
    STADIUM_ZONE ||--o{ GATE : has
    STADIUM_ZONE ||--o{ DEVICE : has
    STADIUM_ZONE ||--o{ INCIDENT : contains

    FAN }o--|| SEAT : assigned_to
    STAFF_MEMBER ||--o{ TASK_ASSIGNMENT : performs
    INCIDENT ||--o{ TASK_ASSIGNMENT : triggers

    STADIUM_ZONE ||--o{ CROWD_METRIC : measures
    INCIDENT ||--o{ NOTIFICATION : triggers
```

---

## 5. PostgreSQL Schema DDL

Below is the production-ready DDL syntax, optimized with PostGIS geographical schemas, UUID defaults, index bounds, and audit parameters.

```sql
-- Enable PostGIS extension and UUID generating functions
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Define Enums
CREATE TYPE gate_status AS ENUM ('open', 'closed', 'restricted');
CREATE TYPE zone_type AS ENUM ('gate', 'section', 'concession', 'transit', 'parking', 'medical', 'security');
CREATE TYPE staff_role AS ENUM ('medical', 'security', 'volunteer', 'ops');
CREATE TYPE staff_status AS ENUM ('idle', 'busy', 'offline');
CREATE TYPE incident_severity AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE incident_status AS ENUM ('reported', 'dispatching', 'active', 'resolved');
CREATE TYPE task_status AS ENUM ('pending', 'active', 'completed', 'failed');
CREATE TYPE device_type AS ENUM ('digital_sign', 'rfid_turnstile', 'wifi_ap');
CREATE TYPE device_status AS ENUM ('online', 'offline', 'error');

-- 1. Stadium Table
CREATE TABLE stadium (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    city VARCHAR(255) NOT NULL,
    capacity INTEGER NOT NULL,
    boundary GEOMETRY(Polygon, 4326), -- PostGIS Spatial Polygon representation
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    created_by VARCHAR(100),
    updated_by VARCHAR(100),
    is_deleted BOOLEAN DEFAULT FALSE NOT NULL
);

-- 2. Stadium Zone Table
CREATE TABLE stadium_zone (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    stadium_id UUID REFERENCES stadium(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(255) NOT NULL,
    type zone_type NOT NULL,
    boundary GEOMETRY(Polygon, 4326),
    max_capacity INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE NOT NULL
);

-- 3. Gate Table
CREATE TABLE gate (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    stadium_id UUID REFERENCES stadium(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(255) NOT NULL,
    location GEOMETRY(Point, 4326) NOT NULL,
    status gate_status DEFAULT 'open' NOT NULL,
    capacity_rate INTEGER DEFAULT 120 NOT NULL, -- Spectators per minute
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE NOT NULL
);

-- 4. Section Table
CREATE TABLE section (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    zone_id UUID REFERENCES stadium_zone(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(100) NOT NULL,
    capacity INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE NOT NULL
);

-- 5. Seat Table
CREATE TABLE seat (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    section_id UUID REFERENCES section(id) ON DELETE CASCADE NOT NULL,
    row_identifier VARCHAR(10) NOT NULL,
    seat_number VARCHAR(10) NOT NULL,
    is_occupied BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 6. Staff Member Table
CREATE TABLE staff_member (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    role staff_role NOT NULL,
    status staff_status DEFAULT 'offline' NOT NULL,
    current_location GEOMETRY(Point, 4326),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE NOT NULL
);

-- 7. Fan Table
CREATE TABLE fan (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_code VARCHAR(100) UNIQUE NOT NULL,
    seat_id UUID REFERENCES seat(id),
    current_location GEOMETRY(Point, 4326),
    accessibility_req BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE NOT NULL
);

-- 8. Incident Table
CREATE TABLE incident (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    zone_id UUID REFERENCES stadium_zone(id) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    severity incident_severity DEFAULT 'medium' NOT NULL,
    status incident_status DEFAULT 'reported' NOT NULL,
    location GEOMETRY(Point, 4326) NOT NULL,
    reported_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    resolved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE NOT NULL
);

-- 9. Task Assignment Table
CREATE TABLE task_assignment (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    incident_id UUID REFERENCES incident(id) ON DELETE CASCADE NOT NULL,
    staff_member_id UUID REFERENCES staff_member(id) ON DELETE CASCADE NOT NULL,
    status task_status DEFAULT 'pending' NOT NULL,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 10. Device Table (Digital Signs / Turnstiles)
CREATE TABLE device (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    zone_id UUID REFERENCES stadium_zone(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(255) NOT NULL,
    type device_type NOT NULL,
    status device_status DEFAULT 'online' NOT NULL,
    location GEOMETRY(Point, 4326) NOT NULL,
    current_content TEXT, -- Loaded dynamic content if digital sign
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE NOT NULL
);

-- 11. Crowd Metric Table
CREATE TABLE crowd_metric (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    zone_id UUID REFERENCES stadium_zone(id) ON DELETE CASCADE NOT NULL,
    occupancy_count INTEGER NOT NULL,
    density_percentage NUMERIC(5,2) NOT NULL, -- Occupancy / capacity percentage
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 12. Notification Table
CREATE TABLE notification (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    target_type VARCHAR(50) NOT NULL, -- 'fan', 'staff', 'digital_sign'
    target_id UUID NOT NULL, -- UUID of targeted entity
    message TEXT NOT NULL,
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);
```

---

## 6. PostGIS Design & Spatial Operations

PostGIS allows ArenaOS to run geographical calculations directly inside the database.

### Geometry vs. Geography
- **Geometry (Flat coordinate system):** Best for localized stadium structures (e.g. mapping coordinates using a flat Cartesian plane metric). It runs calculations much faster.
- **Geography (Spherical coordinate system):** Uses standard ellipsoidal models (WGS84 - EPSG 4326). It is required when calculating accurate real-world distances (e.g. GPS locations of fans/staff walking outside the venue).
- **Selection:** We use **Geometry with SRID 4326** for boundary mapping because stadium structures operate on micro-distances (meters) where ellipsoidal distortion is negligible, and spatial index searches are highly optimized.

### Spatial Indexes
All spatial coordinate fields (`location`, `boundary`) are indexed using the **GIST (Generalized Search Tree)** format. GIST indices represent geometries using bounding boxes, accelerating overlapping and proximity queries:
```sql
CREATE INDEX idx_stadium_boundary ON stadium USING GIST (boundary);
CREATE INDEX idx_zone_boundary ON stadium_zone USING GIST (boundary);
CREATE INDEX idx_gate_location ON gate USING GIST (location);
CREATE INDEX idx_incident_location ON incident USING GIST (location);
CREATE INDEX idx_staff_location ON staff_member USING GIST (current_location);
```

### Sample Spatial Queries

#### Query 1: Find all active security/medical volunteers within 100 meters of a specific medical incident
```sql
SELECT id, name, role, ST_Distance(current_location, ST_GeomFromText('POINT(-96.8109 32.7465)', 4326)) AS distance_meters
FROM staff_member
WHERE role IN ('medical', 'security')
  AND status = 'idle'
  AND is_deleted = FALSE
  AND ST_DWithin(current_location, ST_GeomFromText('POINT(-96.8109 32.7465)', 4326), 100);
```

#### Query 2: Geofencing - Find which stadium zone a fan is currently standing inside
```sql
SELECT id, name, type
FROM stadium_zone
WHERE ST_Contains(boundary, ST_GeomFromText('POINT(-96.8118 32.7468)', 4326))
  AND is_deleted = FALSE;
```

---

## 7. Database Indexing Strategy

To support high-throughput real-time lookups and analytics, we configure the following non-spatial indexes:

| Target Table | Columns Indexed | Index Type | Business / AI Rationale |
| :--- | :--- | :--- | :--- |
| `stadium_zone` | `stadium_id`, `type` | B-Tree | Speeds up zone filtering by type (e.g. concessions) per stadium. |
| `incident` | `status`, `severity` | B-Tree | Essential for real-time dispatch dashboard sorting. |
| `task_assignment`| `incident_id`, `staff_member_id` | B-Tree | Optimizes validation lookups when assigning volunteers to tasks. |
| `fan` | `ticket_code` | B-Tree Unique | Rapid verification at gate check-ins. |
| `crowd_metric` | `zone_id`, `recorded_at` | B-Tree | Speeds up analytics aggregation queries for crowd forecasts. |

---

## 8. Event Model & Event Flow

ArenaOS operates on an event-driven architecture. The core domain events are:

```mermaid
graph TD
    FanTap[FanEnteredGate] -->|Triggers Ingress Audit| Analytics[CrowdDensityUpdated]
    IncidentRep[IncidentReported] -->|Triggers AI Router| Dispatch[VolunteerAssigned]
    Dispatch -->|Active Task| RouteUp[RouteUpdated]
    RouteUp -->|Pushed to User| Push[NotificationSent]
    IncidentRes[IncidentResolved] -->|Closes Task| GateCtrl[GateClosed]
```

---

## 9. State Machines

### Incident Lifecycle State Machine
```mermaid
stateDiagram-v2
    [*] --> Reported : Fan/Staff Report
    Reported --> Dispatching : AI Dispatch Coordinator Assigned
    Dispatching --> Active : Responder Arrived at Location
    Active --> Resolved : Incident Resolved
    Resolved --> [*]
```

### Volunteer Task State Machine
```mermaid
stateDiagram-v2
    [*] --> Pending : Task Assigned to Staff
    Pending --> Active : Staff Accepted & Commenced Walking
    Active --> Completed : Responder Cleared Checklist
    Active --> Failed : Timeout / Responder Rejected Task
    Completed --> [*]
    Failed --> Pending : Re-assigned to backup staff
```

### Gate State Machine
```mermaid
stateDiagram-v2
    [*] --> Open : Game Day Commenced
    Open --> Restricted : Density Exceeded 85% (Slow Ingress)
    Restricted --> Closed : Scanner Failure / Structural Emergency
    Closed --> Open : Issue Resolved
```

---

## 10. Repository Layer Design

Data interactions are isolated through the Repository pattern (loose coupling, SOLID principles):

1.  **StadiumRepository:** Loads stadium dimensions, boundary parameters, and physical layout structures.
2.  **GateRepository:** Manages gate status (open/closed) and logs ingress scan rates.
3.  **IncidentRepository:** Handles CRUD operations for incidents and fetches spatial queries to locate active hazards.
4.  **TaskRepository:** Manages assignment logic and state transitions for volunteer dispatches.
5.  **CrowdRepository:** Inserts telemetry records and queries time-series statistics for congestion forecasting.

---

## 11. Sample Seed Data

### Stadium Seed
```sql
INSERT INTO stadium (id, name, city, capacity, boundary) VALUES
('550e8400-e29b-41d4-a716-446655440000', 'AT&T Stadium', 'Dallas', 80000, 
 ST_GeomFromText('POLYGON((-96.814 32.749, -96.808 32.749, -96.808 32.744, -96.814 32.744, -96.814 32.749))', 4326));
```

### Zones & Gates Seed
```sql
INSERT INTO stadium_zone (id, stadium_id, name, type, boundary, max_capacity) VALUES
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '550e8400-e29b-41d4-a716-446655440000', 'North Plaza Ingress', 'gate', 
 ST_GeomFromText('POLYGON((-96.812 32.748, -96.810 32.748, -96.810 32.746, -96.812 32.746, -96.812 32.748))', 4326), 15000);

INSERT INTO gate (id, stadium_id, name, location, status, capacity_rate) VALUES
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', '550e8400-e29b-41d4-a716-446655440000', 'Gate A (North)', 
 ST_GeomFromText('POINT(-96.8115 32.7479)', 4326), 'open', 120);
```

### Staff & Volunteers Seed
```sql
INSERT INTO staff_member (id, name, role, status, current_location) VALUES
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33', 'Sarah Connor', 'security', 'idle', ST_GeomFromText('POINT(-96.8115 32.7479)', 4326)),
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380a44', 'John Doe', 'medical', 'idle', ST_GeomFromText('POINT(-96.8118 32.7468)', 4326));
```

---

## 12. Migration Strategy (Alembic)

1.  **Baseline Initialization:** We create our migrations locally within the Docker container to ensure all Python paths resolve correctly.
2.  **Schema Versioning:** Every database modification must be written as a versioned migration script under `/alembic/versions`. Direct DDL modifications on the database are strictly forbidden.
3.  **Alembic Rollback:** Every migration script must define both `upgrade()` and `downgrade()` parameters to support clean rollbacks.

---

## 13. Scalability Considerations

1.  **Table Partitioning:** `crowd_metric` tables are partitioned by day (`recorded_at`). Since match events generate millions of turnstile logs over short periods, partitioning ensures queries for the current match day remain fast.
2.  **Connection Pooling:** We configure pgBouncer in front of PostgreSQL to handle high-concurrency connections from serverless application workers.
3.  **Caching Layers:** Dynamic entity states (e.g. active incidents and live volunteer locations) are cached directly in Redis to avoid hitting the database for real-time map updates.
