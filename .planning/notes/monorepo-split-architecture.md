---
title: Monorepo Split Architecture Decision
date: 2026-07-09
context: explore session — AI council (architect + devex + security)
tags: [architecture, deployment, monorepo, vercel]
---

# Monorepo Split Architecture Decision

## Decision

**Keep a single pnpm monorepo. Split into two independent Vercel deployments.**

This was debated by an AI council (deployment architect, security engineer, developer experience engineer) — all three voted for this approach.

## Structure

```
apps/
  fan/              → Vercel Project: arenaos-fan  (fan.arenaos.com)
  admin/            → Vercel Project: arenaos-admin (ops.arenaos.com)
packages/
  db/               → Drizzle + Neon schemas, client, types
  ui/               → Shared components, Tailwind config
  lib/              → gemini.ts, simulation.ts
  hooks/            → useTelemetry, etc.
pnpm-workspace.yaml
```

## Why NOT Two Separate Repos

- Shared type changes require one PR — not two synced PRs
- `packages/db` schema change applies to both apps instantly
- Dependency drift: `pnpm -r update` keeps everything aligned
- `pnpm install` at root gets everything running — one setup, not two

## Why NOT Same Single Deployment (security veto)

- `/api/command` (DB write, Gemini key) would be on the same origin as public fan routes
- A DDoS against fan wayfinding takes down the entire incident management system
- Fan JS bundle exposes `/api/command` URL to attackers
- Can't tighten admin security without degrading fan UX on same deployment

## Vercel Config

Each app gets its own Vercel project:
- **Root Directory:** `apps/fan` or `apps/admin`
- **Build cache:** Add `vercel-ignore.sh` per app to skip builds if neither the app nor shared `packages/` changed

## Cloud-Only Stack (no local infra)

| Layer | Service |
|-------|---------|
| Database | Neon Postgres (serverless, HTTP, branching) |
| Pub-sub / Cache | Upstash Redis (HTTP-based, no persistent connections) |
| Auth (admin only) | Clerk (middleware-native for Next.js, role support) |
| AI | Gemini API (`gemini-2.5-flash`) |
| Deployment | Vercel (both apps) |
| Monitoring | Vercel Analytics + Sentry free tier |

## Neon DB Role Split

- Fan app connection string → Postgres `readonly` role
- Admin app connection string → Postgres `readwrite` role
- One leaked fan-app secret ≠ full DB compromise

## Alternatives Considered and Rejected

| Option | Rejected Because |
|--------|-----------------|
| Two separate repos | Synchronization debt by month 2, two deploy dashboards |
| One deployment + auth middleware | Auth middleware is not a deployment boundary; shared blast radius |
| Railway/Render for backend | We eliminated the Python FastAPI backend in Phase 1; all-Next.js now |
