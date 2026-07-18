# Requirements: Milestone v3.0 (Deployment & Environment)

## Scoped Requirements

### 1. Vercel Serverless Configuration (DEPLOY-01)
- [x] **DEPLOY-01**: Configure Vercel projects for `apps/admin` and `apps/fan` with monorepo build rules, outside-directory package loading, and workspace build filtering (`vercel-ignore.sh`).

### 2. Database & Cache Integration (DEPLOY-02)
- [x] **DEPLOY-02**: Implement Neon Serverless pgBouncer connection pooling limits (`max: 1` per serverless lambda, short idle timeouts) and set up out-of-band DB migrations in the deployment pipeline.

### 3. Production Environment & Auth Setup (DEPLOY-03)
- [x] **DEPLOY-03**: Implement build-time/runtime environment variable validation via Zod, configure production Clerk wildcard cookie session sharing, and connect connectionless Upstash Redis HTTP REST bindings.

### 4. CI/CD Automated Pipelines (DEPLOY-04)
- [ ] **DEPLOY-04**: Write GitHub Actions workflows running workspace linting (`next lint`), TypeScript compilation (`tsc`), Next.js builds (`next build`), and automated unit/mock test runs.

### 5. Health Monitoring & Live Verification (DEPLOY-05)
- [x] **DEPLOY-05**: Implement a non-pre-rendered `/api/health` dynamic check route querying Neon & Upstash, and integrate a post-deployment E2E test verification script (`production-verify.test.ts`) bypassing authentication via secret headers.

## Future Requirements (Deferred)
- **3D Stadium Models** — Defer rendering WebGL 3D meshes to Milestone v4.0.
- **Multilingual Support** — Coordinate interface translations deferred to Milestone v4.0.
- **Full E2E Playwright Runs on Every Push Commit** — Deferred to prevent API/Clerk quota exhaustion.

## Out of Scope
- **Persistent WebSocket Gateways** — WebSockets require a persistent container. Relies strictly on Server-Sent Events (SSE) and cache polling.
- **In-App Runtime Database Migrations** — Risky for serverless Route Handlers; migrations are strictly out-of-band in the build pipeline.

## Traceability Matrix

| Requirement ID | Phase | Plan | Verified |
|----------------|-------|------|----------|
| DEPLOY-01      | [Phase 9](file:///D:/fifaworldcup/.planning/ROADMAP.md#phase-9-vercel--db-setup) | [Plan 09-01](file:///D:/fifaworldcup/.planning/phases/09-vercel-db-setup-v3-0/09-01-PLAN.md) | Yes      |
| DEPLOY-02      | [Phase 9](file:///D:/fifaworldcup/.planning/ROADMAP.md#phase-9-vercel--db-setup) | [Plan 09-01](file:///D:/fifaworldcup/.planning/phases/09-vercel-db-setup-v3-0/09-01-PLAN.md) | Yes      |
| DEPLOY-03      | [Phase 10](file:///D:/fifaworldcup/.planning/ROADMAP.md#phase-10-environment-auth--health-checks) | —    | No       |
| DEPLOY-04      | [Phase 11](file:///D:/fifaworldcup/.planning/ROADMAP.md#phase-11-cicd-pipeline--e2e-verification) | —    | No       |
| DEPLOY-05      | [Phase 10](file:///D:/fifaworldcup/.planning/ROADMAP.md#phase-10-environment-auth--health-checks) | —    | No       |
