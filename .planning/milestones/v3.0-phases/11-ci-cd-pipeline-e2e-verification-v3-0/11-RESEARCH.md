# Phase 11: CI/CD Pipeline & E2E Verification - Research

## CI/CD Workflow Architecture

To automate testing, typechecking, linting, and building across our `pnpm` monorepo workspace, we will configure a GitHub Actions workflow at `.github/workflows/ci.yml`.

### Node.js & Tooling Setup
- **Node.js:** Use `Node.js v22` (matching local development v22.20.0).
- **pnpm:** Use `pnpm v9` (monorepo workspaces manager).
- **Caching:** Configure caching for pnpm store directory and Next.js `.next/cache` directories for both apps (`apps/admin/.next/cache` and `apps/fan/.next/cache`) to minimize setup overhead and build times.

### Pipeline Stages & Executable Commands
1. **Workspace Installation:**
   ```bash
   pnpm install --frozen-lockfile
   ```
2. **Linting:**
   ```bash
   pnpm -r lint
   ```
3. **Typechecking:**
   ```bash
   # Run tsc typecheck inside the workspace apps and packages
   pnpm -r exec tsc --noEmit
   ```
4. **Build Verification:**
   ```bash
   # Build all packages and Next.js applications
   pnpm -r build
   ```
5. **Test Runs:**
   ```bash
   # Run the full unit/integration test suite
   pnpm run test
   ```

## E2E Post-Deployment Verification Architecture

The script `apps/admin/src/tests/production-verify.test.ts` is already fully implemented to query:
1. `/api/health` — verifying live connectivity status of database and cache.
2. `/api/command` (Clerk-protected) — utilizing the bypass header `x-arenaos-test-secret`.
3. `/api/telemetry/sse` — reading streaming telemetry snap ticks.

### Execution Parameters
The verification script resolves targets using:
- `TARGET_URL`: The deployment URL to check (e.g. `https://admin.arenaos.dev`).
- `TEST_VERIFICATION_SECRET`: The authorization bypass token matching the backend secret key.

Local test execution is run via:
```bash
cross-env TARGET_URL=http://localhost:3000 TEST_VERIFICATION_SECRET=arenaos_test_bypass_secret_8b594b29c9b0e271 tsx src/tests/production-verify.test.ts
```

## Validation Architecture

To ensure the CI/CD pipeline and E2E verification are correct:
- **CI/CD Pipeline Validation:** Check that GitHub Actions configuration file is syntactically valid and executes all required steps sequentially.
- **E2E Script Verification:** Confirm the verification script executes successfully when run against local dev servers as a mock run, and output returns exit code `0`.
