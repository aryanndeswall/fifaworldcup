# Phase 6: Animated UI Redesign - Context

**Gathered:** 2026-07-11
**Status:** Ready for planning

<domain>
## Phase Boundary

Restyle the Admin Command Center and public Fan Portal dashboards with a high-fidelity design theme, incorporating smooth Framer Motion drawers, alert overlays, and click/hover micro-animations. Functionality extensions (Mapbox integrations, analytics charts, and checklists) will be implemented in subsequent phases.

</domain>

<decisions>
## Implementation Decisions

### Curated Theme & Color Palette
- **D-01**: Implement **Cyberpunk Glassmorphism** styling across both applications.
  - Backdrops: Deep translucent obsidian containers (`rgba(15, 23, 42, 0.6)`) with `backdrop-blur-md` or `backdrop-blur-lg`.
  - Highlights: Glowing cyan (`#00f3ff` / `#22d3ee`) and hot pink (`#ff00ff`) gradients.
  - Borders: Thin, luminous glowing neon borders using CSS box-shadows.

### Animation Choreography & Motion Feel
- **D-02**: Integrate **Framer Motion spring physics** for primary layout overlays (drawers, sidebar panels, and dialogs) to feel interactive and responsive (e.g., `type: "spring", stiffness: 300, damping: 25`).
- **D-03**: Integrate responsive spring micro-animations (scale-up hover transitions, scale-down click feedback) on interactive elements (buttons, navigation tabs, cards).

### Layout Spacing & Grid Density
- **D-04**: Apply **Mixed Density** layouts.
  - *Admin Dashboard:* Compact 8px grid spacing to maximize visible logs, sidebar modules, and live telemetry cards.
  - *Fan Portal:* Standard 12px-16px spacing scale with comfortable, finger-friendly mobile touch targets.

### Stitch Screens Workspace
- **D-05**: Model the interfaces as a **Multi-Screen Workspace** in Stitch MCP, separating the Admin Command Center dashboard layout from the Fan Portal layout.

### the agent's Discretion
- Exact opacity levels for overlays and card backdrops.
- Exact spring stiffness and damping constants for micro-animations.
- Hover animation border-pulse speed coefficients.

</decisions>

<canonical_refs>
## Canonical References

No external specs or ADR documents exist for this phase — requirements are fully captured in the decisions above.

</canonical_refs>

<specifics>
## Specific Ideas

- Integrate visual components utilizing rules from the `ui-ux-pro-max` skill.
- Draw inspiration from React Bits animation styles for glowing text, spring triggers, and animated layout cards.
- Always run interactive design interviews before refactoring the frontend codebase layout files.

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- [SideRays component](file:///packages/ui/src/SideRays.tsx): The canvas-based interactive background animation, imported in both layout structures.
- [useCrowdStore](file:///apps/admin/src/stores/useCrowdStore.ts) / [useIncidentStore](file:///apps/admin/src/stores/useIncidentStore.ts): Base stores holding active incident list states.

### Established Patterns
- Next.js 15 Tailwind configuration mapping theme tokens under `tailwind.config.js` in both applications.
- Next.js 15 middleware routing bypassing authentication under dummy testing keys (already configured and tested).

### Integration Points
- [apps/admin/src/app/layout.tsx](file:///apps/admin/src/app/layout.tsx) and [apps/fan/src/app/layout.tsx](file:///apps/fan/src/app/layout.tsx) for layout styling.
- Main dashboard and page view components in both apps.

</code_context>

<deferred>
## Deferred Ideas

- None — discussion stayed within Phase 6 styling scope.

</deferred>

---

*Phase: 06-animated-ui-redesign*
*Context gathered: 2026-07-11*
