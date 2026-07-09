# ArenaOS: System Integration & AI Orchestration Blueprint
## Complete System Integration Specifications

This document outlines the system integrations, end-to-end user flows, Digital Twin cache synchronization, WebSocket telemetry paths, security boundaries, and final folder layout trees for **ArenaOS**.

---

## 1. Complete System Architecture

### 1. Architecture
The integration model unifies clients, gateways, caches, databases, and third-party APIs:
- **Presentation Layer:** Next.js Fan App, Volunteer App, and Admin Dashboard.
- **API Gateway Layer:** FastAPI handles CORS, rate limiting, and HTTP routing.
- **Application Logic Layer:** Backend services orchestrate business models and the Gemini Gateway.
- **Digital Twin & Cache Layer:** Redis tracks real-time coordinates and occupancy.
- **Persistence Layer:** PostgreSQL with PostGIS handles spatial queries.
- **External Interfaces:** Mapbox GL JS renders terrain and Heatmap overlays.

### 2. Reasoning
We decouple data ingestion (telemetry) from consumption (dashboards) through an event-driven Redis Pub/Sub mesh. This ensures the backend handles thousands of concurrent socket frames without blocking PostgreSQL transactions.

### 3. Integration Strategy
- Use **uvicorn** as the ASGI server.
- Bind FastAPI dependency injection (`Depends`) to resolve database sessions and repositories.
- Broadcast state changes via a unified Redis channel broker.

### 4. Mermaid Diagram
```mermaid
graph TD
    User[Clients: Fan/Staff/Admin] -->|WebSocket / HTTP| FastAPI[FastAPI API Gateway]
    FastAPI -->|State Queries| Twin[Digital Twin Engine]
    FastAPI -->|LLM Requests| Gemini[Gemini Gateway]
    Twin -->|Publish Events| Redis[(Redis Pub/Sub)]
    Twin -->|Spatial DDL| Postgres[(PostgreSQL + PostGIS)]
    Redis -->|Broadcast| Clients[Mapbox / Clients]
```

### 5. Implementation Order
1. Setup PostgreSQL schema migrations.
2. Initialize Redis connection pools.
3. Configure the FastAPI gateway.
4. Integrate the WebSocket event mesh.

### 6. Risks
- Redis connection drops under heavy telemetry loads.

### 7. Mitigation
- Configure automatic retry pools with exponential backoff in `db/redis.py`.

---

## 2. End-to-End User Flows

### A. Crowd Congestion Flow

#### 1. Architecture
Handles queue buildups at perimeter turnstiles by routing fans to alternative gates.

#### 2. Reasoning
Crowd safety requires immediate response. Automatically updating path weights prevents bottlenecking before it poses a safety risk.

#### 3. Integration Strategy
- Gate turnstiles emit `FanEnteredGate` events.
- The `CrowdDensityEngine` recalculates occupancy.
- If density exceeds 85%, the `GeminiGateway` suggests detour routes.
- The operator approves the detour, updating Mapbox paths on client apps.

#### 4. Mermaid Diagram
```mermaid
sequenceDiagram
    Fan->>Gate: Tick Scan
    Gate->>Twin: Emit FanEnteredGate
    Twin->>Redis: Update density metric
    Redis->>Gemini: Suggest detour
    Gemini->>Admin: Display recommendation card
    Admin->>Twin: Approve redirect
    Twin->>Fan: Update Mapbox path
```

#### 5. Implementation Order
1. Build the turnstile scan telemetry collector.
2. Setup the density alert threshold triggers.
3. Create the route weight update service.

#### 6. Risks
- Delay in operator approval slows down redirection during active bottlenecks.

#### 7. Mitigation
- Implement auto-approval triggers for critical density thresholds (>95%).

---

### B. Medical Emergency Flow

#### 1. Architecture
Coordinates medical dispatches by tracking nearby staff coordinates.

#### 2. Reasoning
Minimizes response times during emergencies by matching tasks to the nearest qualified responder.

#### 3. Integration Strategy
- Volunteer reports an incident via the app.
- PostGIS queries the database for the nearest idle medical staff (`ST_DWithin`).
- The task is assigned, and walking directions are pushed to the responder's app.

#### 4. Mermaid Diagram
```mermaid
sequenceDiagram
    Staff->>Twin: Report Medical Incident
    Twin->>Postgres: Query nearest staff (ST_DWithin)
    Postgres-->>Twin: Return Staff ID #12
    Twin->>Staff12: Push Task Card & Map Directions
    Staff12->>Twin: Accept Task
```

