# Phase 6: Animated UI Redesign - Pattern Map

**Mapped:** 2026-07-12
**Files analyzed:** 5
**Analogs found:** 4 / 5

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `apps/admin/src/app/layout.tsx` | layout | render | `apps/admin/src/app/layout.tsx` | exact |
| `apps/fan/src/app/layout.tsx` | layout | render | `apps/fan/src/app/layout.tsx` | exact |
| `apps/admin/src/app/(dashboard)/overview/page.tsx` | page | request-response | `apps/admin/src/app/(dashboard)/overview/page.tsx` | exact |
| `apps/fan/src/app/page.tsx` | page | request-response | `apps/fan/src/app/page.tsx` | exact |
| `apps/admin/src/components/DispatchDrawer.tsx` | component | event-driven | none | no-analog |

---

## Pattern Assignments

### `apps/admin/src/app/layout.tsx` (layout, render)
**Analog:** `apps/admin/src/app/layout.tsx`

**SideRays background animation setup** (lines 33-47):
```typescript
import { SideRays } from "@arenaos/ui";

// Inside RootLayout:
<div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
  <SideRays
    speed={1.2}
    rayColor1="#22d3ee"
    rayColor2="#0c1324"
    intensity={1.2}
    spread={1.5}
    origin="top-right"
    tilt={15}
    saturation={1.0}
    blend={0.5}
    falloff={2.0}
    opacity={0.25}
  />
</div>
```

---

### `apps/admin/src/app/(dashboard)/overview/page.tsx` (page, request-response)
**Analog:** `apps/admin/src/app/(dashboard)/overview/page.tsx`

**Telemetry telemetry hook usage** (lines 32-42):
```typescript
import { useTelemetry } from '@/hooks/useTelemetry';

const { snapshot, connected, error } = useTelemetry();
const zones = snapshot?.zones ?? [];
const gates = snapshot?.gates ?? [];
```

---

## Shared Patterns

### Framer Motion Spring Transition
**Apply to:** Drawers, alerts, layouts
```typescript
import { motion } from 'framer-motion';

const springTransition = {
  type: "spring",
  stiffness: 300,
  damping: 25
};

// Excerpt:
<motion.div
  initial={{ x: '100%' }}
  animate={{ x: 0 }}
  exit={{ x: '100%' }}
  transition={springTransition}
>
```

---

## No Analog Found

Files with no close match in the codebase (planner should use RESEARCH.md patterns instead):

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| `apps/admin/src/components/DispatchDrawer.tsx` | component | event-driven | First interactive slide drawer component in the workspace |

---

## Metadata

**Analog search scope:** `apps/admin/src`, `apps/fan/src`, `packages/ui/src`
**Files scanned:** 15
**Pattern extraction date:** 2026-07-12
