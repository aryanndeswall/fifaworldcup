# External Integrations

**Analysis Date:** 2026-07-09

## APIs & External Services

**AI Core Gateway:**
- **Google GenAI API** - Natural language processing for command parsing, staff dispatches, gate redirection, and incident summaries.
  - SDK/Client: `google-genai` Python library.
  - Model: `gemini-2.5-flash`.
  - Auth: API key supplied via `GEMINI_API_KEY` environment variable.
  - Mock Mode: Built-in local sandbox mock mode simulates responses when `GEMINI_API_KEY` is missing or configured with placeholders.

## Data Storage

**Databases:**
- **PostgreSQL (with PostGIS spatial extension)** - Persistent storage of stadium zones, staff, telemetry, and spatial routing.
  - Connection: Connection pool handled via SQLAlchemy async engine using `DATABASE_URL` environment variable.
  - Client: `sqlalchemy 2.0` and `psycopg2-binary` (for PostgreSQL integration).
  - Schema Migrations: Handled via Alembic under `apps/backend/alembic/`.

**Caching & Real-Time Pub/Sub:**
- **Redis** - Active key-value storage for caching sessions and real-time state streams.
  - Connection: Host, port, and password via `REDIS_HOST`, `REDIS_PORT`, and `REDIS_PASSWORD` environment variables.
  - Client: `redis` (Python library v5.0.7).
  - Health Verification: Connection check function `verify_redis_connection` checks server status.

## Authentication & Identity

**Current Status:**
- Mock/stub volunteer coordinates and staff IDs are currently used (e.g. `c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33`).
- Frontend setup features basic React state, with React Query managing cached API data.

## Monitoring & Observability

**Logging:**
- Standard Python `logging` module configured for the `"ArenaOS"` namespace. Logs requests, timings, gateway operations, and exceptions to standard output (captured by Docker daemon).

## Webhooks & Callbacks

**Real-Time Channels (WebSockets):**
- FastAPI exposes WebSocket endpoints (`/ws/{channel}`) to push updates.
- Valid subscription channels:
  - `stadium`
  - `crowd`
  - `volunteers`
  - `incidents`
- Connection tracking is orchestrated using a custom connection manager (`app.websocket.manager`).

## Environment Configuration

**Development Environment (.env):**
- **`GEMINI_API_KEY`** - Google GenAI API key.
- **`DATABASE_URL`** - PostgreSQL connection string.
- **`REDIS_HOST` / `REDIS_PORT`** - Redis connection endpoints.
- Managed locally via `docker-compose.yml` defining services for `postgres`, `redis`, `backend`, and `frontend`.

---

*Integration audit: 2026-07-09*
*Update when adding/removing external services*