#### 5. Implementation Order
1. Setup the PostGIS proximity query.
2. Build the task dispatch routing logic.
3. Create the mobile alert components.

#### 6. Risks
- Volunteer GPS location coordinates go offline inside concrete corridors.

#### 7. Mitigation
- Fall back to the last known location cached in Redis.

---

### C. Lost Child Flow

#### 1. Architecture
Registers reports, alerts staff, and tracks search zones.

#### 2. Reasoning
Ensures coordinated searches by automatically alerting nearby staff and monitoring search zones.

#### 3. Integration Strategy
- Operator logs the report via the dashboard.
- The AI Gateway categorizes the incident as critical.
- A geofenced alert is sent to all staff members within 200 meters of the last seen location.

#### 4. Mermaid Diagram
```mermaid
graph TD
    Report[Lost Child Report] --> AI[AI Gateway Categorization]
    AI --> Alert[Geofenced Alert to nearby staff]
    Alert --> Track[Track search status on Mapbox]
```

#### 5. Implementation Order
1. Build the dashboard intake form.
2. Setup the geofenced alert trigger.
3. Create the status tracking timeline.

#### 6. Risks
- Alert fatigue if non-security volunteers receive too many notifications.

#### 7. Mitigation
- Restrict lost child alerts to security staff, expanding to other volunteers only if unresolved after 5 minutes.

---

### D. Gate Closure Flow

#### 1. Architecture
Handles gate closures by updating routing weight parameters.

#### 2. Reasoning
Prevents fans from walking to closed gates by dynamically updating directions.

#### 3. Integration Strategy
- Security closes the gate, emitting a `GateClosed` event.
- The route engine marks the gate node as disabled.
- The app recalculates active fan routes and updates digital signage displays.

#### 4. Mermaid Diagram
```mermaid
sequenceDiagram
    Security->>Twin: Close Gate A
    Twin->>RouteEngine: Disable Gate A node
    RouteEngine->>Signage: Update displays to redirect fans
    RouteEngine->>Fan: Update active navigation paths
```

#### 5. Implementation Order
1. Build the gate status toggle endpoint.
2. Setup the route graph updater.
3. Create the digital signage update service.

#### 6. Risks
- Caching delays cause clients to display outdated gate status.

#### 7. Mitigation
- Bypass client caches for gate status checks, pulling directly from Redis.

---

## 3. Digital Twin Integration

### 1. Architecture
The Digital Twin acts as the central state coordinator, syncing data across the database, cache, and clients.

### 2. Reasoning
Ensures all clients (Admin, Fan, Staff) view identical stadium states by routing updates through a single coordinator.

### 3. Integration Strategy
- State changes are persisted to PostgreSQL.
- Updates are cached in Redis and broadcast via WebSockets.
- Clients consume updates to redraw Mapbox layers.

### 4. Mermaid Diagram
```mermaid
graph TD
    Twin[Digital Twin Coordinator] -->|Write| Postgres[(PostgreSQL)]
    Twin -->|Update Cache| Redis[(Redis)]
    Redis -->|WebSocket Broadcast| Client[Mapbox / UI Updates]
```

### 5. Implementation Order
1. Setup the database repositories.
2. Build the Redis cache updater.
3. Create the WebSocket broadcaster.

### 6. Risks
- Database write lag under high telemetry volume.

### 7. Mitigation
- Queue state writes in a Redis list and batch write to PostgreSQL.

---

## 4. AI Integration (Gemini Gateway)

### 1. Architecture
The `GeminiGateway` isolates AI operations, ensuring business logic doesn't call the Gemini API directly.

### 2. Reasoning
Centralizes prompt templates, API configurations, and validation guardrails in a single module.

### 3. Integration Strategy
- Core services call `gemini_gateway.process_command()`.
- The gateway compiles prompts, calls the Gemini API, and validates the returned JSON against Pydantic schemas.

### 4. Mermaid Diagram
```mermaid
graph TD
    Service[Service Layer] -->|Request| Gateway[Gemini Gateway]
    Gateway -->|Compile Prompt| Client[Gemini Client]
    Client -->|API Call| Gemini[Gemini API]
    Gemini -->|JSON Response| Gateway
    Gateway -->|Validate Pydantic| Service
```

