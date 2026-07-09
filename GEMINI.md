<!-- GSD:project-start source:PROJECT.md -->
## Project

**ArenaOS — Smart Stadium Operating System**

**Core Value:** A unified, real-time command dashboard that uses Gemini AI to translate natural language coordinator requests into structured, validated incidents and crowd redirection actions, synchronized instantly across stadium screens.

---
<!-- GSD:project-end -->

<!-- GSD:stack-start source:codebase/STACK.md -->
## Technology Stack

## Languages
- **TypeScript 5.4.5** - Next.js frontend UI logic, state management, and type contracts.
- **Python 3.12** - FastAPI backend REST/WebSocket endpoints, simulation engine, and AI gateway logic.
- **SQL / PLpgSQL** - Relational query structures and PostGIS spatial indexing.
- **JavaScript** - Frontend configuration files and build tooling.
## Runtime
- **Node.js >= 18.0.0** (Current local execution: Node.js 22.20.0)
- **Python >= 3.12.0**
- **Docker & Docker Compose** (For orchestrating Postgres/PostGIS, Redis, Frontend, and Backend containers)
- **pnpm >= 9.0.0** - Monorepo workspace orchestration (`pnpm-workspace.yaml` and `pnpm-lock.yaml` present).
- **pip** (via virtualenv in `apps/backend/.venv`) - Backend dependencies.
## Frameworks
- **Next.js 15.0.0-rc.1** (React 19.0.0-rc.0) - Frontend fan interface, volunteer checklist dispatcher, and command map.
- **FastAPI 0.111.0** - Backend REST API and WebSockets server.
- **pytest 8.2.2** (with `pytest-mock`) - Backend unit and integration test suite.
- **tailwindcss 3.4.4** - Utility-first CSS styling on the frontend.
- **postcss 8.4.38** / **autoprefixer 10.4.19** - Frontend styling build pipeline.
- **alembic 1.13.1** - Database schema migrations.
- **uvicorn 0.30.1** - ASGI web server for backend FastAPI.
## Key Dependencies
- **google-genai** (Python SDK) - Primary interface to Gemini API (`gemini-2.5-flash` model).
- **sqlalchemy 2.0.31** - Async database ORM and connection pooling.
- **geoalchemy2 0.15.1** - Spatial/geographic GIS support for SQLAlchemy.
- **redis 5.0.7** - Cache layer and WebSocket pub/sub connection client.
- **zustand 4.5.4** - Frontend client state isolation.
- **@tanstack/react-query 5.51.1** - Cached server-state data fetching.
- **framer-motion 11.2.10** - Premium frontend transitions and micro-animations.
## Configuration
- Root `.env` (derived from `.env.example`) consolidating Postgres, Redis, and Gemini configurations.
- App-specific `.env` files in `apps/frontend/.env` and `apps/backend/.env`.
- Root `pnpm-workspace.yaml` - Defines monorepo workspaces.
- `tsconfig.json` (frontend) - TypeScript compilation configuration.
- `tailwind.config.js` / `postcss.config.js` - Styling engine configurations.
- `alembic.ini` - Alembic migration settings.
## Platform Requirements
- Windows/macOS/Linux with Docker Desktop installed.
- Local port bindings: `3000` (Next.js), `8000` (FastAPI), `5432` (PostgreSQL), `6379` (Redis).
- Orchestrated Docker containers (ECS/EKS/Kubernetes or Docker Compose staging).
- Persistent relational storage with PostGIS extension.
- Distributed cache node (Redis).
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

