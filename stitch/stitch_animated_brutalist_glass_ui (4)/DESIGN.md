---
name: ArenaOS
colors:
  surface: '#0c1324'
  surface-dim: '#0c1324'
  surface-bright: '#33394c'
  surface-container-lowest: '#070d1f'
  surface-container-low: '#151b2d'
  surface-container: '#191f31'
  surface-container-high: '#23293c'
  surface-container-highest: '#2e3447'
  on-surface: '#dce1fb'
  on-surface-variant: '#bbc9cd'
  inverse-surface: '#dce1fb'
  inverse-on-surface: '#2a3043'
  outline: '#859397'
  outline-variant: '#3c494c'
  surface-tint: '#2fd9f4'
  primary: '#8aebff'
  on-primary: '#00363e'
  primary-container: '#22d3ee'
  on-primary-container: '#005763'
  inverse-primary: '#006877'
  secondary: '#4edea3'
  on-secondary: '#003824'
  secondary-container: '#00a572'
  on-secondary-container: '#00311f'
  tertiary: '#ffd2d3'
  on-tertiary: '#67001b'
  tertiary-container: '#ffaaaf'
  on-tertiary-container: '#a0002f'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#a2eeff'
  primary-fixed-dim: '#2fd9f4'
  on-primary-fixed: '#001f25'
  on-primary-fixed-variant: '#004e5a'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffdadb'
  tertiary-fixed-dim: '#ffb2b7'
  on-tertiary-fixed: '#40000d'
  on-tertiary-fixed-variant: '#92002a'
  background: '#0c1324'
  on-background: '#dce1fb'
  surface-variant: '#2e3447'
  active-cyan: '#22d3ee'
  status-emerald: '#34d399'
  critical-rose: '#f43f5e'
  warning-amber: '#f59e0b'
  border-slate: '#1e293b'
  surface-glass: rgba(15, 23, 42, 0.5)
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '800'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: '1.2'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  metric-lg:
    fontFamily: JetBrains Mono
    fontSize: 20px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: 0.05em
  metric-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.2'
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 10px
    fontWeight: '700'
    lineHeight: '1.0'
    letterSpacing: 0.1em
spacing:
  unit: 4px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 32px
  container-max: 1440px
---

## Brand & Style

The design system embodies a **Neo-Brutalist Glassmorphism** aesthetic, engineered for high-stakes environments where split-second decision-making is critical. It merges the raw, structural integrity of heavy borders and rigid grids with the sophisticated depth of high-fidelity blurred surfaces.

The visual narrative is inspired by **NASA Mission Control** and **Formula 1 Telemetry**: technical, high-density, and unapologetically functional. It targets three distinct user tiers: spectators needing intuitive navigation, volunteers operating in high-glare outdoor conditions, and command center operators managing complex spatial data. 

The emotional response should be one of **absolute precision and calm authority**. This is achieved through a "Dark Mode First" architecture that reduces eye strain in control rooms while using high-contrast chromatic accents to signal hierarchy and urgency.

## Colors

The system operates on a deep **Slate-950** foundation, ensuring maximum contrast for chromatic data overlays.

- **Primary (Cyan-400):** Used for active states, interactive UI elements, and primary focus actions.
- **Secondary (Emerald-400):** Reserved for "Operational/Success" status, online indicators, and verified task completions.
- **Tertiary (Rose-500):** Strictly for SOS triggers, critical incidents, and system-level failures.
- **Warning (Amber-500):** Utilized for high-occupancy alerts and moderate security warnings.
- **Neutrals:** A spectrum of Slates provides the structural scaffolding. `Slate-800` is the standard border color for neo-brutalist containers.

Maintain a **2px border width** for all interactive components to satisfy the neo-brutalist requirement, using the `border-slate` token to maintain grounding against the glass surfaces.

## Typography

Typography is used as a tool for information density management. 

- **Inter** handles the heavy lifting for UI controls, navigation, and long-form instructional content. It provides the necessary legibility for volunteers under direct sunlight.
- **JetBrains Mono** is utilized for "System Reality" data: GPS coordinates, time stamps, crowd density percentages, and the Command Console logs. 

Use `label-caps` for all secondary metadata and category headers to reinforce the "NASA Control Room" aesthetic. Large numeric metrics should always use `metric-lg` to ensure they are distinct from surrounding UI text.

## Layout & Spacing

The design system utilizes a **Rigid Grid** philosophy. All layouts must align to a 4px baseline grid to maintain the technical precision of the brand.

- **Desktop (Command Center):** 12-column fixed grid with 16px gutters. Side panels (Incident Feed, Roster) are pinned to the edges with a fixed width, while the Mapbox canvas takes the central fluid space.
- **Mobile (Fan/Volunteer):** 4-column fluid grid. Spacing is tighter to maximize information density, but touch targets must remain a minimum of 44px.

Intentional whitespace is used not for "airy" luxury, but for **visual separation of distinct data streams**. Use hard dividers (2px Slate-800) rather than large gaps to define content blocks.

## Elevation & Depth

Depth is established through **Tonal Stacking and Backdrop Blurs**, avoiding traditional soft shadows which conflict with the neo-brutalist aesthetic.

1.  **Floor:** `Slate-950` (Solid).
2.  **Surfaces:** `Slate-900` with 50% opacity and `backdrop-blur-md`. These "Glass Cards" must have a `2px` solid border of `Slate-800`.
3.  **Active/Floating Layers:** Surfaces like the SOS Overlay or Command Console use a higher blur (`backdrop-blur-xl`) and a slightly brighter border (`Slate-700`) to indicate they are closer to the user in the Z-space.

Never use diffused box-shadows. If a shadow is required for legibility on the map, use a **0-spread, high-opacity black drop shadow** to maintain the sharp, technical feel.

## Shapes

The design system adopts a **Sharp (0px)** roundedness level for all primary containers, cards, and buttons. This reinforces the "Industrial/Technical" nature of the OS. 

Sub-elements like status badges or small toggles may use a 2px radius only if necessary to distinguish them from standard buttons, but the default remains 90-degree corners. This creates a high-performance, engineering-first interface where every pixel feels intentional.

## Components

- **Buttons:** Rectangular with 2px borders. Primary buttons use a solid `Cyan-400` fill with black text. Secondary buttons are transparent with a `Slate-800` border and `Cyan-400` text.
- **Glass Cards:** The workhorse of the UI. `bg-slate-900/50`, `backdrop-blur-md`, and a `2px border-slate-800`.
- **Status Badges:** Use `JetBrains Mono` text. Severity is indicated by a solid color block: Critical (Rose), High (Amber), Normal (Emerald).
- **Input Fields:** Dark background (`Slate-950`), 2px border. On focus, the border transitions to `Cyan-400` with a subtle outer glow.
- **SOS Button:** A persistent, high-contrast element. Solid `Rose-500` with white text. It must feel "heavy" and dangerous to touch.
- **Command Console:** A terminal-style overlay. Uses `JetBrains Mono`, `bg-slate-950/90`, and displays "Reasoning Chains" in a dimmed `Slate-400` text to differentiate AI thought processes from executable actions.
- **Checklists (Volunteer):** High-contrast boxes that fill with `Emerald-400` when checked. Designed for rapid thumb interaction.