### 5. Implementation Order
1. Build the `GeminiClient` wrapper.
2. Create the prompt templates.
3. Setup the Pydantic validation schemas.

### 6. Risks
- API latency or timeouts during peak hours.

### 7. Mitigation
- Implement a fallback cache for common operational commands and set a 3-second timeout limit.

---

## 5. WebSocket Integration

### 1. Architecture
FastAPI WebSocket endpoints route real-time telemetry updates to subscribed rooms.

### 2. Reasoning
Reduces server overhead by streaming updates only to clients subscribed to relevant stadium zones.

### 3. Integration Strategy
- Clients connect to `ws:///ws/stadium` and subscribe to specific channels (e.g., `crowd`, `incidents`).
- Redis Pub/Sub routes events to the WebSocket server, which broadcasts them to subscribed clients.

### 4. Mermaid Diagram
```mermaid
sequenceDiagram
    Client->>WS: Connect & Subscribe (Room: Gate_A)
    WS->>Redis: Subscribe to Gate_A channel
    Redis->>WS: Ingress tap event
    WS->>Client: Stream JSON telemetry
```

### 5. Implementation Order
1. Build the connection manager.
2. Setup the room subscription logic.
3. Create the Redis subscriber worker.

### 6. Risks
- Client socket disconnections under poor cellular coverage.

### 7. Mitigation
- Implement a client-side heartbeat loop and event replay buffer.

---

## 6. Frontend Synchronization

### 1. Architecture
Coordinates state updates across TanStack Query, WebSockets, and Zustand.

### 2. Reasoning
Prevents duplicate UI renders and handles offline states gracefully.

### 3. Integration Strategy
- Fetch initial state snapshots via TanStack Query.
- Listen for real-time updates over WebSockets and patch the Zustand store directly.

### 4. Mermaid Diagram
```mermaid
graph TD
    Query[TanStack Query Snapshot] --> Zustand[Zustand Store]
    WS[WebSocket Telemetry Event] -->|Direct Patch| Zustand
    Zustand --> UI[UI Render]
```

### 5. Implementation Order
1. Setup the Zustand stores.
2. Build the TanStack Query fetchers.
3. Create the WebSocket event listener hook.

### 6. Risks
- Race conditions between slow HTTP snapshots and fast WebSocket events.

### 7. Mitigation
- Include sequence timestamps in all events to discard older state updates.

---

## 7. Event Choreography

### 1. Architecture
Defines how events propagate across stadium systems.

### 2. Reasoning
Ensures decoupled, event-driven transitions across services.

### 3. Integration Strategy
- Services emit events to the Redis event mesh.
- Downstream services subscribe to relevant events (e.g. `CrowdDensityUpdated` triggers `RouteUpdated`).

### 4. Mermaid Diagram
```mermaid
graph TD
    Tap[FanEnteredGate] -->|Triggers| Ingress[CrowdDensityUpdated]
    Ingress -->|Triggers| Route[RouteUpdated]
    Route -->|Pushes| Alert[NotificationSent]
```

### 5. Implementation Order
1. Build the event schema contracts.
2. Setup the Redis Pub/Sub channels.
3. Create the event listener workers.

### 6. Risks
- Circular event loops (e.g., routing updates triggering further crowd movements indefinitely).

### 7. Mitigation
- Restrict route recalculations to 10-second intervals.

---

## 8. Cross-Service Communication

### 1. Architecture
Decouples services using asynchronous event communication.

### 2. Reasoning
Ensures the core platform remains available even if individual services (like notifications) experience delays.

### 3. Integration Strategy
- Use FastAPI `BackgroundTasks` for non-blocking operations.
- Persist high-priority messages in Redis to guarantee delivery.

### 4. Mermaid Diagram
```mermaid
graph TD
    API[API Router] -->|Sync Write| DB[(Postgres)]
    API -->|Async Task| Worker[FastAPI BackgroundTasks]
    Worker -->|Send| Push[Notification / SMS]
```

### 5. Implementation Order
1. Setup background task executors.
2. Build the email/SMS notifier interfaces.
3. Create the queue cleanup tasks.

### 6. Risks
- Background task memory leaks under heavy operational volumes.

### 7. Mitigation
- Offload heavy tasks to a separate Celery task queue worker.

---

## 9. Error Recovery

### 1. Architecture
Implements fallback strategies to handle system failures gracefully.

