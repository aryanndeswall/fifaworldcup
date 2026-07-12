# Phase 7: Interactive GIS Maps (v2.0) - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-07-13
**Phase:** 07-interactive-gis-maps-v2-0
**Areas discussed:** Map Style & Hosting, Node Visualization, Route Path Animations, Map Layout & HUD Integration

---

## Map Style & Hosting

| Option | Description | Selected |
|--------|-------------|----------|
| Mapbox with Custom Cyberpunk Style | Needs MAPBOX_ACCESS_TOKEN; allows neon vector styling matching the cyberpunk HUD | ✓ |
| Mapbox with Standard Dark Style | Needs MAPBOX_ACCESS_TOKEN; clean and simple dark layout | |
| Leaflet with CartoDB Dark Matter tiles | No API key needed; raster tiles, simple Leaflet setup | |

**User's choice:** Mapbox with Custom Cyberpunk Style
**Notes:** Custom developer-created style will override styling properties dynamically, with standard Mapbox Dark as a baseline/fallback.

---

## Node Visualization

| Option | Description | Selected |
|--------|-------------|----------|
| Custom Pulsing SVG Markers | Uses framer-motion or CSS animations to pulse with glowing halos color-coded by occupancy severity | ✓ |
| Standard Mapbox HTML Markers | Simple colored dots with static text labels | |
| Canvas-based Layer | Rendered directly on canvas for high performance, styled via Mapbox layers | |

**User's choice:** Custom Pulsing SVG Markers
**Notes:** Halo color states will match the `SEVERITY_COLORS` defined in the application client views.

---

## Route Path Animations

| Option | Description | Selected |
|--------|-------------|----------|
| Animated Glowing Dashed Paths | Uses SVG stroke-dasharray animations to show the direction and speed of crowd flow | ✓ |
| Static Solid Glowing Lines | Solid vector lines using theme color overrides | |
| Animated Particle/Dot Flow | Rendered via Canvas/WebGL following coordinate paths | |

**User's choice:** Animated Glowing Dashed Paths
**Notes:** Motion path animations will trigger when redirection plans are active.

---

## Map Layout & HUD Integration

| Option | Description | Selected |
|--------|-------------|----------|
| Replace Central Grid | The Map becomes the main center canvas. Zone list and Gate status become floating HUD panels or sidebar overlays | ✓ |
| Split View | Horizontal or vertical division, rendering both the map and the cards grid | |
| Minimized Preview | Map is a small card in the corner that can be expanded to fullscreen | |

| Option (Marker Click) | Description | Selected |
|--------|-------------|----------|
| Floating Cyberpunk Popup | Translucent glass popup at marker coordinates displaying real-time throughput metrics and occupancy gauge | ✓ |
| Highlight Sidebar Feed | Clicking map node focuses/scrolls the sidebar feed to that gate/turnstile | |
| Simple Tooltip | Tiny hover tooltip with name and occupancy count | |

**User's choice:** Replace Central Grid, and use Floating Cyberpunk Popups.
**Notes:** Zones list cards grid is relocated to overlay panels or HUD indicators to make space for the full-screen interactive Map canvas.

---

## the agent's Discretion

*   Marker animation frequency settings.
*   Route line styling values (opacity, line width).
*   Mock gate lat/long coordinates layout representing stadium perimeter turnstiles.
