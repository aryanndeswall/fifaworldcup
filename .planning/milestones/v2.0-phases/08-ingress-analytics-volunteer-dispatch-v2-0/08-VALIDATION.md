---
phase: 8
slug: ingress-analytics-volunteer-dispatch
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-07-15
---

# Phase 8 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Node + TSX script assertions |
| **Config file** | none |
| **Quick run command** | `npx tsx apps/admin/src/tests/ingress-dispatch.test.ts` |
| **Full suite command** | `pnpm --filter @arenaos/admin test` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx tsx apps/admin/src/tests/ingress-dispatch.test.ts`
- **After every plan wave:** Run `pnpm --filter @arenaos/admin test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 08-01-01 | 01 | 1 | CHARTS-01 | — | N/A | unit | `npx tsx apps/admin/src/tests/run-all.ts` | ❌ W0 | ⬜ pending |
| 08-01-02 | 01 | 1 | CHARTS-02 | — | N/A | unit | `npx tsx apps/admin/src/tests/run-all.ts` | ❌ W0 | ⬜ pending |
| 08-02-01 | 02 | 2 | DISPATCH-01 | — | N/A | integration | `npx tsx apps/admin/src/tests/ingress-dispatch.test.ts` | ❌ W0 | ⬜ pending |
| 08-02-02 | 02 | 2 | DISPATCH-01 | — | N/A | integration | `npx tsx apps/admin/src/tests/ingress-dispatch.test.ts` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `apps/admin/src/tests/ingress-dispatch.test.ts` — Integration tests for SSE incidents stream and resolve callbacks.
- [ ] `apps/admin/src/components/charts/ThroughputAreaChart.tsx` — Custom SVG line/area chart stub.
- [ ] `apps/admin/src/components/charts/CapacityBarChart.tsx` — Custom SVG horizontal bar chart stub.

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Hover/Render of Charts | CHARTS-01 / 02 | Canvas styling and CSS animations check | Run the admin dev server and view the charts visually inside the Gate popup and collapsible Map HUD. |
| Role Selector Dropdown Interaction | DISPATCH-01 | Web interactive UI click checks | Navigate to the volunteer client page, click different roles, and confirm that the checklist updates interactively. |

*If none: "All phase behaviors have automated verification."*

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 10s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
