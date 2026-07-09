---
phase: 5
slug: monorepo-restructure-auth
status: approved
shadcn_initialized: false
preset: none
created: 2026-07-09
reviewed_at: 2026-07-09
---

# Phase 5 — UI Design Contract

> Visual and interaction contract for the Clerk authentication screen layouts and the monorepo split UI reorganization. Verified by gsd-ui-checker.

---

## Design System

| Property | Value |
|----------|-------|
| Tool | none |
| Preset | not applicable |
| Component library | none |
| Icon library | Google Material Symbols |
| Font | Mono (Courier New / SFMono-Regular / JetBrains Mono) |

---

## Spacing Scale

Declared values (must be multiples of 4):

| Token | Value | Usage |
|-------|-------|-------|
| xs | 4px | Icon-to-text spacing, input borders |
| sm | 8px | Button padding, small list item spacing |
| md | 16px | Card content padding, default layout margin |
| lg | 24px | Page content margins, section gaps |
| xl | 32px | Authentication form card outer padding |
| 2xl | 48px | Header-to-content page spacing |
| 3xl | 64px | Authentication layout vertical offset |

Exceptions: none

---

## Typography

| Role | Size | Weight | Line Height |
|------|------|--------|-------------|
| Body | 14px | Regular (400) | 1.5 |
| Label | 12px | Bold (700) | 1.2 |
| Heading | 20px | Black (900) | 1.2 |
| Display | 32px | Black (900) | 1.1 |

---

## Color

| Role | Value | Usage |
|------|-------|-------|
| Dominant (60%) | #070d1f | Background canvas, overall container background |
| Secondary (30%) | #191f31 | Card borders, sidebar, input backgrounds |
| Accent (10%) | #22d3ee | active borders, pulse indicators, primary CTA |
| Destructive | #f43f5e | Sign Out confirmation, error alerts |

Accent reserved for: Primary CTA button backgrounds, active text inputs, dashboard focus borders, and active status indicators.

---

## Copywriting Contract

| Element | Copy |
|---------|------|
| Primary CTA | "Sign In to Admin" |
| Empty state heading | "No active command center session" |
| Empty state body | "Authenticate with Clerk to monitor live arena telemetry and dispatch security incidents." |
| Error state | "Failed to authenticate session. Please retry or contact operations support." |
| Destructive confirmation | "Sign Out: Are you sure you want to end your active command center session?" |

---

## Registry Safety

| Registry | Blocks Used | Safety Gate |
|----------|-------------|-------------|
| none | none | not applicable |

---

## Checker Sign-Off

- [x] Dimension 1 Copywriting: PASS
- [x] Dimension 2 Visuals: PASS
- [x] Dimension 3 Color: PASS
- [x] Dimension 4 Typography: PASS
- [x] Dimension 5 Spacing: PASS
- [x] Dimension 6 Registry Safety: PASS

**Approval:** approved 2026-07-09
