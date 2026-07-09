# ArenaOS: Backend Architecture & Core Services Blueprint
## Production-Grade Backend System Context

This document presents the layered architecture, folder structures, API designs, dependency injection models, structured logging strategies, exception hierarchies, WebSocket manager structures, background tasks, testing, and AI integration boundaries for **ArenaOS**.

---

## 1. Backend Folder Structure

We organize the Python application under a **feature-first + layered structure** to optimize code readability and scalability:

```
app/
├── api/                    # Presentation Layer (HTTP routers and WS endpoints)
│   ├── v1/                 # Versioned API routes
│   │   ├── auth.py         # Clerk JWT validation boundary
│   │   ├── incidents.py    # Incident logs and dispatches
│   │   ├── navigation.py   # Path and routing requests
│   │   └── system.py       # Operations statistics
│   └── deps.py             # Global dependency injection handlers
├── core/                   # Infrastructure Layer (Global settings & cross-cutting concerns)
│   ├── config.py           # Settings and validation
│   ├── middleware.py       # Timing, Correlation ID, and Audit logs
│   └── security.py         # Clerk JWT decode helper
├── db/                     # Infrastructure Layer (Database configurations)
│   ├── session.py          # SQLAlchemy Session setup
│   └── redis.py            # Redis client pools
├── exceptions/             # Domain Layer (System base exception structures)
│   ├── base.py             # Root exception classes
│   └── handlers.py         # FastAPI exception routers
├── models/                 # Domain Layer (SQLAlchemy database models)
│   ├── base.py             # Model metadata class
│   ├── stadium.py          # Physical Digital Twin structures
│   ├── staff.py            # Volunteer workforce representation
│   └── incident.py         # Incident logs schema
├── repositories/           # Infrastructure Layer (SQLAlchemy database CRUD repositories)
│   ├── base.py             # Abstract base repository class
│   ├── incident.py         # Incident DB lookups
│   └── staff.py            # Staff location updates
├── services/               # Application Layer (Core business rules logic boundary)
│   ├── incident.py         # Incident workflows and volunteer dispatch allocations
│   ├── navigation.py       # Congestion-aware pathfinding Dijkstra engines
│   └── twin.py             # Digital Twin telemetry synchronizer
├── schemas/                # Application Layer (Pydantic input/output validation schemas)
│   ├── incident.py
│   └── staff.py
├── websocket/              # Presentation Layer (Real-time synchronization engine)
│   └── manager.py          # Thread-safe WebSocket connection pool manager
└── events/                 # Application Layer (Event publishers and subscribers)
    ├── base.py             # Event interface definitions
    └── handlers.py         # Event listeners
```

---

## 2. Layered Architecture

```mermaid
graph TD
    subgraph Presentation Layer
        Router[FastAPI Routers]
        WebSocket[WebSocket Endpoints]
    end

    subgraph Application Layer
        Service[Core Services]
        Pydantic[Pydantic Validators]
        Events[Event Broker]
    end

    subgraph Domain Layer
        Entity[SQLAlchemy Models]
        Exceptions[Base Exceptions]
    end

    subgraph Infrastructure Layer
        Repository[SQLAlchemy Repositories]
        PostgreSQL[(PostgreSQL + PostGIS)]
        Redis[(Redis Cache)]
    end

    Router & WebSocket --> Service
    Service --> Repository
    Service --> Pydantic
    Service --> Exceptions
    Repository --> Entity
    Repository --> PostgreSQL & Redis
```

---

## 3. API Organization

Endpoints are versioned and separated by domain:

- **`/health` / `/readiness` / `/liveness`:** System monitoring hooks.
- **`/api/v1/auth`:** Authentication triggers.
- **`/api/v1/incidents`:** Incident reporting and triage logs.
- **`/api/v1/navigation`:** Dynamic spectator wayfinding route calculations.
- **`/api/v1/tasks`:** Workforce assignment checklists.
- **`/api/v1/volunteers`:** Staff status trackers.
- **`/api/v1/fans`:** Fan ingress gate registrations.
- **`/api/v1/system`:** Operations logs.

