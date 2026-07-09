---
phase: 5
slug: monorepo-restructure-auth
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-07-09
---

# Phase 5 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Next.js build / Typecheck (tsc) |
| **Config file** | `tsconfig.json` |
| **Quick run command** | `npx tsc --noEmit` |
| **Full suite command** | `npm run build` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx tsc --noEmit`
- **After every plan wave:** Run `npm run build`
- **Before `/gsd-verify-work`:** Build must succeed with no compilation errors
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 05-01-01 | 01 | 1 | ARCH-01 | — | N/A | static | `test -f pnpm-workspace.yaml` | ✅ W0 | ⬜ pending |
| 05-01-02 | 01 | 1 | ARCH-01 | — | N/A | static | `test -d apps/admin && test -d apps/fan` | ✅ W0 | ⬜ pending |
| 05-02-01 | 02 | 2 | SEC-01 | T-05-01 | All admin routes redirected to sign-in | static | `grep -q "clerkMiddleware" apps/admin/src/middleware.ts` | ❌ W0 | ⬜ pending |
| 05-02-02 | 02 | 2 | SEC-02 | T-05-02 | Fan app has no access to Gemini secrets | static | `! grep -q "GEMINI_API_KEY" apps/fan/package.json` | ❌ W0 | ⬜ pending |
| 05-03-01 | 03 | 3 | ARCH-01 | — | Simulation reads/writes cache to Upstash | integration | `node -e "require('@upstash/redis')"` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

Existing infrastructure covers basic type-checking. Wave 0 will ensure the monorepo workspace dependencies compile:
- [ ] Establish `apps/admin/tsconfig.json` and `apps/fan/tsconfig.json` extending root configs.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Clerk Login Flow | SEC-01 | Requires browser interaction | Start dev server, navigate to `/sign-in`, sign in with test credentials, confirm access to dashboard. |
| Neon DB Readonly Policy | SEC-02 | Requires Neon cloud environment configuration | Connect using the readonly connection string and run an INSERT command on incidents; verify that PostgreSQL rejects the write operation with a permissions error. |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