## Naming Patterns
### Files & Directories:
- **TypeScript/React:** PascalCase for React components (`SideRays.tsx`), kebab-case or directory names in parentheses for pages (`(dashboard)`), camelCase for custom hooks (`useCrowdStore.ts`).
- **Python:** snake_case for all module files (`client.py`, `gateway.py`, `ai.py`).
- **Tests:** `test_*.py` for python tests.
### Functions & Methods:
- **Python:** snake_case (`process_command`, `_apply_guardrails`).
- **TypeScript:** camelCase (`useCrowdStore`, `health_check` in python backend is snake_case).
### Variables:
- **Python/TS Variables:** camelCase in TypeScript, snake_case in Python.
- **Constants:** UPPER_SNAKE_CASE in both languages (`VALID_CHANNELS`, `API_V1_STR`).
- **Private properties:** Prefixed with a single underscore in Python (`_parse_and_validate`, `_apply_guardrails`).
### Types & Schemas:
- **Pydantic schemas:** PascalCase (`CommandActionResponse`, `AICommandRequest`).
- **TypeScript Types/Interfaces:** PascalCase.
## Code Style
### Python (Backend)
- Standard PEP 8 formatting is preferred.
- Type annotations are highly encouraged on all function signatures (`def process_command(self, user_command: str) -> CommandActionResponse:`).
- Explicit `try...except` blocks with precise exceptions (e.g., `json.JSONDecodeError`, `ValidationError`, `ArenaOSError`).
### TypeScript / Next.js (Frontend)
- Indentation: 2 spaces.
- Semicolons: Required (as defined in `.prettierrc`).
- Quotes: Single quotes preferred for code strings, double quotes for JSX attributes.
- TailwindCSS: Clean class ordering.
## Import Organization
### Python (Backend)
### TypeScript (Frontend)
## Error Handling
### Python (Backend)
- **Central Exception Base:** `ArenaOSError` (from `app.exceptions.base`) is the base class for operations errors. It carries a `status_code` and a `message`.
- **FastAPI Exception Handlers:** Handlers registered in `app/main.py` intercept `ArenaOSError` and general `Exception` types to format error responses into standard JSON:
- **Validation Exceptions:** Raise `ValidationError` when inputs fail Pydantic structure checks or custom business validation guardrails.
## Logging
- **Framework:** Python's native `logging` library.
- **Logger Namespace:** `"ArenaOS"` is used by all application files to ensure centralized logging.
- **Best Practices:**
## Comments & Documentation
- **Mindset:** Explain *why* a design decision was made, not *what* the code does (matches **Ponytail** mode requirements).
- **Docstrings:** Use docstrings for classes and gateways describing their responsibilities (e.g., `GeminiGateway` and `GeminiClient` class docs).
- **Ponytail comments:** Use `# ponytail:` or `// ponytail:` comments to mark intentional simplifications (e.g., mocking fallback behaviors to support keyless deployments).
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

## Pattern Overview
- **Decoupled Client-Server:** The Next.js 15 app router frontend communicates asynchronously with the FastAPI backend.
- **AI-Orchestrated Gateway:** Natural language inputs from stadium coordinators are transformed into structured database transactions and dispatches by the Gemini AI Gateway.
- **Event-Driven WebSockets:** Real-time crowd occupancy and telemetry updates are pushed from the backend simulation engine to the client via WebSockets.
- **Relational Spatial Store:** PostGIS handles spatial queries (stadium zones, proximity checks, wayfinding routes).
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
## Data Flow
### A. Spectator/Coordinator Natural Language Command Flow:
### B. Telemetry & Simulation Flow:
## Key Abstractions
- **Purpose:** Central coordinator for compiling prompts, invoking Gemini models, and validating returns.
- **Pattern:** Gateway/Facade pattern.
- **Purpose:** Tracks active WebSocket connections and handles room-based broadcasts (stadium channels).
- **Pattern:** Publish-Subscribe / Room manager pattern.
- **Purpose:** Base custom exception for all business logic and gateway errors. Allows routes to throw HTTP responses gracefully.
- **Pattern:** Centralized Error handler pattern.
## Entry Points
- **Triggers:** ASGI runner (Uvicorn).
- **Responsibilities:** Configures FastAPI app, mounts middleware, hooks exception handlers, binds routers, and establishes database liveness.
- **Triggers:** Next.js development server or built assets.
- **Responsibilities:** Renders the landing view and loads main layouts.
## Error Handling
- **Middleware Capture:** `RequestCorrelationMiddleware` and `RequestTimingMiddleware` wrap request boundaries.
- **Exception Handlers:** FastAPI exception handlers map `ArenaOSError` to specific JSON responses and format unhandled exceptions to prevent data leaking.
- **Fallback Simulation:** In the absence of `GEMINI_API_KEY`, the system falls back to mock schemas internally.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->
## Project Skills

No project skills found. Add skills to any of: `.agent/skills/`, `.agents/skills/`, `.cursor/skills/`, or `.github/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
