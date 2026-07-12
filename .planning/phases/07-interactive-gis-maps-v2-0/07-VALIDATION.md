---
phase: 7
slug: interactive-gis-maps-v2-0
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-07-13
---

# Phase 7 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Node.js assert via tsx |
| **Config file** | none — tsx run script |
| **Quick run command** | `pnpm --filter @arenaos/admin test` |
| **Full suite command** | `pnpm --filter @arenaos/admin test` |
| **Estimated runtime** | ~2 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx tsx src/tests/map-coordinate-seeding.test.ts` (or corresponding task test)
- **After every plan wave:** Run `pnpm --filter @arenaos/admin test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 07-01-01 | 01 | 1 | MAP-01 | — | N/A | unit | `npx tsx src/tests/map-dependencies.test.ts` | ❌ W0 | ⬜ pending |
| 07-02-01 | 02 | 1 | MAP-01 / MAP-02 | — | N/A | integration | `npx tsx src/tests/map-coordinate-seeding.test.ts` | ❌ W0 | ⬜ pending |
| 07-03-01 | 03 | 2 | MAP-02 | — | N/A | component | `npx tsx src/tests/map-components.test.ts` | ❌ W0 | ⬜ pending |
| 07-04-01 | 04 | 2 | MAP-03 | — | N/A | component | `npx tsx src/tests/map-components.test.ts` | ❌ W0 | ⬜ pending |
| 07-05-01 | 05 | 3 | MAP-01 | — | N/A | manual | `npx playwright test` / Manual check | — | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `apps/admin/src/tests/map-dependencies.test.ts` — Verifies Mapbox libraries are installed and can be imported
- [ ] `apps/admin/src/tests/map-coordinate-seeding.test.ts` — Verifies coordinates exist in database and telemetry snapshot parses them
- [ ] `apps/admin/src/tests/map-components.test.ts` — Verifies map subcomponents (PulsingMarker, RouteRedirection) render correctly in standard tree mock

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| WebGL Rendering and Layout | MAP-01 | WebGL canvas requires actual browser context | Launch command center `npm run dev`, navigate to command dashboard, verify dark style loaded correctly. |
| Marker Interactivity & Popups | MAP-02 | Popups require manual pointer events and coordinate bounding | Click a gate marker on the Map, verify translucent `.glass-panel` popup appears with live throughput details. |
| Pulsing Animation Effect | MAP-02 | Visual verification of ping scaling and colors | Check that gate nodes glow `#00f3ff` (normal), `#f59e0b` (elevated), or `#ff00ff` (congested) and pulse smoothly. |
| Flow Path Animation | MAP-03 | Visual checking of the moving dasharray route paths | Input "Redirect fans from Gate 1 to Gate 3" in console, execute command, verify neon pink dashed line flows from Gate 1 to Gate 3 coordinates. |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 5s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-07-13
