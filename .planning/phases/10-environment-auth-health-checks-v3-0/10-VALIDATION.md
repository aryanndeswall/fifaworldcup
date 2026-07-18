---
phase: 10
slug: environment-auth-health-checks-v3-0
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-07-18
---

# Phase 10 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Node.js assert via tsx |
| **Config file** | none — Wave 0 installs |
| **Quick run command** | `npx tsx src/tests/env.test.ts` |
| **Full suite command** | `npm run test` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx tsx src/tests/env.test.ts` or specific test
- **After every plan wave:** Run `npm run test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 10-01-01 | 01 | 1 | DEPLOY-03 | — | Validation throws on missing production environment variables | unit | `npx tsx src/tests/env.test.ts` | ❌ W0 | ⬜ pending |
| 10-01-02 | 01 | 1 | DEPLOY-03 | — | Clerk middleware domain settings match .arenaos.dev wildcard | unit | `npx tsx src/tests/middleware.test.ts` | ❌ W0 | ⬜ pending |
| 10-01-03 | 01 | 2 | DEPLOY-03 | — | Upstash Redis connectionless client is used for SSE | unit | `npx tsx src/tests/redis.test.ts` | ✅ | ⬜ pending |
| 10-01-04 | 01 | 2 | DEPLOY-05 | — | SSE telemetry connections terminate server-side after 30s | integration | `npx tsx src/tests/sse-timeout.test.ts` | ❌ W0 | ⬜ pending |
| 10-01-05 | 01 | 3 | DEPLOY-05 | — | Health checks return db/redis statuses and no-cache headers | integration | `npx tsx src/tests/health.test.ts` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `apps/admin/src/tests/env.test.ts` — stubs for testing env Zod validation
- [ ] `apps/admin/src/tests/sse-timeout.test.ts` — tests for SSE connection termination
- [ ] `apps/admin/src/tests/health.test.ts` — tests for dynamic health endpoints Cache-Control headers

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

*If none: "All phase behaviors have automated verification."*

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 5s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
