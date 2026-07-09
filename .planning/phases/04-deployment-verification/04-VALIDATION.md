---
phase: 4
slug: deployment-verification
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-07-10
---

# Phase 4 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Next.js build / Typecheck (tsc) / tsx |
| **Config file** | `package.json` |
| **Quick run command** | `pnpm --filter @arenaos/admin exec tsc --noEmit` |
| **Full suite command** | `pnpm run build` |
| **Estimated runtime** | ~20 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm --filter @arenaos/admin exec tsc --noEmit`
- **After every plan wave:** Run `pnpm run build`
- **Before `/gsd-verify-work`:** Build must succeed with no compilation errors
- **Max feedback latency:** 20 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 04-01-01 | 01 | 1 | STACK-MIGRATE | — | N/A | static | `grep -q "transpilePackages" apps/admin/next.config.js || grep -q "transpilePackages" apps/admin/next.config.ts` | ❌ W0 | ⬜ pending |
| 04-01-02 | 01 | 1 | DB-CONNECT | — | N/A | unit | `pnpm --filter @arenaos/admin exec tsc --noEmit` | ❌ W0 | ⬜ pending |
| 04-01-03 | 01 | 2 | STACK-MIGRATE | — | N/A | static | `test -f scripts/vercel-ignore.sh` | ❌ W0 | ⬜ pending |
| 04-01-04 | 01 | 2 | REALTIME-STREAM | — | N/A | integration | `test -f apps/admin/src/tests/production-verify.test.ts` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `apps/admin/src/tests/production-verify.test.ts` — stubs for deployment verification
- [ ] Establish `scripts/vercel-ignore.sh` at workspace root

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Neon DB Readonly Policy | DB-CONNECT | Requires Neon console access | Check user roles in Neon console to verify read-only user lacks insert/update permissions. |
| Vercel Deployment Sync | STACK-MIGRATE | Requires Vercel account access | Connect Github to Vercel, check that builds succeed for both apps. |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 20s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
