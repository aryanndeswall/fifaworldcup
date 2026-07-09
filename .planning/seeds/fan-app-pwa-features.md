---
title: Fan App PWA Features
planted_date: 2026-07-09
trigger_condition: After monorepo split is complete and fan app has its own Vercel deployment
context: explore session — AI council discussion on fan/admin separation
tags: [fan-app, pwa, mobile, future]
---

# Seed: Fan App PWA Features

## Idea

Once the fan app (`apps/fan/`) is a standalone deployment, it's a natural candidate to become a Progressive Web App (PWA). Fans at a FIFA World Cup stadium are primarily on mobile, often with degraded connectivity in dense crowds.

## Features Worth Exploring

- **Offline wayfinding** — Cache the stadium map and gate layout with a service worker. Works even when the cellular network is saturated.
- **Push notifications** — Alert fans to gate changes, congestion redirects, or match schedule updates. Powered by Web Push API + Upstash Redis for pub-sub.
- **Real-time gate status widget** — A home screen widget showing current gate capacity %. Subscribes to the SSE stream from the admin backend (read-only).
- **Fan incident reports** — Simple "flag an issue" form (spill, injury, lost item) that posts to a *fan-only* write endpoint — NOT the admin `/api/command`. Requires its own lightweight endpoint with rate limiting.
- **Installable home screen app** — `next-pwa` or built-in Next.js PWA support for iOS/Android install prompt.

## Trigger Conditions

- ✅ Fan app lives in `apps/fan/` with its own Vercel deployment
- ✅ Fan app has its own Neon Postgres `readonly` connection
- ✅ Upstash Redis is set up for pub-sub (replacing in-memory simulation)

## Tech to Research When This Activates

- `next-pwa` vs Serwist (modern fork)
- Vercel Edge Config for feature flags (fan notifications opt-in/opt-out)
- Web Push API with Upstash Redis as the pub-sub broker

## Risk / Notes

- Fan incident reports need strict rate limiting and validation — no AI processing, just structured form data
- Push notifications require VAPID key management (add to Vercel env vars)
- iOS Safari PWA support is still limited — test early
