# Phase 11: CI/CD Pipeline & E2E Verification - Patterns

## Files Impacted

### Created Files
- `.github/workflows/ci.yml` (Role: CI/CD Pipeline configuration)

### Modified Files
- `apps/admin/src/tests/production-verify.test.ts` (Role: E2E deployment verification test script)

## CI/CD Workflow Pattern
```yaml
name: CI

on:
  push:
    branches: [ master ]
  pull_request:
    branches: [ master ]

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
        with:
          version: 9
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm -r lint
      - run: pnpm -r exec tsc --noEmit
      - run: pnpm -r build
      - run: pnpm run test
```
