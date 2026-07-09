# ArenaOS — Smart Stadium Operating System
## FIFA World Cup 2026 Platform Project Foundation (Phase 1)

ArenaOS is a production-grade smart stadium logistics platform designed to optimize tournament operations, crowd flows, safety dispatches, and wayfinding for the FIFA World Cup 2026. This repository houses the workspace structure using a pnpm monorepo layout.

---

## 1. Monorepo Architecture Overview

This project is organized as a multi-package workspaces project utilizing `pnpm`:

```
/arenaos (root)
├── pnpm-workspace.yaml     # Defines package locations
├── package.json            # Monorepo wide control scripts
├── docker-compose.yml      # Service orchestration
├── .env.example            # Consolidated environment secrets blueprint
├── apps/
│   ├── frontend/           # Next.js 15 App (React 19, TypeScript, Tailwind)
│   └── backend/            # FastAPI Python 3.12 Application
├── packages/               # Shared libraries directory (future utility targets)
└── docs/                   # Architectural blueprints and diagrams
```

### Folder Explanations
- **`/apps/frontend`:** Represents the fan web interface, volunteer checklist dispatcher, and command map. Pre-configured with TanStack React Query for cached updates and Zustand for UI states.
- **`/apps/backend`:** FastAPI REST/WebSocket server. Pre-configured with connection pools for PostgreSQL/PostGIS (via SQLAlchemy) and Redis cache layers.
- **`/packages/`:** Shared code library space (e.g., standard API endpoints types or shared validation utilities).
- **`docker-compose.yml`:** Integrates the four central system pillars: Frontend container, Backend container, Redis caching node, and PostgreSQL database pre-configured with PostGIS capabilities.

---

## 2. Infrastructure Setup & Local Development

### Prerequisites
Ensure your local environment has the following installed:
*   [Docker & Docker Compose](https://www.docker.com/products/docker-desktop/) (For database, cache, and app orchestration)
*   [Node.js (>=20.0.0)](https://nodejs.org/) & [pnpm](https://pnpm.io/) (For local frontend checks)
*   [Python (>=3.12.0)](https://www.python.org/) (For local backend script linting)

### Installation & Launching

1.  **Configure environment variables:**
    ```bash
    cp .env.example .env
    ```
    *(Adjust secrets in `.env` if custom ports/hosts are needed)*

2.  **Launch via Docker Compose:**
    To spin up the entire stadium network services (Next.js, FastAPI, PostGIS, Redis):
    ```bash
    pnpm run docker:dev
    ```
    This builds the Dockerfiles, mounts local data volumes, and coordinates connections.

3.  **Confirm service health:**
    *   **Frontend Dashboard:** Accessible at `http://localhost:3000`
    *   **Backend REST API Docs:** Accessible at `http://localhost:8000/docs`
    *   **Backend Health Check:** Querying `http://localhost:8000/health` returns status details verifying that database connections and Redis pools are operational.

---

## 3. Technology Stack & Design Heuristics

*   **Frontend Wayfinding:** Built with Next.js 15 and React 19. It uses **Zustand** to isolate interactive user states and **TanStack Query** to cache server-state streams.
*   **Database (PostgreSQL + PostGIS):** Relational tracking featuring spatial geometry indexing via PostGIS. Connected using SQLAlchemy's async engine pool patterns.
*   **Alembic Migrations:** Used to generate versioned, reproducible schemas.
*   **Redis Real-time Streams:** Handles WebSocket subscriptions and dynamic key-value cache sessions.
*   **Clean Code Standards:** Enforced using EditorConfig, Prettier layouts, and ESLint configurations.
