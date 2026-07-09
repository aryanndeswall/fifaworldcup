# Phase 1: Cleanup & Database Setup - Pattern Map

**Analysis Date:** 2026-07-09

## Files to be Created/Modified

### 1. Codebase Reorganization
- **Files Deleted:** All files under `apps/backend/`.
- **Files Relocated:** Move all contents of `apps/frontend/*` to the project root directory (`./`).
- **Files Modified:**
  - `package.json` (Root package configs, scripts, and monorepo workspaces removals).
  - `pnpm-workspace.yaml` (Deleted, since it's no longer a monorepo).
  - `tsconfig.json` (Adjust path aliases to `./src/*`).
  - `tailwind.config.js` and `postcss.config.js` (Adjust content directory path matching to `./src/app/**/*.{js,ts,jsx,tsx}`).

### 2. Database Connectivity
- **Files Created:**
  - `src/lib/db/index.ts` (Neon serverless PostgreSQL database client and connection pool).
  - `src/lib/db/schema.ts` (Drizzle schema definitions for zones, gates, and turnstiles).
- **Files Modified:**
  - `.env` (Injecting `DATABASE_URL` for Neon connection).

---

## Existing Analogs in the Codebase

### Zustand Store Pattern
- **Existing Analog:** [apps/frontend/src/stores/useCrowdStore.ts](file:///apps/frontend/src/stores/useCrowdStore.ts)
- **Pattern:** Simple Zustand client store for managing in-memory telemetry states.
```typescript
import { create } from 'zustand';

interface CrowdState {
  occupancy: Record<string, number>;
  setOccupancy: (zoneId: string, count: number) => void;
}

export const useCrowdStore = create<CrowdState>((set) => ({
  occupancy: {},
  setOccupancy: (zoneId, count) =>
    set((state) => ({
      occupancy: { ...state.occupancy, [zoneId]: count },
    })),
}));
```

### Next.js page layout
- **Existing Analog:** [apps/frontend/src/app/layout.tsx](file:///apps/frontend/src/app/layout.tsx)
- **Pattern:** Root layouts injecting global styles, providers, and HTML wrappers.

---

## Integration Points
- **Next.js Root Configs:** Relocating Next.js files to root requires ensuring that paths in `next.config.js` and `tsconfig.json` resolve correctly relative to the project root directory `./` rather than `./apps/frontend/`.

---
*Patterns mapped: 2026-07-09*
