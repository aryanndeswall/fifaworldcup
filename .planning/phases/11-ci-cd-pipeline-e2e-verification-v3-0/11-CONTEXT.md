# Phase 11: CI/CD Pipeline & E2E Verification (v3.0) - Context

**Gathered:** 2026-07-19
**Status:** Ready for planning

<domain>
## Phase Boundary

Set up automated GitHub Actions for workspace checking, compilation, linting, next builds, and automated unit/mock test runs. Also integrate and verify a post-deployment E2E validation script.

Specifically, this phase anchors:
- Designing a GitHub Actions workflow (`.github/workflows/ci.yml`) to automatically run on pushes to `master` and pull requests.
- Enforcing compilation checks (`tsc`), lint checks (`pnpm -r lint`), Next.js builds (`pnpm -r build`), and test suite runs (`pnpm run test`).
- Ensuring the post-deployment E2E verification script (`production-verify.test.ts`) is fully tested and capable of running against live targets with security bypass headers.

</domain>

<decisions>
## Implementation Decisions

### CI/CD Workflow Setup
- **D-01:** Implement a GitHub Actions workflow at `.github/workflows/ci.yml` running on Node.js v22 and pnpm v9.
- **D-02:** Cache `node_modules` and Next.js build cache (`.next/cache`) in GitHub Actions using `actions/cache` or `pnpm/action-setup` cache capabilities to keep pipelines under 3 minutes.
- **D-03:** Enforce the following build pipeline stages:
  1. **Install Dependencies**: `pnpm install --frozen-lockfile`
  2. **Lint**: Run ESLint checking across the monorepo (`pnpm -r lint`)
  3. **Typecheck**: Verify TypeScript compiler checks pass (`pnpm -r exec tsc --noEmit` or standard workspace checks)
  4. **Build**: Run Next.js builds to verify Vercel build compatibility (`pnpm -r build`)
  5. **Test**: Run the full unit/mock test suite (`pnpm -r test`)

### E2E Post-Deployment Verification
- **D-04:** Ensure `production-verify.test.ts` is fully documented and testable locally using `TARGET_URL` and `TEST_VERIFICATION_SECRET` env variables.
- **D-05:** Configure the verification script to validate:
  1. Dynamic `/api/health` checking database and Redis connection statuses.
  2. Protected AI Coordinator endpoint `/api/command` with mock redirection payload and auth bypass secret header validation.
  3. Telemetry SSE endpoint `/api/telemetry/sse` reading and parsing initial stream data frames.

### the agent's Discretion
- The exact layout of the GitHub Actions workflow YAML configuration file.
- The use of dynamic parallelization or build caching configurations in CI/CD pipeline steps.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Configuration & Scripts
- `apps/admin/package.json` — Scripts including `test` and `test:verify`.
- `apps/admin/src/tests/production-verify.test.ts` — The post-deployment verification test script.
- `apps/admin/src/tests/run-all.ts` — The test runner script.

### Requirements & Roadmap
- `.planning/ROADMAP.md` — Goals and success criteria for Phase 11.
- `.planning/REQUIREMENTS.md` — Core specifications for DEPLOY-04.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- [apps/admin/src/tests/production-verify.test.ts](file:///apps/admin/src/tests/production-verify.test.ts): Script to query active deployments.
- [apps/admin/src/tests/run-all.ts](file:///apps/admin/src/tests/run-all.ts): The monorepo test execution suite.

### Established Patterns
- TSX compiler execution (`npx tsx`) inside tests.
- PNPM Workspace filtering parameters.

</code_context>

<specifics>
## Specific Ideas

- Enable local dry-run capabilities in GitHub Actions without database secrets by setting `USE_MOCK_REDIS=true` and allowing DB connection errors to be logged/skipped in mock tests.

</specifics>

<deferred>
## Deferred Ideas

- **Playwright E2E Browser Testing** — Deferred to Milestone v4.0 to prevent Clerk session limits from triggering quota failures.

</deferred>

---

*Phase: 11-ci-cd-pipeline-e2e-verification-v3-0*
*Context gathered: 2026-07-19*
