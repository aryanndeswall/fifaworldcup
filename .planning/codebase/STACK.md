# Technology Stack

**Analysis Date:** 2026-07-09

## Languages

**Primary:**
- **TypeScript 5.4.5** - Next.js frontend UI logic, state management, and type contracts.
- **Python 3.12** - FastAPI backend REST/WebSocket endpoints, simulation engine, and AI gateway logic.

**Secondary:**
- **SQL / PLpgSQL** - Relational query structures and PostGIS spatial indexing.
- **JavaScript** - Frontend configuration files and build tooling.

## Runtime

**Environment:**
- **Node.js >= 18.0.0** (Current local execution: Node.js 22.20.0)
- **Python >= 3.12.0**
- **Docker & Docker Compose** (For orchestrating Postgres/PostGIS, Redis, Frontend, and Backend containers)

**Package Manager:**
- **pnpm >= 9.0.0** - Monorepo workspace orchestration (`pnpm-workspace.yaml` and `pnpm-lock.yaml` present).
- **pip** (via virtualenv in `apps/backend/.venv`) - Backend dependencies.

## Frameworks

**Core:**
- **Next.js 15.0.0-rc.1** (React 19.0.0-rc.0) - Frontend fan interface, volunteer checklist dispatcher, and command map.
- **FastAPI 0.111.0** - Backend REST API and WebSockets server.

**Testing:**
- **pytest 8.2.2** (with `pytest-mock`) - Backend unit and integration test suite.

**Build/Dev:**
- **tailwindcss 3.4.4** - Utility-first CSS styling on the frontend.
- **postcss 8.4.38** / **autoprefixer 10.4.19** - Frontend styling build pipeline.
- **alembic 1.13.1** - Database schema migrations.
- **uvicorn 0.30.1** - ASGI web server for backend FastAPI.

## Key Dependencies

**Critical:**
- **google-genai** (Python SDK) - Primary interface to Gemini API (`gemini-2.5-flash` model).
- **sqlalchemy 2.0.31** - Async database ORM and connection pooling.
- **geoalchemy2 0.15.1** - Spatial/geographic GIS support for SQLAlchemy.
- **redis 5.0.7** - Cache layer and WebSocket pub/sub connection client.
- **zustand 4.5.4** - Frontend client state isolation.
- **@tanstack/react-query 5.51.1** - Cached server-state data fetching.
- **framer-motion 11.2.10** - Premium frontend transitions and micro-animations.

## Configuration

**Environment:**
- Root `.env` (derived from `.env.example`) consolidating Postgres, Redis, and Gemini configurations.
- App-specific `.env` files in `apps/frontend/.env` and `apps/backend/.env`.

**Build:**
- Root `pnpm-workspace.yaml` - Defines monorepo workspaces.
- `tsconfig.json` (frontend) - TypeScript compilation configuration.
- `tailwind.config.js` / `postcss.config.js` - Styling engine configurations.
- `alembic.ini` - Alembic migration settings.

## Platform Requirements

**Development:**
- Windows/macOS/Linux with Docker Desktop installed.
- Local port bindings: `3000` (Next.js), `8000` (FastAPI), `5432` (PostgreSQL), `6379` (Redis).

**Production:**
- Orchestrated Docker containers (ECS/EKS/Kubernetes or Docker Compose staging).
- Persistent relational storage with PostGIS extension.
- Distributed cache node (Redis).

---

*Stack analysis: 2026-07-09*
*Update after major dependency changes*
