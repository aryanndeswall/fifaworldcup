# Architecture

**Analysis Date:** 2026-07-09

## Pattern Overview

**Overall:** Monorepo Workspace (pnpm monorepo) splitting concerns into a FastAPI backend and a Next.js frontend, integrated via REST APIs and real-time WebSockets.

**Key Characteristics:**
- **Decoupled Client-Server:** The Next.js 15 app router frontend communicates asynchronously with the FastAPI backend.
- **AI-Orchestrated Gateway:** Natural language inputs from stadium coordinators are transformed into structured database transactions and dispatches by the Gemini AI Gateway.
- **Event-Driven WebSockets:** Real-time crowd occupancy and telemetry updates are pushed from the backend simulation engine to the client via WebSockets.
- **Relational Spatial Store:** PostGIS handles spatial queries (stadium zones, proximity checks, wayfinding routes).

---

## Layers

### 1. Frontend Client Layer (Next.js 15)
- **Purpose:** Renders dashboard interfaces for stadium ops, volunteers, and fans.
- **Contains:** React 19 UI components, framer-motion animations, Zustand client stores, and TanStack React Query hooks.
- **Depends on:** REST endpoints and WebSocket protocols exposed by the backend API.
- **Used by:** End-user web browsers.

### 2. Backend API Route Layer (FastAPI)
- **Purpose:** Exposes HTTP and WebSocket endpoints to client applications, parsing incoming JSON and handling routing.
- **Contains:** Router modules (`app/api/v1/ai.py`, `app/api/v1/websocket.py`).
- **Depends on:** AI Gateway layer, DB Layer, and WebSocket connection manager.
- **Used by:** Next.js frontend and external clients.

### 3. AI Orchestration Layer (Gemini Gateway)
- **Purpose:** Acts as the cognitive middleware of the system. Translates natural language coordinator inputs into validated JSON command structures.
- **Contains:** `GeminiClient` (`app/ai/gemini/client.py`) and `GeminiGateway` (`app/ai/gemini/gateway.py`).
- **Depends on:** Official `google-genai` SDK and Pydantic models.
- **Used by:** FastAPI route controllers.

### 4. Simulation & Domain Engine (Digital Twin)
- **Purpose:** Model stadium entities, crowds, RFID turnstiles, and telemetry dispatches.
- **Contains:** Simulator loops, entities definitions, state registers (`app/digital_twin/`).
- **Depends on:** Redis cache state and DB connections.
- **Used by:** Backend background tasks and telemetry endpoints.

### 5. Data Access Layer (SQLAlchemy & Redis)
- **Purpose:** Handles connections, pooling, caching, and migrations for persistent storage.
- **Contains:** DB session pools (`app/db/session.py`) and Redis clients (`app/db/redis.py`).
- **Depends on:** Raw PostgreSQL/PostGIS and Redis TCP endpoints.
- **Used by:** Route handlers, simulation models, and gateway modules.

---

## Data Flow

### A. Spectator/Coordinator Natural Language Command Flow:
1. **Entry:** Coordinator submits a command (e.g. *"Dispatch medical to Gate B"*) via the Frontend Command interface.
2. **REST Trigger:** The Next.js client POSTs to backend route `/api/v1/ai/command`.
3. **AI Compilation:** The route handler forwards the command to `GeminiGateway.process_command()`.
4. **Structured Generation:** `GeminiGateway` uses the `google-genai` client to prompt `gemini-2.5-flash` with a strict Pydantic schema configuration.
5. **Guardrail Check:** `GeminiGateway._apply_guardrails()` validates that generated zone IDs and redirects are correct.
6. **Execution/Dispatch:** The generated structured response is stored/applied in the DB and broadcasted.
7. **Response:** A JSON structure detailing the dispatch and a human-readable broadcast message are returned to the client.

### B. Telemetry & Simulation Flow:
1. **Simulation Tick:** The digital twin simulator runs ticks updating crowd and gate occupancy values.
2. **Cache Write:** Simulator updates cache keys in Redis.
3. **Broadcasting:** Updates are pushed through the `ConnectionManager` to the specific subscription room (`crowd`, `stadium`, etc.).
4. **UI Stream:** Next.js components subscribed via WebSocket endpoints automatically re-render maps and status checks.

---

## Key Abstractions

**GeminiGateway (`app.ai.gemini.gateway.GeminiGateway`):**
- **Purpose:** Central coordinator for compiling prompts, invoking Gemini models, and validating returns.
- **Pattern:** Gateway/Facade pattern.

**ConnectionManager (`app.websocket.manager.ConnectionManager`):**
- **Purpose:** Tracks active WebSocket connections and handles room-based broadcasts (stadium channels).
- **Pattern:** Publish-Subscribe / Room manager pattern.

**ArenaOSError (`app.exceptions.base.ArenaOSError`):**
- **Purpose:** Base custom exception for all business logic and gateway errors. Allows routes to throw HTTP responses gracefully.
- **Pattern:** Centralized Error handler pattern.

---

## Entry Points

**FastAPI Main Entry (`apps/backend/app/main.py`):**
- **Triggers:** ASGI runner (Uvicorn).
- **Responsibilities:** Configures FastAPI app, mounts middleware, hooks exception handlers, binds routers, and establishes database liveness.

**Next.js Entry (`apps/frontend/src/app/page.tsx`):**
- **Triggers:** Next.js development server or built assets.
- **Responsibilities:** Renders the landing view and loads main layouts.

---

## Error Handling

- **Middleware Capture:** `RequestCorrelationMiddleware` and `RequestTimingMiddleware` wrap request boundaries.
- **Exception Handlers:** FastAPI exception handlers map `ArenaOSError` to specific JSON responses and format unhandled exceptions to prevent data leaking.
- **Fallback Simulation:** In the absence of `GEMINI_API_KEY`, the system falls back to mock schemas internally.

---

*Architecture analysis: 2026-07-09*
*Update after structural redesigns*