---

## 4. Repository Layer Design

Repositories encapsulate database actions to isolate the core services from SQLAlchemy queries:

1.  **IncidentRepository:** Coordinates CRUD operations for safety alarms and spatial boundary queries.
2.  **VolunteerRepository:** Handles status tracking (busy/idle) and nearby GPS proximity queries.
3.  **GateRepository:** Manages gate status (open/closed) and logs entry rates.
4.  **CrowdRepository:** Inserts turnstile metrics and aggregates congestion averages.
5.  **TaskRepository:** Resolves task assignments.
6.  **NotificationRepository:** Stores delivery audits.

---

## 5. Service Layer Design

Services encapsulate business logic, orchestrating repositories and emitting events:

- **IncidentService:** 
  - *Inputs:* Incident reporting parameters, location.
  - *Outputs:* Registered incident entity details.
  - *Dependencies:* IncidentRepository, TaskRepository, VolunteerRepository.
- **NavigationService:**
  - *Inputs:* Origin location, destination section, accessibility flags.
  - *Outputs:* Shortest route path coordinates and steps.
  - *Dependencies:* StadiumRepository, CrowdRepository (weights).
- **VolunteerService:**
  - *Inputs:* Dispatch parameters, target incident coordinates.
  - *Outputs:* Structured task allocation details.
  - *Dependencies:* VolunteerRepository, NotificationService.
- **DigitalTwinService:**
  - *Inputs:* IoT telemetry packet.
  - *Outputs:* Updated physical entity states.
  - *Dependencies:* GateRepository, CrowdRepository.

---

## 6. Dependency Injection Strategy

We use FastAPI's native `Depends` system to inject database sessions, repositories, and services. This decouples our business logic and simplifies unit testing with mock services.

```python
# Example: Injecting dependencies in the router
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.repositories.incident import IncidentRepository
from app.services.incident import IncidentService

router = APIRouter()

def get_incident_repository(db: Session = Depends(get_db)) -> IncidentRepository:
    return IncidentRepository(db)

def get_incident_service(
    repo: IncidentRepository = Depends(get_incident_repository)
) -> IncidentService:
    return IncidentService(repo)

@router.post("/incidents")
def create_incident(
    payload: IncidentSchema, 
    service: IncidentService = Depends(get_incident_service)
):
    return service.register_incident(payload)
```

---

## 7. Configuration Management

Configurations are managed via a centralized class utilizing `pydantic-settings` to load and validate variables from the environment:

```python
import os
from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    PROJECT_NAME: str = "ArenaOS"
    API_V1_STR: str = "/api/v1"
    
    # Database Config
    DATABASE_URL: str
    REDIS_URL: str
    
    # Security
    CLERK_JWT_ISSUER: str
    CLERK_AUDIENCE: str
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
```

---

## 8. Logging Strategy

We implement structured logging with correlation IDs passed in headers (e.g. `X-Request-ID`), allowing us to trace log statements across services:

```python
import structlog
import uuid

# Configure structlog
structlog.configure(
    processors=[
        structlog.processors.TimeStamps(fmt="iso"),
        structlog.processors.add_log_level,
        structlog.processors.JSONRenderer() # Output JSON in production
    ]
)
logger = structlog.get_logger("ArenaOS")

# Logging example
logger.info(
    "Volunteer dispatch triggered", 
    request_id=str(uuid.uuid4()), 
    volunteer_id="vol_123", 
    incident_id="inc_456"
)
```

---

## 9. Exception Handling

```mermaid
graph TD
    Exception[Exception] --> BaseError[ArenaOSError]
    BaseError --> ValidationError[ValidationError]
    BaseError --> DatabaseError[DatabaseError]
    BaseError --> AuthError[AuthenticationError]
    BaseError --> BusinessError[BusinessError]
```

