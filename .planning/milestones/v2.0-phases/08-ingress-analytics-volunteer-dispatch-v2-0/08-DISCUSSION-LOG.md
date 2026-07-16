# Phase 8: Ingress Analytics & Volunteer Dispatch (v2.0) - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-15
**Phase:** 08-ingress-analytics-volunteer-dispatch

---

## Charts Library Selection

| Option | Description | Selected |
|--------|-------------|----------|
| Custom SVG React Charts | Lightweight, zero-dependency, styled with Tailwind, and 100% compatible with React 19/Next 15 RC | ✓ |
| Install Recharts or Chart.js | Standard high-level package, but potential SSR hydration warning logs or React 19 RC type clashes | |

**User's choice:** Custom SVG React Charts (Recommended)

---

## Charts Placement

| Option | Description | Selected |
|--------|-------------|----------|
| Floating HUD Map overlays | Throughput area chart inside the Gate Diagnostics card, and Capacity bar chart as a collapsible map overlay panel | ✓ |
| Dedicated sub-route | Create a new /analytics page and register it in the side navigation panel | |

**User's choice:** Floating HUD Map overlays (Recommended)

---

## Zustand SSE Synchronization Channel

| Option | Description | Selected |
|--------|-------------|----------|
| Consolidated SSE Stream | Extend /api/telemetry/sse to push active incidents, reducing browser TCP connection counts | ✓ |
| New SSE Route | Setup a separate /api/dispatch/sse channel specifically for volunteer task dispatches | |

**User's choice:** Consolidated SSE Stream (Recommended)

---

## Task Schema Definition

| Option | Description | Selected |
|--------|-------------|----------|
| Dynamic Incident Mapping | Map database incidents to volunteer checklists dynamically based on category, keeping DB schema lean | ✓ |
| Dedicated Database Table | Add a tasks table to the database schema and manage migrations | |

**User's choice:** Dynamic Incident Mapping (Recommended)

---

## Volunteer Role Testing

| Option | Description | Selected |
|--------|-------------|----------|
| Include a role selector dropdown | Allow testing different roles (Medical, Security, Ops) and their respective checklists inline | ✓ |
| Hardcode to a general Volunteer/Ops role | Use a single unified checklist for all active dispatches | |

**User's choice:** Include a role selector dropdown (Recommended)
