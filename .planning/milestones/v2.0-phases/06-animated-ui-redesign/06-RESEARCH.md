# Phase 6: Animated UI Redesign - Research

**Researched:** 2026-07-12
**Domain:** Frontend UI / React 19 / Framer Motion / shadcn
**Confidence:** HIGH

## Summary

This phase focuses on restyling the user interfaces of the Admin Command Center and the public Fan Portal with a unified Cyberpunk Glassmorphism styling language. We will integrate smooth overlay drawer animations using Framer Motion spring physics and click/hover micro-animations on interactive UI nodes to achieve a premium dashboard aesthetic.

**Primary recommendation:** Integrate Framer Motion spring transition layouts (`type: "spring", stiffness: 300, damping: 25`) with Tailwind CSS custom transparent backdrops (`backdrop-blur-md` or `backdrop-blur-lg` and custom neon borders) to ensure high-performance GPU-accelerated motion choreography.

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-01**: Implement **Cyberpunk Glassmorphism** styling across both applications.
  - Backdrops: Deep translucent obsidian containers (`rgba(15, 23, 42, 0.6)`) with `backdrop-blur-md` or `backdrop-blur-lg`.
  - Highlights: Glowing cyan (`#00f3ff` / `#22d3ee`) and hot pink (`#ff00ff`) gradients.
  - Borders: Thin, luminous glowing neon borders using CSS box-shadows.
- **D-02**: Integrate **Framer Motion spring physics** for primary layout overlays (drawers, sidebar panels, and dialogs) to feel interactive and responsive (e.g., `type: "spring", stiffness: 300, damping: 25`).
- **D-03**: Integrate responsive spring micro-animations (scale-up hover transitions, scale-down click feedback) on interactive elements (buttons, navigation tabs, cards).
- **D-04**: Apply **Mixed Density** layouts.
  - *Admin Dashboard:* Compact 8px grid spacing to maximize visible logs, sidebar modules, and live telemetry cards.
  - *Fan Portal:* Standard 12px-16px spacing scale with comfortable, finger-friendly mobile touch targets.
- **D-05**: Model the interfaces as a **Multi-Screen Workspace** in Stitch MCP, separating the Admin Command Center dashboard layout from the Fan Portal layout.

### the agent's Discretion
- Exact opacity levels for overlays and card backdrops.
- Exact spring stiffness and damping constants for micro-animations.
- Hover animation border-pulse speed coefficients.

### Deferred Ideas (OUT OF SCOPE)
- None — discussion stayed within Phase 6 styling scope.
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| UI-01 | Restyle Admin Command Center dashboard layout | Cyberpunk Glassmorphism theme, 8px grid layout spacing |
| UI-02 | Restyle Fan Portal dashboard layout | Cyberpunk Glassmorphism theme, standard 12-16px spacing targets |
| UI-03 | Integrate Framer Motion drawer/alert overlay transitions with micro-animations | Framer Motion layout animations, spring micro-animations on clicks/hovers |
</phase_requirements>

---

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Cyberpunk Glassmorphism styling | Browser / Client | CDN / Static | CSS styling layer, custom Tailwind configuration |
| Framer Motion layout transitions | Browser / Client | — | Client-side React motion animation engine |
| Micro-animations (click/hover) | Browser / Client | — | Responsive interaction feedback executed on the browser |

---

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| framer-motion | ^11.2.10 | Animation orchestration | [VERIFIED: npm registry] Native React 19 compatibility, supports declarative spring physical models. |
| shadcn | ^4.13.0 | Component scaffolding | [VERIFIED: npm registry] Scaffolds accessible base components using Radix primitives. |
| tailwindcss | ^3.4.4 | Utility-first styling | [VERIFIED: npm registry] Efficient, fast layout assembly with customized theme configurations. |
| lucide-react | ^0.395.0 | Vector icon sets | [VERIFIED: npm registry] Clean, optimized SVG icon collection. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| class-variance-authority | ^0.7.1 | Component variants | Scaffolding variant modifiers (e.g. primary vs. warning buttons) |
| tailwind-merge | ^3.6.0 | Class conflict merging | Merging conflicting Tailwind classes in shared packages |
| tw-animate-css | ^1.4.0 | Keyframe utility classes | Basic layout entrance micro-animations |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| framer-motion | react-spring | `react-spring` has larger bundle overhead and less seamless integration with Next.js Server Components. |

