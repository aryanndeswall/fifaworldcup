---
phase: 6
slug: animated-ui-redesign
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-07-12
---

# Phase 6 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Next.js Build Compiler |
| **Config file** | tsconfig.json |
| **Quick run command** | `pnpm --filter @arenaos/admin build` |
| **Full suite command** | `pnpm build` |
| **Estimated runtime** | ~30 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm --filter @arenaos/admin build`
- **After every plan wave:** Run `pnpm build`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 45 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 06-01-01 | 01 | 1 | UI-01 | — | N/A | integration | `pnpm --filter @arenaos/admin build` | ✅ | ⬜ pending |
| 06-01-02 | 01 | 1 | UI-01 / UI-03 | — | N/A | integration | `pnpm --filter @arenaos/admin build` | ✅ | ⬜ pending |
| 06-01-03 | 01 | 1 | UI-02 | — | N/A | integration | `pnpm --filter @arenaos/fan build` | ✅ | ⬜ pending |
| 06-01-04 | 01 | 1 | UI-02 / UI-03 | — | N/A | integration | `pnpm --filter @arenaos/fan build` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing Next.js compilation configurations and TypeScript type definitions are verified and cover all phase build prerequisites.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Framer Motion drawer spring physics | UI-03 | Requires user visual feedback for motion curve | Click "Dispatch Operator" on Admin command panel and verify drawer slides out smoothly without screen stuttering |
| Interactive click/hover micro-animations | UI-03 | Requires human interactive input | Hover over buttons and tabs; verify scale-up zoom triggers. Click and verify active scale-down press triggers |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 45s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
