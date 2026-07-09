# Architecture Research

**Domain:** Serverless Full-Stack Next.js (ArenaOS Consolidation)
**Researched:** 2026-07-09
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                 Presentation Layer (React 19)               │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────────┐  ┌───────────────┐  │
│  │   Fan Map    │  │ Volunteer Board  │  │ Admin Console │  │
│  └──────┬───────┘  └────────┬─────────┘  └───────┬───────┘  │
│         │                   │                    │          │
├─────────┼───────────────────┼────────────────────┼──────────┤
│         ▼                   ▼                    ▼          │
│                  Stateless API & Route Handlers             │
├─────────────────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────────────────┐  │
│  │               Next.js Server Actions / APIs           │  │
│  └──────────────────────────┬───────────────────────────┘  │
├─────────────────────────────┼───────────────────────────────┤
│                             ▼                               │
│                      Managed Services                       │
│  ┌──────────────────┐  ┌─────────────────┐  ┌────────────┐  │
│  │  Neon Serverless │  │  Upstash Redis  │  │ Gemini API │  │
│  │ (Postgres/PostGIS)│ │   (Cache/SSE)   │  │  Gateway   │  │
│  └──────────────────┘  └─────────────────┘  └────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| Route Handlers | Expose API endpoints `/api/ai/command` and `/api/telemetry/sse`. | Next.js API Routes (Route Handlers) |
| Server Actions | Direct form handler bindings for logging incidents and updating checklists. | Next.js `use server` functions |
| Gemini Gateway | Prepares prompt context, invokes Gemini API, and applies schema validations. | Node.js `@google/genai` sdk client |
| Connection Pools | Managed client sessions for Postgres database connectivity. | Neon Database Serverless connection pooler |

## Recommended Project Structure

```
apps/frontend/src/
├── app/
│   ├── api/
│   │   ├── ai/
│   │   │   ├── command/
│   │   │   │   └── route.ts  # POST command endpoint
│   │   │   └── analyze/
│   │   │       └── route.ts  # POST analyze endpoint
│   │   └── telemetry/
│   │       └── sse/
│   │           └── route.ts  # SSE crowd telemetry endpoint
│   ├── (dashboard)/          # Admin operations pages
│   ├── (fan)/                # Fan client pages
│   └── (volunteer)/          # Volunteer checklist pages
├── components/               # Shareable UI components
├── hooks/                    # React hooks (SSE listeners, fetches)
├── lib/
│   ├── ai/
│   │   ├── client.ts         # Google GenAI client initializer
│   │   ├── gateway.ts        # Business logic validations
│   │   └── schemas.ts        # Zod/JSON input verification
│   └── db/
│       ├── schema.ts         # Drizzle database tables
│       └── index.ts          # Postgres connection client
└── stores/                   # Zustand state stores
```

### Structure Rationale

- **lib/ai/ & lib/db/:** Consolidating core infrastructure inside `lib/` abstracts database calls and AI gateway flows from Next.js routing files, improving testability and code reusability.
- **app/api/:** Groups stateless API routes (Gemini dispatches, server-sent events) cleanly.

## Architectural Patterns

### Pattern 1: Edge-Friendly Connection Pooling
**What:** Serverless engines spin up ephemeral instances which quickly exhaust traditional database connections.
**When to use:** In all serverless database client initializations.
**Trade-offs:** Avoids connection starvation, but relies on Neon's websocket proxying layer which adds slight overhead.

```typescript
// Example using @neondatabase/serverless
import { neon, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';

// Allow connection caching across edge invocations
neonConfig.fetchConnectionCache = true;

const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle(sql);
```

### Pattern 2: Server-Sent Events (SSE) for Real-time Ingress Telemetry
**What:** Stateless endpoints that keep a HTTP connection open to stream updates.
**When to use:** Replaces persistent WebSockets in serverless runtimes.
**Trade-offs:** Lower latency than polling, but only supports one-way (server to client) streaming. Clients must send updates via regular HTTP POST requests.

## Data Flow

### Command Request Flow
```
[Coordinator Types Command]
            │
            ▼ (HTTP POST)
    [app/api/ai/command/route.ts]
            │
            ▼
    [GeminiGateway.process()] ──uses──> [Gemini API]
            │
            ▼ (Returns parsed JSON)
    [Zod Validation & Guardrails]
            │
            ▼ (Save to Database)
    [Neon Postgres / PostGIS]
            │
            ▼ (Broadcast Alert)
    [Upstash Redis / SSE Route] ──streams──> [Active Admin Dashboard]
```

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0-10k spectators | Single Vercel Serverless deployment, standard Neon free-tier, Upstash Redis free-tier. |
| 10k-80k spectators (Matchday) | Scale Vercel to Edge functions, upgrade Neon connection limit, enable Upstash Redis multi-region replication. |

---
*Architecture research for: ArenaOS Smart Stadium platform*
*Researched: 2026-07-09*
