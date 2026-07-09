# Codebase Structure

**Analysis Date:** 2026-07-09

## Directory Layout

```
[arenaos-monorepo]/
├── package.json               # Monorepo wide control scripts
├── pnpm-workspace.yaml        # PNPM monorepo configuration
├── pnpm-lock.yaml             # Lockfile for monorepo dependencies
├── docker-compose.yml         # Dev services runner (Frontend, FastAPI, Redis, PostGIS)
├── .env.example               # Template for system-wide secrets
├── apps/
│   ├── backend/               # FastAPI python server
│   │   ├── Dockerfile         # Docker recipe for python environment
│   │   ├── requirements.txt   # Python dependencies
│   │   ├── alembic/           # Schema migrations
│   │   ├── app/               # Core application code
│   │   │   ├── ai/            # Gemini client & gateway
│   │   │   ├── api/           # Endpoint controllers
│   │   │   ├── core/          # Settings & middleware
│   │   │   ├── db/            # Postgres & Redis sessions
│   │   │   ├── digital_twin/  # Simulator engines
│   │   │   ├── exceptions/    # Central error handler
│   │   │   ├── websocket/     # Realtime ws room manager
│   │   │   └── main.py        # API router index
│   │   └── tests/             # Backend python tests
│   └── frontend/              # Next.js UI web app
│       ├── Dockerfile         # Docker recipe for frontend
│       ├── package.json       # Frontend scripts & dependencies
│       ├── tailwind.config.js # Tailwind CSS styles config
│       └── src/
│           ├── app/           # App router paths (Fan, Volunteer, Dashboard)
│           ├── components/    # Reusable react components
│           ├── hooks/         # Custom react hooks
│           └── stores/        # Zustand client store files
├── docs/                      # Stadium architecture layouts
└── .planning/                 # Project tracking & memory
```

---

## Directory Purposes

### `/apps/backend`
- **Purpose:** Exposes stadium APIs, schedules simulation loops, handles WebSocket rooms, and routes requests to the Gemini Gateway.
- **Key Files:**
  - `requirements.txt` - Backend packages.
  - `app/main.py` - Main ASGI entry point.

### `/apps/backend/app/ai/gemini`
- **Purpose:** Invokes Google Gemini API with validation guardrails.
- **Key Files:**
  - `client.py` - Core Google GenAI SDK client wrapper.
  - `gateway.py` - Business validations and command dispatcher.

### `/apps/backend/app/digital_twin`
- **Purpose:** Tracks turnstiles, telemetry metrics, and crowd movement.
- **Subdirectories:**
  - `engine/` - Logic loops.
  - `entities/` - Stadium model representations.
  - `simulator/` - Telemetry dispatch.

### `/apps/frontend/src/app`
- **Purpose:** Next.js App Router folders that define the fan interface, volunteer tracker, and coordinator dashboards.
- **Subdirectories:**
  - `(dashboard)/` - Operations command views (Incidents, Logs, Overview, Volunteers).
  - `(fan)/` - Spectator interfaces.
  - `(volunteer)/` - Operations checklists.

### `/apps/frontend/src/stores`
- **Purpose:** Zustand client stores for decoupled frontend states.
- **Key Files:**
  - `useCrowdStore.ts`
  - `useFanStore.ts`
  - `useIncidentStore.ts`
  - `useVolunteerStore.ts`

---

## Key File Locations

**Entry Points:**
- `apps/backend/app/main.py` - FastAPI App Startup.
- `apps/frontend/src/app/page.tsx` - Next.js client landing page.

**Configuration:**
- `package.json` - Root monorepo scripts.
- `pnpm-workspace.yaml` - PNPM multi-project config.
- `apps/frontend/tailwind.config.js` - CSS style overrides.
- `apps/backend/alembic.ini` - Alembic migration rules.
- `.env` - Environment variables.

**Testing:**
- `apps/backend/tests/` - Directory for python test runners.
- `apps/backend/tests/test_ai.py` - Gemini Gateway test cases.

---

## Naming Conventions

**Files:**
- `*.py` - Python source files (snake_case).
- `*.tsx` / `*.ts` - React elements (PascalCase) and helpers (camelCase).
- `test_*.py` - Test files (snake_case prefixed with test).

**Directories:**
- Frontend routing pages - kebab-case or directory names in parentheses `(dashboard)`.
- Core folders - snake_case for python, camelCase/kebab-case for typescript.

---

## Where to Add New Code

**New AI Capability:**
- Prompt logic / validation: `apps/backend/app/ai/gemini/gateway.py` or `schemas.py`.
- Exposed routes: `apps/backend/app/api/v1/ai.py`.

**New Stadium Entity/Simulation Event:**
- Simulator definitions: `apps/backend/app/digital_twin/`.
- Redis updates/web socket rooms: `apps/backend/app/websocket/`.

**New Client Page/Dashboard Module:**
- Route creation: Under `apps/frontend/src/app/(dashboard)/` or other routing groups.
- Shared components: `apps/frontend/src/components/`.
- Client Store: `apps/frontend/src/stores/`.

---

*Structure analysis: 2026-07-09*
*Update when directories are rearranged*
