# Stack Additions Research — Milestone v2.0 (Operations & Visuals)

## Proposed Dependencies
* **Interactive Maps:** `mapbox-gl@^3.4.0` and `react-map-gl@^7.1.7` (React wrappers for Mapbox).
* **Map Types:** `@types/mapbox-gl@^3.1.0` (dev dependency).
* **Analytics Charts:** `recharts@^2.12.7` (Tailwind-friendly charting library built on SVG).
* **Animations:** `framer-motion@^11.2.10` (already installed).

## Rationale
* **Mapbox vs Static Images:** Interactive map controls require vector tile rendering, marker plotting, and fly-to transition methods. `react-map-gl` provides declarative React wrappers matching the existing functional page architecture.
* **Recharts vs Chart.js:** Recharts uses pure React components rendering inline SVG, enabling clean CSS-driven styling that fits tailwind stylesheets seamlessly without canvas rendering contexts.