Global handlers capture these structured errors and map them to consistent JSON responses:
- `ValidationError` -> HTTP 422 Unprocessable Entity
- `AuthenticationError` -> HTTP 401 Unauthorized
- `DatabaseError` / `BusinessError` -> HTTP 400 Bad Request

---

## 10. Middleware Chain

FastAPI executes requests through this middleware order:

```
Request 
  ↓
1. RequestIDMiddleware (Sets X-Request-ID header)
  ↓
2. CORSMiddleware (Controls origins)
  ↓
3. RateLimitingMiddleware (Limits client request volume)
  ↓
4. ExceptionInterceptor (Catch-all global safety handler)
  ↓
5. RequestTimingMiddleware (Logs duration of method)
  ↓
FastAPI Router
```

---

## 11. WebSocket Connection Manager

A thread-safe Connection Manager handles active client sockets:

```mermaid
sequenceDiagram
    autonumber
    participant FanClient as Fan Mobile App
    participant Manager as WebSocket Manager
    participant EventBus as Event Mesh (Redis Pub/Sub)

    FanClient->>Manager: ws://connect
    Manager->>Manager: Validate connection
    Manager-->>FanClient: Connection Accepted (Assigned to Room: Section_102)
    EventBus->>Manager: Broadcast: Crowd Update
    Manager->>FanClient: Push JSON telemetry data
```

---

## 12. Event Architecture

We use a Publish-Subscribe model over a Redis event mesh for internal notifications:

```mermaid
graph TD
    Publisher[IncidentService] -->|Emits IncidentCreatedEvent| RedisPub[Redis Pub/Sub Channel]
    RedisPub -->|Delivers Event| Subscriber1[NotificationService]
    RedisPub -->|Delivers Event| Subscriber2[WebSocketManager]
```

---

## 13. Background Jobs

Asynchronous task execution is offloaded to background workers (using Celery or FastAPI's `BackgroundTasks`) to keep the main thread unblocked:
- **Notification Delivery:** Sends push alerts and SMS to fans.
- **AI Processing:** Resolves LangGraph planning loops.
- **Route Recalculation:** Re-weighs spatial graphs when density fluctuations are recorded.
- **Cleanup Jobs:** Archives expired temporary locations.

---

## 14. Security Architecture

1.  **JWT Validation:** Clerk public keys are cached locally to verify user identity signatures.
2.  **Role-Based Access Control (RBAC):** Permissions are enforced via scopes extracted from the JWT:
    - `ops:write` (System operators only)
    - `volunteer:read` (Staff tasks)
    - `fan:read` (Wayfinding paths)
3.  **API Rate Limiting:** Enforced via Redis token bucket strategies.
4.  **AI Prompt Validation:** String sanitization filters prevent prompt injections in the AI command bar.

---

## 15. Health Monitoring

- **`/health`:** Aggregated overall status.
- **`/readiness`:** Verifies third-party connections (Postgres, Redis). Returns 503 if down.
- **`/liveness`:** Returns 200 OK to confirm the FastAPI process is active.
- **`/metrics`:** Exposes Prometheus-compatible monitoring metrics (request counts, latency).

---

## 16. Testing Strategy

1.  **Unit Tests:** Tests individual components (e.g. Dijkstra routing algorithm calculations) in isolation with mock data.
2.  **Integration Tests:** Validates database operations by running queries against a temporary Dockerized Postgres instance.
3.  **API Tests:** Tests API endpoints directly using FastAPI's `TestClient` to verify schema validation and response codes.

---

## 17. Future AI Integration (LangGraph Extension Points)

ArenaOS is designed to support future AI features without requiring backend refactoring:

1.  **LangGraph State Models:** Feature services can expose action functions (e.g., `dispatch_staff_action`) as standard LangGraph tools.
2.  **Vector Store Interfaces:** The RAG pipeline abstracts the vector database behind a standard search repository interface. The service queries this interface without needing to know if the database is Pinecone or pgvector.
