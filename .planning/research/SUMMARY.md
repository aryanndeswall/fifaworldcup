# Research Synthesis Summary — Milestone v2.0 (Operations & Visuals)

## Key Stack Additions
* **Interactive Maps:** `mapbox-gl@^3.4.0` & `react-map-gl@^7.1.7` (React wrappers).
* **Analytics Charts:** `recharts@^2.12.7` (Pure React SVG rendering, Tailwind compatible).
* **Animations:** `framer-motion@^11.2.10` (already active).

## Table Stakes Features
1. **Interactive GIS Map:** Replace image layouts with real-time vector map elements showcasing glowing zone overlays and route arrows.
2. **Smooth Layout Transitions:** slide-over drawers for incidents and emergency SOS screens, alert popups with spring physics, and hover scales.
3. **Data Graphs:** Live line and bar charts illustrating turnstile throughput and capacity metrics connected directly to Zustand telemetry stores.
4. **Reactive Dispatch:** Volunteer task checklist updates automatically on database dispatches without polling.

## Watch Out For
* **Hydration Warnings (Recharts):** Prerendering SVGs causes Next.js warnings. Fix by mounting charting components client-side only.
* **Canvas Resizing (Mapbox):** Ensure parent wrappers use fixed or relative heights (`h-[400px]`) and resize map objects to avoid visual collapse.
* **Ticking Reset (Framer Motion):** Standardize key attributes to keep motion states active across 3s ticks.
