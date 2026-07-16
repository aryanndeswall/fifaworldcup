# Roadmap: ArenaOS Serverless Migration

## Milestones

- ✅ **v1.0 MVP** — Phases 1-5 (shipped 2026-07-10)
- ✅ **v2.0 Operations** — Phases 6-8 (shipped 2026-07-16)
- ⏳ **v3.0 Deployment & Environment** — Phases 9-11 (in progress)

## Phases

<details>
<summary>✅ v1.0 MVP (Phases 1-5) — SHIPPED 2026-07-10</summary>

- [x] Phase 1: Cleanup & Database Setup (2/2 plans) — completed 2026-07-09
- [x] Phase 2: Gemini AI Command Gateway (1/1 plan) — completed 2026-07-09
- [x] Phase 3: Telemetry Stream & Simulation (1/1 plan) — completed 2026-07-09
- [x] Phase 4: Deployment & Verification (1/1 plan) — completed 2026-07-10
- [x] Phase 5: Monorepo Restructure & Auth (3/3 plans) — completed 2026-07-09

</details>

<details>
<summary>✅ v2.0 Operations (Phases 6-8) — SHIPPED 2026-07-16</summary>

- [x] Phase 6: Animated UI Redesign (3/3 plans) — completed 2026-07-12
- [x] Phase 7: Interactive GIS Maps (5/5 plans) — completed 2026-07-15
- [x] Phase 8: Ingress Analytics & Volunteer Dispatch (2/2 plans) — completed 2026-07-15

</details>

### ⏳ v3.0 Deployment & Environment (Phases 9-11)

- [ ] **Phase 9: Vercel & DB Setup**
  - **Goal**: Configure Vercel projects for the monorepo deployment and set up production Neon serverless database pooling limits and out-of-band schema migrations.
  - **Mapped Requirements**: [DEPLOY-01](file:///D:/fifaworldcup/.planning/REQUIREMENTS.md#L5-L6), [DEPLOY-02](file:///D:/fifaworldcup/.planning/REQUIREMENTS.md#L8-L9)
  - **Success Criteria**:
    - [ ] Merging a pull request triggers a Vercel staging deployment for only the modified apps (Admin or Fan) utilizing the workspace filter script.
    - [ ] Admin and Fan live deployments connect to separate database roles (read-write and read-only) with maximum active pooled connections capped at 1.
    - [ ] Schema changes are applied to the database during deployment pipelines before new routes receive traffic, without running migrations in serverless runtime functions.
- [ ] **Phase 10: Environment, Auth, & Health Checks**
  - **Goal**: Implement validation of staging and production environment configurations, integration of Clerk middleware wildcard sessions, connectionless Upstash Redis HTTP REST bindings, and dynamic health check endpoints.
  - **Mapped Requirements**: [DEPLOY-03](file:///D:/fifaworldcup/.planning/REQUIREMENTS.md#L11-L12), [DEPLOY-05](file:///D:/fifaworldcup/.planning/REQUIREMENTS.md#L17-L18)
  - **Success Criteria**:
    - [ ] Deployments immediately fail to build or start if any required environment variable is missing, displaying clear validation errors from Zod.
    - [ ] Navigating between subdomains (e.g., admin.arenaos.dev and fan.arenaos.dev) maintains a single wildcard Clerk auth session.
    - [ ] Server-Sent Events (SSE) telemetry endpoints query Upstash Redis strictly via HTTP REST endpoints and automatically close after 30 seconds to prevent runtime execution timeouts.
    - [ ] Fetching the dynamic `/api/health` path returns a validated JSON report verifying live connections to Neon DB and Upstash Redis without utilizing stale cached responses.
- [ ] **Phase 11: CI/CD Pipeline & E2E Verification**
  - **Goal**: Set up automated GitHub Actions for workspace checking and a production validation system bypassing auth.
  - **Mapped Requirements**: [DEPLOY-04](file:///D:/fifaworldcup/.planning/REQUIREMENTS.md#L14-L15)
  - **Success Criteria**:
    - [ ] Pushing to main triggers a GitHub Actions workflow that executes compilation type-checks, lints, next builds, and tests, failing the build on any error.
    - [ ] Post-deployment verification script runs against live Vercel deployments, successfully validating Clerk, Gemini AI, and Upstash services using secret test bypass headers.

## Progress

| Phase | Milestone | Plans Complete | Status | Completed |
|---|---|---|---|---|
| 1. Cleanup & Database Setup | v1.0 | 2/2 | Complete | 2026-07-09 |
| 2. Gemini AI Command Gateway | v1.0 | 1/1 | Complete | 2026-07-09 |
| 3. Telemetry Stream & Simulation | v1.0 | 1/1 | Complete | 2026-07-09 |
| 4. Deployment & Verification | v1.0 | 1/1 | Complete | 2026-07-10 |
| 5. Monorepo Restructure & Auth | v1.0 | 3/3 | Complete | 2026-07-09 |
| 6. Animated UI Redesign | v2.0 | 3/3 | Complete | 2026-07-12 |
| 7. Interactive GIS Maps | v2.0 | 5/5 | Complete | 2026-07-15 |
| 8. Ingress Analytics & Volunteer Dispatch | v2.0 | 2/2 | Complete | 2026-07-15 |
| 9. Vercel & DB Setup | v3.0 | 0/0 | Planned | — |
| 10. Environment, Auth, & Health Checks | v3.0 | 0/0 | Planned | — |
| 11. CI/CD Pipeline & E2E Verification | v3.0 | 0/0 | Planned | — |