### 2. Reasoning
Guarantees stadium operations remain functional even during network or database outages.

### 3. Integration Strategy
- **Redis Outage:** Fall back to direct PostgreSQL queries.
- **Database Outage:** Queue writes in Redis and log locally.
- **Gemini Outage:** Fall back to heuristic rule-based routing.

### 4. Mermaid Diagram
```mermaid
graph TD
    Call[Gemini API Call] -->|Timeout / Fail| Fallback[Heuristic Rule Matcher]
    Fallback --> Action[Safe Action Plan]
```

### 5. Implementation Order
1. Build the database health check fallback logic.
2. Create the local logger.
3. Setup the heuristic rule matcher.

### 6. Risks
- Data discrepancies when syncing local logs back to the database.

### 7. Mitigation
- Apply clock-synchronized upserts based on UUID timestamps.

---

## 10. Performance Optimization

### 1. Architecture
Optimizes data flow to support 10,000 concurrent users.

### 2. Reasoning
Reduces bandwidth usage and server load during high-traffic matches.

### 3. Integration Strategy
- Cache static assets (like maps and ticket templates) in the client's browser.
- Batch and compress WebSocket coordinate updates (using gzip).

### 4. Mermaid Diagram
```mermaid
graph TD
    Server[Websockets Server] -->|Batch 500ms + Compress| Client[Fan App Mapbox]
```

### 5. Implementation Order
1. Setup client-side caching.
2. Build the coordinate batching engine.
3. Enable WebSocket compression.

### 6. Risks
- Visual lag on maps when coordinates are updated in batches.

### 7. Mitigation
- Use CSS interpolation to animate marker movements smoothly between coordinate points.

---

## 11. Security Integration

### 1. Architecture
Secures data access and validates inputs across all layers.

### 2. Reasoning
Protects spectator personal data and guards against unauthorized dashboard overrides.

### 3. Integration Strategy
- Validate JWT signatures on all requests.
- Enforce role-based scopes (e.g. `ops_admin`, `volunteer_staff`).
- Sanitize prompt inputs to prevent injection attacks.

### 4. Mermaid Diagram
```mermaid
graph TD
    Req[HTTP Request] -->|Validate JWT| RBAC{User Scope?}
    RBAC -->|ops_admin| Dashboard[Access Dashboard]
    RBAC -->|volunteer| Tasks[Access Tasks]
```

### 5. Implementation Order
1. Setup the JWT validator middleware.
2. Build the role scope checker.
3. Create the input sanitizer.

### 6. Risks
- Latency added by verifying tokens on every WebSocket message.

### 7. Mitigation
- Authenticate connection tickets once during the initial WebSocket handshake.

---

## 12. Observability

### 1. Architecture
Integrates logging and metrics to monitor system health.

### 2. Reasoning
Allows SRE teams to identify and debug bottlenecks in real-time.

### 3. Integration Strategy
- Log correlation IDs across all service layers.
- Expose Prometheus metrics (request counts, latency) via `/metrics`.

### 4. Mermaid Diagram
```mermaid
graph TD
    Log[Structured Logs] & Trace[Correlation ID] & Metric[Prometheus Metrics] --> Grafana[Grafana Dashboard]
```

### 5. Implementation Order
1. Setup structured logging configurations.
2. Integrate correlation ID tracking in middlewares.
3. Setup the Prometheus metrics exporter.

### 6. Risks
- Large log volumes filling up disk space.

### 7. Mitigation
- Set the default log level to `INFO` and configure log rotation.

---

## 13. Demo Mode (Operations Simulator)

### 1. Architecture
A built-in simulator that generates mock telemetry scenarios to test the platform.

### 2. Reasoning
Provides a reliable way to demonstrate the platform's features during the hackathon without requiring real sensors.

### 3. Integration Strategy
- Expose a `/api/v1/system/simulator/trigger` endpoint.
- Operators can trigger scenarios (e.g. medical emergency at Section 102) to generate simulated database logs and broadcast WebSocket events.

### 4. Mermaid Diagram
```mermaid
graph TD
    Trigger[Trigger Scenario A] --> Sim[Simulator Engine]
    Sim -->|Insert mock logs| DB[(Postgres)]
    Sim -->|Emit alerts| Redis[(Redis)]
    Redis -->|WebSocket| Dashboard[Map Updates Live]
```

### 5. Implementation Order
1. Build the simulator controller endpoints.
2. Setup the mock data generator.
3. Create the scenario triggers.

