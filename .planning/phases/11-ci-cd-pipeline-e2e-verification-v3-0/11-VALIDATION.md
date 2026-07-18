# Phase 11: CI/CD Pipeline & E2E Verification - Validation Strategy

## UAT Criteria

### 1. CI/CD Automated Workflow (DEPLOY-04)
- **Check-1:** GitHub Actions config exists at `.github/workflows/ci.yml`.
- **Check-2:** Workflow runs typecheck, lint, test, and Next.js builds on pushes and pull requests to `master`.
- **Check-3:** Node.js version is configured to `22` and pnpm version is set to `9`.

### 2. Post-Deployment Verification (DEPLOY-05)
- **Check-4:** `apps/admin/src/tests/production-verify.test.ts` executes successfully when mock targets are running locally.
- **Check-5:** E2E verification test bypass checks return valid responses for health, protected command processor, and SSE streaming.

## Verification Map

| Test Case ID | Target | Description | Expected Outcome |
|--------------|--------|-------------|------------------|
| TC-CI-01     | `.github/workflows/ci.yml` | Verify GitHub Actions workflow syntax and events trigger configuration. | Valid configuration with trigger on push/PR to master. |
| TC-VERIFY-02 | `apps/admin/src/tests/production-verify.test.ts` | Execute verification script against local Next.js dev instances. | Script completes with code 0 and verifies all 3 steps. |
