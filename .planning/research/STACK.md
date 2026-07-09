# Stack Research

**Domain:** Smart Stadium Operating System (ArenaOS) - Serverless Migration
**Researched:** 2026-07-09
**Confidence:** HIGH

## Recommended Stack

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Next.js | 15.0.x | Full-stack Framework | Seamlessly handles React Server Components, serverless API routes, and static generation. Native to Vercel deployment with zero cold-start configurations. |
| React | 19.x | UI Engine | Required by Next.js 15. Improves UI responsiveness via server actions, concurrent transitions, and async hooks. |
| Neon Serverless / Supabase Postgres | 16.x | Relational Database (PostGIS) | Serverless-driver friendly connection pooling (avoids connection starvation under edge functions). Native PostGIS support for spatial zone queries. |
| Upstash Redis | Latest | Serverless cache / PubSub | Optimized for serverless edge connections. Serves as stateless SSE/WebSocket replacement database or event stream broker. |
| @google/genai | 0.1.x | Gemini AI SDK | Official Google GenAI SDK wrapper to run `gemini-2.5-flash` for command extraction. |

### Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| pg / @neondatabase/serverless | Latest | Serverless PostgreSQL Client | Used inside Next.js server actions / API endpoints to execute SQL with pooling. |
| drizzle-orm / prisma | Latest | Type-Safe Database ORM | High developer velocity, schema migration support, and spatial coordinates formatting. |
| zod | 3.23.x | Schema Validation | Parsing raw Gemini JSON outputs on the server and validating client requests. |
| framer-motion | 11.x | Micro-animations | Premium stadium UI state transitions and live coordinate maps. |
| zustand | 4.x | Client state manager | In-memory state tracking for local fan/volunteer interfaces without rendering lags. |

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| Docker Desktop | Local PostGIS / Redis replica | Still useful to run local database replica during prototyping. |
| Drizzle Kit | Database migration generator | Generates schema modifications automatically. |

## Installation

```bash
# Core Dependencies
pnpm add next@15.0.0-rc.1 react@19.0.0-rc.0 react-dom@19.0.0-rc.0 @google/genai zustand framer-motion @neondatabase/serverless drizzle-orm zod

# Dev Dependencies
pnpm add -D typescript @types/react @types/react-dom drizzle-kit
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Next.js Serverless | AWS Lambda + FastAPI | Recommended if CPU-bound data parsing or complex background Python simulations are non-negotiable. |
| Neon PostgreSQL | Supabase Database | Supabase is preferred if a complete backend-as-a-service (with integrated auth, storage, and real-time triggers) is needed out-of-the-box. |
| Server-Sent Events (SSE) | Ably / Pusher | If true bi-directional low-latency WebSockets are required instead of stateless one-way server streaming. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| fastapi + uvicorn | Dual-service hosting adds server overhead and CORS configuration friction. | Next.js API routes / Server Actions |
| pg-pool (traditional) | Hard connections exhaust Postgres limits instantly in stateless serverless environments. | Neon Connection Pooler / Drizzle Serverless Driver |
| In-memory WebSocket registries | Stateless edge routes cannot share socket state across server instances. | Upstash Redis PubSub + SSE / Serverless Realtime |

---
*Stack research for: ArenaOS Smart Stadium platform*
*Researched: 2026-07-09*
