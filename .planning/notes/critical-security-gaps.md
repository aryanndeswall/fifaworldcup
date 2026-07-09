---
title: Critical Security Gaps — Immediate Fixes Required
date: 2026-07-09
context: explore session — security threat model by AI council
severity: critical
tags: [security, auth, api, immediate-action]
---

# Critical Security Gaps

> ⚠️ These were identified by the AI security council during exploration on 2026-07-09.
> The admin API is currently **completely unauthenticated** and publicly accessible.

## Gap 1: No Auth on `/api/command` 🔴 Critical

**File:** `src/app/api/command/route.ts`

**Problem:** Any HTTP client (including fan browsers, bots, attackers) can POST to this route and:
- Trigger Gemini AI with arbitrary natural language (quota exhaustion)
- Insert rows into the `incidents` table
- Mutate `gates.currentOccupancy` in the database

**Fix:** Add Clerk middleware guard before this route ships to production.

## Gap 2: No `middleware.ts` Exists 🔴 Critical

**Problem:** There is no Next.js `middleware.ts` file. Every API route, including admin-only ones (`/api/command`, `/api/telemetry/sse`), is publicly reachable with zero authentication.

**Fix:** Create `apps/admin/middleware.ts` (after monorepo split) using Clerk's `authMiddleware()` to protect all routes except a public allowlist.

## Gap 3: Single DB Role for All Routes 🟠 High

**Problem:** `DATABASE_URL` in Vercel env vars gives full read-write access to both fan routes and admin routes. If the fan app's env is ever leaked, the attacker has write access to the full DB.

**Fix:** Create two Neon Postgres roles:
- `arenaos_readonly` → Fan app connection string
- `arenaos_readwrite` → Admin app connection string only

## Gap 4: Gemini API Key Exposure 🔴 Critical

**Problem:** `GEMINI_API_KEY` is in the same Vercel env var scope as all routes. Fan-facing server functions can access it, and error stack traces or misconfigured logging could leak it.

**Fix:** After split, `GEMINI_API_KEY` goes only in the admin Vercel project env vars. Fan app has no access to it.

## Gap 5: Route Enumeration via Fan JS Bundle 🟡 Medium

**Problem:** The fan page (currently same deployment) makes references to `/api/command` and `/api/telemetry/sse`. These URLs are visible in the compiled JS bundle to anyone using browser devtools.

**Fix:** After monorepo split, these routes simply don't exist in the fan app deployment — the URL 404s at the CDN level.

## Minimum Viable Fix (Before Split)

If deploying before the monorepo split is complete, do all three:

1. Add `middleware.ts` in current root with Clerk `authMiddleware()` guarding `/api/command` and `/(dashboard)` routes
2. Add `ADMIN_SECRET` header check as a fallback in `route.ts` itself
3. Scope `GEMINI_API_KEY` and `DATABASE_URL` (write) to production only in Vercel dashboard

## Planned Fix

These gaps will be resolved in **Phase 5: Monorepo Restructure + Auth** via:
- Clerk auth integration on admin app
- Neon Postgres role split
- Separate Vercel projects with isolated env var scopes
