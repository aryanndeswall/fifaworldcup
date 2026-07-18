# Phase 09: Vercel & DB Setup (v3.0) - Context

**Gathered:** 2026-07-16
**Status:** Ready for planning

<domain>
## Phase Boundary

Configure Vercel projects for the monorepo deployment and set up production Neon serverless database pooling limits and out-of-band schema migrations.

Specifically, this phase anchors:
- Setting up two separate Vercel projects for `apps/admin` and `apps/fan` with monorepo outside-directory builds enabled.
- Applying `scripts/vercel-ignore.sh` build-skip checking for each project.
- Updating `drizzle.config.ts` to map schemas and generate migrations into `packages/db/drizzle`.
- Setting up out-of-band migrations in the GitHub Actions build pipeline using direct database endpoints.
- Making connection pool parameters in `@arenaos/db` dynamic using environment variables.

Other environment setups (such as Clerk domains and Upstash Redis REST setups) belong to Phase 10.
</domain>

<decisions>
## Implementation Decisions

### Vercel Project Setup
- **D-01**: Deploy `apps/admin` and `apps/fan` as two separate Vercel projects. Enable "Include source files outside of the Root Directory in the Build Step" on both.
- **D-02**: Hook up `scripts/vercel-ignore.sh` inside Vercel's Ignored Build Step for both projects:
  - Admin project build ignore command: `bash ../../scripts/vercel-ignore.sh admin`
  - Fan project build ignore command: `bash ../../scripts/vercel-ignore.sh fan`

### Drizzle Configuration & Schema Setup
- **D-03**: Correct the schema target in the root `drizzle.config.ts` to `packages/db/src/schema.ts` and set the output directory for Drizzle schema files to `packages/db/drizzle`.

### Database Pooling & Migration Execution
- **D-04**: Execute database migrations out-of-band inside GitHub Actions pipelines before deploying Vercel build instances.
- **D-05**: Run Drizzle migrations targeting the direct database port (`5432` or direct host without `-pooler` prefix) and pass it as `MIGRATION_DATABASE_URL` in CI/CD variables to avoid session locks under pgBouncer transaction pooling.
- **D-06**: Configure connection pools in `packages/db/src/index.ts` to read pool sizes dynamically from `DB_POOL_MAX` (defaulting to `1` for serverless lambdas), keeping `idleTimeoutMillis: 10000` to quickly release connection slots.

### the agent's Discretion
- Name of migration files generated.
- Logging output details of migration execution tasks in the CI build log.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Local Source Files
- `drizzle.config.ts` — Drizzle CLI config definitions.
- `packages/db/src/index.ts` — Connection pooling configuration and database ORM instance.
- `packages/db/src/schema.ts` — Target tables definition.
- `scripts/vercel-ignore.sh` — Workspace change detection build skip tool.

### Research Notes
- `.planning/research/SUMMARY.md` — Synthesis of migration and pool requirements.
- `.planning/research/ARCHITECTURE.md` — Database pool limits and out-of-band pipeline structure.
- `.planning/research/PITFALLS.md` §1 & §2 — Monorepo builds and PgBouncer locks.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- [vercel-ignore.sh](file:///scripts/vercel-ignore.sh): Already implements file change checking; can be hooked directly to Vercel build profiles.
- [packages/db/src/index.ts](file:///packages/db/src/index.ts): Holds the `Pool` configurations, requiring simple environment variable lookups.

### Established Patterns
- Monorepo package references (`@arenaos/db`) imported locally using pnpm workspaces.

### Integration Points
- Vercel dashboard configuration panels.
- Root `drizzle.config.ts` schema lookup targets.

</code_context>

<specifics>
## Specific Ideas

- Check the git diff in `vercel-ignore.sh` to ensure we exit with `1` when files in `packages/` or the target app change, and exit with `0` to skip builds if no files changed.

</specifics>

<deferred>
## Deferred Ideas

- **Clerk Wildcard Sessions** — Deferred to Phase 10.
- **Upstash Redis HTTP REST Bindings** — Deferred to Phase 10.
- **Dynamic Health APIs (/api/health)** — Deferred to Phase 10.
- **GitHub Actions workflows** — Deferred to Phase 11.
- **production-verify.test.ts post-deployment E2E runs** — Deferred to Phase 11.

</deferred>

---

*Phase: 09-vercel-db-setup-v3-0*
*Context gathered: 2026-07-16*