### 6. Risks
- Test data leaking into production databases.

### 7. Mitigation
- Restrict simulator endpoints to development and staging environments (`ENVIRONMENT=development`).

---

## 14. Integration Testing

### 1. Architecture
Automated test suite verifying integrations across all subsystems.

### 2. Reasoning
Ensures database migrations, AI parsers, and WebSocket managers work together cleanly.

### 3. Integration Strategy
- Run integration tests in CI/CD pipelines using Dockerized Postgres and Redis instances.
- Mock the Gemini API to avoid call costs.

### 4. Mermaid Diagram
```mermaid
graph TD
    Test[Pytest Suite] -->|Test | API[FastAPI Client]
    API --> MockDb[(Docker Postgres)]
    API --> MockGemini[Mock Gemini Client]
```

### 5. Implementation Order
1. Setup the testing environment.
2. Build the mock Gemini client.
3. Create the API and WebSocket integration tests.

### 6. Risks
- Slow test execution times delaying builds.

### 7. Mitigation
- Run database tests in parallel using transactions that roll back after each test completes.

---

## 15. Deployment Architecture

### 1. Architecture
Deploys frontend and backend services to scalable cloud providers.

### 2. Reasoning
Ensures fast deployments and high availability during the event.

### 3. Integration Strategy
- Deploy Next.js frontend to Vercel for fast edge rendering.
- Deploy FastAPI backend, PostgreSQL, and Redis to Railway.

### 4. Mermaid Diagram
```mermaid
graph TD
    Vercel[Vercel Edge] -->|Frontend| User
    Railway[Railway Cloud] -->|Backend / DB / Redis| Vercel
```

### 5. Implementation Order
1. Setup Railway and Vercel projects.
2. Configure environmental variables.
3. Build the automated deployment pipeline.

### 6. Risks
- Single points of failure if a cloud provider experiences an outage.

### 7. Mitigation
- Configure automatic server restarts and multi-region deployments.

---

## 16. Final Folder Structure

This is the consolidated project directory layout:

```
/arenaos (Monorepo Root)
├── package.json
├── pnpm-workspace.yaml
├── docker-compose.yml
├── .env.example
├── docs/                             # Architectural blueprints
│   ├── stadium_ops_architecture.md
│   ├── domain_and_db_architecture.md
│   ├── backend_architecture.md
│   ├── gemini_ai_architecture.md
│   ├── digital_twin_engine.md
│   ├── admin_command_center.md
│   └── volunteer_operations_platform.md
├── apps/
│   ├── backend/                      # FastAPI Python Application
│   │   ├── Dockerfile
│   │   ├── requirements.txt
│   │   ├── alembic.ini
│   │   ├── app/
│   │   │   ├── api/                  # presentation routers
│   │   │   ├── core/                 # settings, middlewares
│   │   │   ├── db/                   # postgres/redis session pools
│   │   │   ├── exceptions/           # custom exceptions
│   │   │   ├── models/               # SQLAlchemy models
│   │   │   ├── repositories/         # DB Repositories
│   │   │   ├── services/             # Domain logic
│   │   │   ├── schemas/              # Pydantic validation schemas
│   │   │   ├── ai/                   # Gemini API client / gateway
│   │   │   ├── digital_twin/         # State synchronization / simulators
│   │   │   └── websocket/            # Connection managers
│   │   └── tests/                    # Backend Pytest Suite
│   └── frontend/                     # Next.js 15 App
│       ├── Dockerfile
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           ├── app/                  # Route layouts
│           │   ├── (dashboard)/      # Admin dashboard views
│           │   ├── (fan)/            # Fan views
│           │   └── (volunteer)/      # Volunteer views
│           ├── components/           # Reusable UI primitives
│           ├── stores/               # Zustand state stores
│           └── lib/                  # Fetching helpers
```

---

## 17. Validation Checklist

✓ **Unified Monorepo:** Next.js and FastAPI projects integrated via pnpm workspaces.

✓ **Single Source of Truth:** All client updates coordinate through the Digital Twin engine.

✓ **Isolated AI Gateway:** Gemini API calls are managed purely by the `GeminiGateway` wrapper.

✓ **Event-Driven Real-time Updates:** Redis Pub/Sub channels broadcast telemetry updates to WebSockets.

✓ **Production & Hackathon Ready:** Built-in operations simulator enables reliable live demonstrations.
