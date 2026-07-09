# Feature Research

**Domain:** FIFA World Cup 2026 Smart Stadium Ops (ArenaOS)
**Researched:** 2026-07-09
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist in a stadium operations dashboard. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Live Ingress Map | Need to see where spectators are entering. | MEDIUM | Renders turnstile throughput and alerts. |
| Incident Registry | Coordinators must log safety issues (medical, fire, congestion). | LOW | Basic CRUD table with zone tracking. |
| Volunteer Checklists | Volunteers need to check off tasks (e.g., "Prep Gate B"). | LOW | Simple checklists grouped by zone. |
| Dispatch Alerts | Notification system to send staff to a specific incident. | LOW | Relies on Server-Sent Events or polling to push updates. |

### Differentiators (Competitive Advantage)

Features that set the product apart.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Gemini AI Command Director | Lets coordinators speak naturally (e.g. "Send medics to North Plaza") and automatically extracts dispatches with guardrails. | MEDIUM | Uses official google-genai SDK, schema models, and Zod checks. |
| Real-time Crowdflow Rerouting | Dynamically recommends redirection routes when turnstiles clog. | MEDIUM | AI recommends alternative gates based on PostGIS spatial queries. |
| Digital Twin Ingress Simulator | Simulates crowd inflows to test stadium emergency procedures beforehand. | MEDIUM | Runs background loop to generate telemetry. |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Continuous WebSockets | Real-time bi-directional messaging. | Serverless edge functions terminate after ~30s, causing socket disconnect loops. | Server-Sent Events (one-way server push) + HTTP POST (client actions). |
| Real-time Map GPS Tracking | Tracking exact volunteer positions in real-time. | Exhausts serverless database connections and battery life. | Zone-based updates: check volunteers in/out of named stadium zones. |

## Feature Dependencies

```
[Gemini AI Command Director]
    └──requires──> [Incident Registry]
                       └──requires──> [Live Ingress Map]

[Real-time Crowdflow Rerouting] ──requires──> [Neon PostGIS database]

[Digital Twin Ingress Simulator] ──enhances──> [Live Ingress Map]
```

### Dependency Notes

- **AI Director requires Incident Registry:** The AI parses text into structured JSON to create incident dispatches. Without the database registry, the parsed actions cannot be persistent.
- **Rerouting requires Neon PostGIS:** The AI checks which alternative gates are closest and most free, requiring spatial geographic calculations in the database.

## MVP Definition

### Launch With (v1)
- [ ] **AI Gateway** — Natural language parsing using Gemini API for incident creation and gate redirection.
- [ ] **Neon PostGIS Schema** — Stadium layout (zones, gates, turnstiles) stored with spatial indexes.
- [ ] **Operations Dashboard** — Web console rendering the stadium overview, live incident lists, and telemetry streams.
- [ ] **Server-Sent Events** — Push notifications for live alerts without persistent WebSocket overhead.

### Add After Validation (v1.x)
- [ ] **Volunteer App** — Checklist dispatcher view for volunteers to log task completions.
- [ ] **Simulation Loop** — Turnstile throughput simulation generating test ingress data.

---
*Feature research for: ArenaOS Smart Stadium platform*
*Researched: 2026-07-09*