**Installation:**
```bash
# Already configured in monorepo dependencies
pnpm install
```

---

## Architecture Patterns

### System Architecture Diagram
```
User Interaction (Hover/Click/Toggle)
      │
      ▼
Event Listeners (Framer Motion Framer Triggers)
      │
      ▼
Animation Engine (Spring physical values calculated: stiffness=300, damping=25)
      │
      ▼
React 19 Re-render / GPU Transition Applied
      │
      ▼
DOM Update (Obsidian backdrop translucent filter + neon border pulse)
```

### Recommended Project Structure
```
apps/admin/src/
├── app/
│   └── (dashboard)/
│       └── layout.tsx         # Admin Dashboard Shell Layout
├── components/
│   └── ui/                   # shadcn core components (button, drawer, etc.)
└── stores/                   # Zustand store registers
```

### Pattern 1: Framer Motion Spring Drawer
```typescript
import { motion, AnimatePresence } from 'framer-motion';

export const SlideDrawer = ({ isOpen, onClose, children }: { isOpen: boolean; onClose: () => void; children: React.ReactNode }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop glass layer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-md"
          />
          {/* Obsidian drawer container */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-96 border-l border-cyan-500/50 bg-[#0c1324]/80 shadow-[0_0_15px_rgba(0,243,255,0.2)] p-6"
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
```

### Anti-Patterns to Avoid
- **Decorative Animation Loops:** Do not put infinite Framer Motion pulse loops on content cells; limit pulse effects strictly to active warning telemetry states or hover states to prevent CPU overhead.
- **Layout Thrashing:** Avoid nested layouts executing spring transition checks simultaneously. Keep layout motion components isolated.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Transition Overlays | Custom overlay mount states | Framer Motion `AnimatePresence` | Handles component unmounting phase animations automatically |
| Variant combinations | Manual string concatenation | `class-variance-authority` (cva) | Eliminates type-safety vulnerabilities in CSS class overrides |

---

## Environment Availability
Step 2.6: SKIPPED (no external dependencies identified beyond packages installed locally)

---

## Common Pitfalls

### Pitfall 1: Framer Motion Next.js Server Components Conflict
**What goes wrong:** Animated layout triggers throw errors because Next.js layout files default to Server Components.
**Why it happens:** Framer Motion relies heavily on React hooks (`useContext`, `useEffect`) which are client-only.
**How to avoid:** Always mark files containing animations with the `'use client'` directive at the top of the file.

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| CSS keyframes | Declarative Motion | 2024 / v11 | High performance hardware accelerated animations using spring parameters |

---

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Local monorepo dependency references resolve without package duplicates | Standard Stack | Build fails during layout routing checks |

---

## Open Questions

1. **Exact speed coefficient for pulsating hover glows**
   - What we know: Borders should glow neon cyan/pink.
   - What's unclear: If animation speed should be configurable via user settings.
   - Recommendation: Lock at a default pulse cycle of `2s` via CSS transitions.

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Next.js Build Compiler / tsx |
| Config file | tsconfig.json |
| Quick run command | `pnpm --filter @arenaos/admin build` |
| Full suite command | `pnpm build` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| UI-01 | Compile Admin Command Center layout with styling dependencies | integration | `pnpm --filter @arenaos/admin build` | ✅ |
| UI-02 | Compile Fan Portal layout with styling dependencies | integration | `pnpm --filter @arenaos/fan build` | ✅ |
| UI-03 | Build client transitions without runtime build failures | integration | `pnpm build` | ✅ |

### Sampling Rate
- **Per task commit:** Compile workspace packages (`pnpm build`)
- **Phase gate:** Success compile checklist validation.

---

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V5 Input Validation | yes | Sanitize any inputs in the simulation panels using Zod schema structures |

### Known Threat Patterns for Next.js

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| Client-side injection in text prompts | Tampering | Sanitize outputs via built-in Next.js rendering engines, avoid `dangerouslySetInnerHTML` |

---

## Sources

### Primary (HIGH confidence)
- Official `framer-motion` documentation on React transitions: [CITED: framer.com/motion]
- `shadcn` documentation on base presets: [CITED: ui.shadcn.com]
