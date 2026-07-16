# UI/UX Specification: Ingress Analytics & Volunteer Dispatch (v2.0)

This specification defines the visual design tokens, component layouts, custom SVG chart parameters, and interactive states for **Phase 8: Ingress Analytics & Volunteer Dispatch (v2.0)**. It serves as the design contract for frontend development, ensuring compatibility with Next.js 15, React 19, and the project's visual system.

---

## 1. Visual Identity & Design Tokens

To maintain the project's tactical digital-twin aesthetic, all elements must strictly adhere to the following design tokens.

### A. Color Palette

| Token Name | Hex Code / Tailwind Class | Application / Meaning |
| :--- | :--- | :--- |
| **Obsidian Dark** | `#0c1324` | Primary app background |
| **Obsidian Sheet** | `#0f172a` | Panel / Card container background |
| **Translucent Glass** | `rgba(15, 23, 42, 0.7)` | Floating HUD overlays (requires `backdrop-blur-md`) |
| **Neon Cyan** | `#00f3ff` / `#22d3ee` | Primary accent, normal status, telemetry highlights |
| **Hot Pink** | `#ff00ff` | Urgent actions, dispatch alerts, medium-high severity |
| **Neon Green** | `#34d399` | Positive status, successful checks, logs sync ok |
| **Rose Alert** | `#f43f5e` | Critical status, active alerts, error logs |
| **Amber Warning** | `#f59e0b` | Elevated congestion, connection warning |
| **Muted Slate** | `#bbc9cd` | Secondary labels, descriptions, inactive states |
| **Text Primary** | `#dce1fb` | Standard text, readable telemetry |
| **Slate Border** | `#1e293b` | Grid lines, component borders |
| **Deep Standby** | `#070d1f` | Inactive standby state card backgrounds |

### B. Typography

- **General Layouts / Labels**: Sans-serif typeface system (`font-sans`) using Inter or Outfit-style clean sans-serif fonts.
- **Telemetry / Terminal Logs**: Monospace typeface system (`font-mono`) using JetBrains Mono or SF Mono for aligned numerical telemetry, logs, time codes, and grid values.

#### Component-Specific Typography Specifications

| Component / Element | Font Family | Font Size | Font Weight | Line Height |
| :--- | :--- | :--- | :--- | :--- |
| **Gate Diagnostics Chart: Title Label** | Monospace (`font-mono`) | `10px` (`text-[10px]`) | `700` (`font-bold`) | `12px` (`leading-3`) |
| **Gate Diagnostics Chart: Telemetry Readout** | Monospace (`font-mono`) | `12px` (`text-xs`) | `700` (`font-bold`) | `14px` (`leading-[14px]`) |
| **Gate Diagnostics Chart: Status Legend** | Monospace (`font-mono`) | `8px` (`text-[8px]`) | `400` (`font-normal`) | `10px` (`leading-2.5`) |
| **Capacity HUD: Header Button** | Monospace (`font-mono`) | `10px` (`text-[10px]`) | `700` (`font-bold`) | `12px` (`leading-3`) |
| **Capacity HUD: Zone Labels** | Monospace (`font-mono`) | `10px` (`text-[10px]`) | `600` (`font-semibold`) | `12px` (`leading-3`) |
| **Capacity HUD: Percentage Readouts** | Monospace (`font-mono`) | `10px` (`text-[10px]`) | `700` (`font-bold`) | `12px` (`leading-3`) |
| **Volunteer Portal: Connection Status Bar** | Sans-serif (`font-sans`) | `12px` (`text-xs`) | `700` (`font-bold`) | `16px` (`leading-4`) |
| **Volunteer Portal: Duty Role Button Text** | Sans-serif (`font-sans`) | `12px` (`text-xs`) | `600` (`font-semibold`) | `14px` (`leading-[14px]`) |
| **Volunteer Portal: Task Card Headers** | Sans-serif (`font-sans`) | `14px` (`text-sm`) | `700` (`font-bold`) | `18px` (`leading-[18px]`) |
| **Volunteer Portal: Severity Badges** | Sans-serif (`font-sans`) | `10px` (`text-[10px]`) | `700` (`font-bold`) | `12px` (`leading-3`) |
| **Volunteer Portal: Action CTAs** | Sans-serif (`font-sans`) | `14px` (`text-sm`) | `700` (`font-bold`) | `18px` (`leading-[18px]`) |

### C. Spacing Scale & Layout Constraints

- **Admin Command Dashboard**: Uses a **compact 8px grid spacing scale** (`p-2`, `p-4`, `gap-2`, `space-y-2`) to maximize screen real estate for GIS maps and analytics HUD overlays.
- **Fan / Volunteer Portal**: Uses a **standard 12px-16px grid spacing scale** (`p-4`, `p-5`, `gap-4`, `space-y-4`) to ensure fat-finger touch compliance on mobile devices.

---

## 2. Component 1: Live Gate Throughput Area Chart

Nested within the floating **Gate Diagnostics Overlay** card on the map canvas. It displays real-time ingress telemetry trends for the selected gate over the last 10 ticks.

```
+--------------------------------------------------------+
| [G-A] GATE A DIAGNOSTICS                   [x] CLOSE   |
+--------------------------------------------------------+
| Throughput Rate: 142 pax/min                           |
|                                                        |
|   150 -+ - - - - - - - - - - - - - - - - - *--*        |
|        |                                 /     \       |
|   100 -+ - - - - - - - - - - *----------*       \      |
|        |                    /                    *     |
|    50 -+ - - - - *---------*                            |
|        |        /                                      |
|     0 -+-------*---------------------------------      |
|        +-------|---------|---------|---------|---      |
|               -10s      -8s       -4s       Now        |
+--------------------------------------------------------+
```

### A. Dimensions & SVG Viewbox (4px Spacing Rule Compliance)
- **Container Viewbox**: `width={240}`, `height={120}`
- **Viewport Bounds**:
  - `paddingLeft = 32` (Allocated for Y-axis text labels)
  - `paddingRight = 8`
  - `paddingTop = 8`
  - `paddingBottom = 20` (Allocated for X-axis labels)
  - `chartWidth = 200`
  - `chartHeight = 92`
  - *Note: Combined coordinates total $32 + 200 + 8 = 240\text{px}$ width and $8 + 92 + 20 = 120\text{px}$ height, strictly matching 4px spacing boundaries.*

### B. Math & Point Scaling
- Let $N$ be the history queue length (capped at 10 ticks).
- Let $v_i$ be the throughput value (pax/min) at index $i \in [0, N-1]$.
- Let $V_{\text{max}}$ be $\max(\{v_0 \dots v_{n-1}\}, 200)$.
- **X-Coordinate**: $x_i = 32 + \frac{i}{N-1} \times 200$
- **Y-Coordinate**: $y_i = 8 + 92 - \left(\frac{v_i}{V_{\text{max}}}\right) \times 92 = 100 - \left(\frac{v_i}{V_{\text{max}}}\right) \times 92$

### C. Visual Elements & Styling
- **Area Fill Path (`d`)**: A closed path starting at `(x_0, 100)`, trailing through all `(x_i, y_i)` coordinates, down to `(x_{n-1}, 100)`, closing back to `(x_0, 100)`.
  - **Fill Color**: SVG linear gradient (`glowArea`) fading from Neon Cyan `#00f3ff` with `stopOpacity={0.3}` at top to `#00f3ff` with `stopOpacity={0.0}` at bottom.
- **Line Stroke Path (`d`)**: An open path connecting all `(x_i, y_i)` coordinates.
  - **Stroke Color**: Neon Cyan (`#00f3ff`)
  - **Stroke Width**: `2px`
  - **CSS Transition**: `transition-all duration-300 ease-out`
- **Data Points**: Render a circle at each coordinates vertex.
  - `r={2.5}`, `fill="#0c1324"` (matches background), `stroke="#00f3ff"`, `strokeWidth={1.5}`.
- **Grid Lines**: Horizontal dashed lines (`strokeDasharray="2 2"`) rendered at 25%, 50%, 75%, and 100% of $V_{\text{max}}$.
  - **Grid Color**: Slate-800 (`#1e293b`)
- **Axis Text**: Styled via the specific font tokens in Section 1.B (8px font-mono for axes). Right-align Y-axis labels.

### D. Interactivity & Accessibility (ARIA)
- **Hover Tooltip**: When hovering near a data vertex, display a vertical dashed indicator line (`stroke="#ff00ff"`) and a floating overlay containing the active value (e.g. `142 pax/min`) at the cursor coordinates.
- **Gate Selection Transitions**: Wrapped in React 19 `useTransition` to prevent frame drops during SVG geometry recalculation.
- **Accessibility Requirements**:
  - The chart card container must contain `aria-live="polite"` on the numeric telemetry readout to announce live updates to assistive technology.
  - The close button must have `aria-label="Close Diagnostics"`.

### E. Copywriting & Text Assets
All text labels must strictly use the font family, sizes, weights, and line heights declared in the Section 1.B Typography specifications:
- **Title Label**: `GATE DIAGNOSTICS: {GATE_ID}` (applied styles: `font-mono text-[10px] font-bold leading-3`)
- **Telemetry Readout**: `{RATE} PAX/MIN` (e.g. `142 PAX/MIN`) (applied styles: `font-mono text-xs font-bold leading-[14px]`)
- **Status Legend**: `FLOW RATE TELEMETRY (10s WINDOW)` (applied styles: `font-mono text-[8px] font-normal leading-2.5`)
- **Error State**: `NO ACTIVE DATA STREAM` (Rendered center-aligned in `#f43f5e` if data stream fails, applied styles: `font-mono text-[10px] font-bold leading-3`).

---

## 3. Collapsible Stadium Capacity HUD

A floating panel positioned on the map canvas displaying real-time occupancy distribution across zone categories.

```
+--------------------------------------------------+
| [-] ZONE CAPACITY DISTRIBUTION HUD               |
+--------------------------------------------------+
| ZA: [████████████████████████████░░░░░] 78%      |
| ZB: [████████████████████████████████░] 96%      |
| ZC: [██████████░░░░░░░░░░░░░░░░░░░░░░] 33%      |
| ZD: [██████████████████████░░░░░░░░░░] 66%      |
+--------------------------------------------------+
```

### A. Structure & Layout
- **Panel Container**: `w-[220px] bg-[#0c1324]/80 border-2 border-[#1e293b] backdrop-blur-md shadow-lg p-3 font-mono`
- **Collapsible Toggle**: Brutalist header button spanning full width. Clicking triggers a vertical slide/collapse animation via Framer Motion.
  - **Header Button Text**: Dynamic label matching collapsed state. Applied styles: `font-mono text-[10px] font-bold leading-3`.
  - **Icon**: Lucide `chevron-down` or material symbol `expand_more` (rotates 180 degrees when collapsed).
  - **ARIA Properties**:
    - The toggle button must include `aria-expanded="true"` (when HUD is expanded) or `aria-expanded="false"` (when HUD is collapsed).
    - The toggle button must contain `aria-controls="capacity-hud-content"` referencing the list content container ID.
    - The collapsible panel must render with `id="capacity-hud-content"`.

### B. SVG Chart Specs (4px Spacing Rule Compliance)
- **Viewport Dimensions**: `width={220}`, `height={112}`
- **Horizontal Bar Geometry**:
  - **Bar Height**: `12px`
  - **Vertical Row Spacing (Bar Spacing)**: `16px`
  - **Left Padding**: `44px` (Zone labels alignment)
  - **Right Padding**: `36px` (Percentage readout alignment)
  - **Track Width**: `140px` ($220 - 44 - 36 = 140\text{px}$)
  - **Bar Positioning Calculations**:
    - Top Padding: `8px`
    - Bar 0 (ZA): $y_0 = 8\text{px}$
    - Bar 1 (ZB): $y_1 = 36\text{px}$
    - Bar 2 (ZC): $y_2 = 64\text{px}$
    - Bar 3 (ZD): $y_3 = 92\text{px}$
    - *Bottom of Bar 3 reaches $104\text{px}$, leaving exactly $8\text{px}$ bottom padding matching the $112\text{px}$ viewport height.*
- **Background Track**: `rect` with `fill="#1e293b"`, `rx={1}`.
- **Foreground Capacity Fill**: `rect` with dynamic width:
  $$\text{width} = \frac{\text{percentFull}}{100} \times 140\text{px}$$
  - **Neon Glow Aura**: SVG filter `#neonGlow` applied dynamically to the fill rect.

```xml
<filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
  <feGaussianBlur stdDeviation="2" result="blur" />
  <feMerge>
    <feMergeNode in="blur" />
    <feMergeNode in="SourceGraphic" />
  </feMerge>
</filter>
```

### C. Severity Color Mappings
The fill bar color shifts dynamically based on congestion thresholds:

| Congestion Level | Capacity Percentage Range | Color | Token Name |
| :--- | :--- | :--- | :--- |
| **Normal** | `0% - 69.9%` | `#00f3ff` | Neon Cyan |
| **Elevated** | `70% - 84.9%` | `#f59e0b` | Amber Warning |
| **Congested** | `85% - 94.9%` | `#ff00ff` | Hot Pink |
| **Critical** | `95% - 100%` | `#f43f5e` | Rose Alert |

### D. Copywriting
All copywriting elements must apply the typographic rules specified in Section 1.B:
- **Collapsed Button State**: `[+] SHOW CAPACITY HUD` (applied styles: `font-mono text-[10px] font-bold leading-3`)
- **Expanded Button State**: `[-] HIDE CAPACITY HUD` (applied styles: `font-mono text-[10px] font-bold leading-3`)
- **Zone Labels**: `ZA`, `ZB`, `ZC`, `ZD` (applied styles: `font-mono text-[10px] font-semibold leading-3`)
- **Percentage Readouts**: `{PERCENT}%` (e.g. `78%`) (applied styles: `font-mono text-[10px] font-bold leading-3`)
- **Empty state**: `WAITING FOR STREAM` (flashing `#bbc9cd`)

---

## 4. Volunteer Client Page (`/volunteer`)

A mobile-first portal optimized for volunteer staff. It displays active role settings, real-time incoming dispatches, checklist progression, and live sync status logs.

```
+-------------------------------------------------------+
|  [Radio Icon] ACTIVE ON MESH CHANNEL             (o)  |
+-------------------------------------------------------+
| SELECT DUTY ROLE                                      |
| +-------------------------+ +-----------------------+ |
| | [Med] MEDICAL UNIT      | | [Sec] SECURITY UNIT   | |
| +-------------------------+ +-----------------------+ |
| | [Ops] HARDWARE OPS      | | [Vol] GENERAL STAFF   | |
| +-------------------------+ +-----------------------+ |
+-------------------------------------------------------+
| ACTIVE TASK: SEC-4 • GATE A             [CRITICAL]    |
| Queue Overflow Check                                  |
| Check gate scanner status. Deploy queue barrier       |
| tapes and redirect incoming spectators.               |
|                                                       |
| [x] CHECK GATE STATUS                                 |
| [ ] DEPLOY BARRIERS                                   |
|                                                       |
| +---------------------------------------------------+ |
| |                   COMPLETE TASK                   | |
| +---------------------------------------------------+ |
+-------------------------------------------------------+
| RADIO SYNC LOG                                        |
| [14:22:01] CMD: Congestion increasing at Gate A       |
| [14:22:15] SYS: Automated dispatch to Sec-4           |
| [14:23:01] VOL: Accepted task #294                    |
| _                                                     |
+-------------------------------------------------------+
```

### A. Page Layout
- **Container**: `max-w-md mx-auto w-full px-4 pt-24 pb-8 flex flex-col gap-6 font-sans`
- **Theme**: Obsidian Background `#0c1324` with cyberpunk glass panel elements (`.glass-panel`).

### B. Connection Shift Status Bar
- Visualizes mesh network socket connection.
- **Layout**: Centered flexbox banner.
- **ARIA Properties**:
  - The banner element must have `aria-live="polite"` to dynamically announce network status transitions.
  - The toggle control must be annotated with `role="switch"`, `aria-checked="true" | "false"` (matching online status), and `aria-label="Shift Connection Status"`.
- **States & Switch Slider Copywriting Verbs**:
  - **Online**: Background `bg-[#34d399]/10`, border `border-[#34d399]`, text `#34d399`. Radio icon pulses. Shift bar text: `ACTIVE ON MESH COORDINATE CHANNEL` (applied styles: `font-sans text-xs font-bold leading-4`). Toggle switch slider floats right and displays explicit text verb label: **`GO OFFLINE`**.
  - **Offline**: Background `bg-[#0c1324]`, border `border-[#1e293b]`, text `#bbc9cd`. Shift bar text: `SHIFT LOGGED OFFLINE` (applied styles: `font-sans text-xs font-bold leading-4`). Toggle switch slider floats left and displays explicit text verb label: **`GO ONLINE`**.
  - **Reconnecting**: Background `bg-[#f59e0b]/10`, border `border-[#f59e0b]`, text `#f59e0b`. Shift bar text: `CONNECTION INTERRUPTED. RETRYING...` (applied styles: `font-sans text-xs font-bold leading-4`). Toggle switch slider is disabled/locked showing text verb label: **`RECONNECTING...`**.

### C. Duty Role Selector
- Allows testing of dynamic incident-to-checklist mappings.
- **Layout**: 2-column grid container.
- **ARIA Properties**:
  - The selector group container must have `role="radiogroup"`, `aria-label="Select Duty Role"`.
  - Each button must function as `role="radio"`, with `aria-checked="true" | "false"` mapping to the selected state.
- **Interactive State**:
  - **Active**: `bg-[#00f3ff] text-[#0c1324] border-[#00f3ff] shadow-[2px_2px_0_#0c1324] scale-[0.98]`
  - **Inactive**: `bg-[#0c1324] text-[#bbc9cd] border-[#1e293b] hover:border-[#bbc9cd]`
- **Button Typography**: Applied styles: `font-sans text-xs font-semibold leading-[14px]` (referencing typography table).
- **Button Tokens**:
  1. **Medical Team**: Icon `medical_services` (Material Symbol), Role payload: `'medical'`
  2. **Security Unit**: Icon `security` (Material Symbol), Role payload: `'security'`
  3. **Hardware/Ops**: Icon `construction` (Material Symbol), Role payload: `'ops'`
  4. **General Staff**: Icon `person` (Material Symbol), Role payload: `'volunteer'`

### D. Dynamic Task Card States & Transitions
The active task card renders dynamically based on the current user state. The task container must have `aria-live="assertive"` to immediately announce incoming dispatch alerts to screen readers.

#### State 1: Offline Standby
- **Trigger**: Shift toggle is offline.
- **Background**: Deep Standby `#070d1f` with dashed border `border-[#1e293b]`.
- **Copy**: `AWAITING VOLUNTEER LOGIN. Toggle shift status online to subscribe to telemetry dispatches.`

#### State 2: Standby Active
- **Trigger**: Shift toggle is online, but no incidents are currently streamed matching the active role.
- **Background**: Deep Standby `#070d1f` with border `border-[#1e293b]`.
- Pulsing Green Indicator Light.
- **Copy**: `STANDBY ACTIVE. Awaiting command center dispatches. Mesh connection healthy.`

#### State 3: Pending Acceptance (Dispatch Received)
- **Trigger**: Telemetry stream broadcasts an active incident matching the selected role.
- **Border**: `border-4 border-[#ff00ff]` (Urgent Pink)
- **Shadow**: Brutalist hard shadow `shadow-[6px_6px_0_#ff00ff]`
- **Header Typography**: Applied styles: `font-sans text-sm font-bold leading-[18px]`
- **Severity Badges Typography**: Applied styles: `font-sans text-[10px] font-bold leading-3`
- **Severity Badges**:
  - `critical` -> Red `bg-[#f43f5e] text-white`
  - `high` -> Pink `bg-[#ff00ff] text-white`
  - `medium` -> Orange `bg-[#f59e0b] text-[#070d1f]`
  - `low` -> Cyan `bg-[#00f3ff] text-[#070d1f]`
- **Action CTA**: **`ACCEPT DISPATCH`** (applied styles: `font-sans text-sm font-bold leading-[18px]`, double-border cyberpunk action button).
- *Interaction constraints: Checklist item checkboxes are disabled/unclickable in this state.*

#### State 4: Accepted (Task In-Progress)
- **Trigger**: User clicks `ACCEPT DISPATCH`.
- **Border**: Transitions to Neon Cyan `border-4 border-[#00f3ff]`
- **Shadow**: `shadow-[6px_6px_0_#00f3ff]`
- **Checklist**: Checklist items become interactive (clickable).
- **Action CTA**: Transitions to **`COMPLETE TASK`** (applied styles: `font-sans text-sm font-bold leading-[18px]`). Disabled until all checklist checkboxes are clicked.

#### State 5: Resolving & Syncing
- **Trigger**: User clicks `COMPLETE TASK`.
- Card overlay displays glass panel loading mask with spin telemetry animation.
- **Copy**: `SYNCHRONIZING RESOLUTION TO COORDINATOR CORE...`

### E. Checklist Component Details
- **Interactivity**: Bounding checkbox touch target size must be **`44x44px`** to comply with mobile touch targets and prevent misclicks on standard mobile viewports.
- **ARIA Properties**: Checkbox buttons must have `role="checkbox"`, `aria-checked="true" | "false"`, and `aria-label="{Checklist item label text}"`.
- **Checked State Styling**: Checkbox fills with Neon Cyan (`#00f3ff`), checkmark icon (Lucide `Check` / material symbol `check`) renders in black `#0c1324`. Label text inherits `line-through` style with opacity reduction to exactly **`opacity-60`** to maintain readable contrast on dark backgrounds.
- **Category Checklist Copywriting Map**:

| Incident Category | Checklist Item Details (Copy) |
| :--- | :--- |
| **medical** | 1. Retrieve responder kit (AED/First Aid)<br>2. Locate casualty in designated zone<br>3. Perform primary check (Airway/Circulation)<br>4. Stabilize patient & await ambulance handoff |
| **security** | 1. Establish perimeter & isolate incident zone<br>2. De-escalate physical or verbal conflict<br>3. Request backup if situation is critical<br>4. Escort disruptive fans to closest exit |
| **crowd** | 1. Deploy yellow barrier tape at gate queue lanes<br>2. Activate megaphone alerts for spectator direction<br>3. Redirect incoming fans to low-congestion Gate C<br>4. Confirm ingress flow normalization |
| **infrastructure**| 1. Check power supply of gate terminal nodes<br>2. Reboot turnstile node server & network switch<br>3. Perform latency loopback ping verification<br>4. Confirm sensor data transmission in syslogs |

### F. Radio Sync Log Terminal Panel
- **Visual Container**: `bg-black border-2 border-[#34d399] p-4 font-mono text-[10px] flex flex-col gap-2 max-h-40 overflow-y-auto shadow-[inset_0_0_10px_rgba(52,211,153,0.1)]`
- **Output Styling**:
  - `[HH:MM:SS] SYS: <msg>` -> Gray-green `#34d399/70` (System diagnostics)
  - `[HH:MM:SS] CMD: <msg>` -> Bright green `#34d399` (Command center instructions)
  - `[HH:MM:SS] VOL: <msg>` -> Cyan `#00f3ff` (Volunteer telemetry actions)
  - `[HH:MM:SS] ERR: <msg>` -> Alert rose `#f43f5e` (Network drops / connection errors)
- **Caret cursor**: A trailing square block character `█` animated with `animate-pulse` styling.

---

## 5. State Synchronization & Endpoint Integration

### A. Consolidated SSE Loop
The volunteer page subscribes to the unified `/api/telemetry/sse` stream on mount when `isOnline === true`.
- **Auto-Cancellation Check**: If the incident is resolved by another operator or deleted from the coordinator board, the incident item disappears from the next incoming SSE snapshot. The volunteer page must automatically cancel the current task, display an inline alert, and return to **State 2 (Standby)**.
  - Alert Copy: `Your current task was resolved or cancelled by the Command Center.`

### B. Resolution Callback API
Completing a task sends a HTTP `POST` request to `/api/incidents/resolve`:
- **Payload**: `{ incidentId: string }`
- **Response**: `{ success: boolean, status: "resolved" }`
- **Success notification**: Pop a neon-accented toast notification at the top of the mobile screen.
  - Success text: `TASK SYNC SUCCESSFUL. Status reported: RESOLVED.`
- **Error notification**: Pop an alert toast with diagnostic information:
  - Error text: `DISPATCH RESOLUTION FAILED. Retrying synchronization...`

### C. Exponential Backoff Pacing
If the SSE channel experiences socket termination:
- Initial reconnection attempt: `2000ms`
- Multiplier factor: `1.5`
- Maximum retry limit: `10000ms`
- Error log pushed to Radio Log Terminal: `[HH:MM:SS] ERR: SSE stream disconnected. Retrying in X.Xs...`

---

## 6. Registry Safety

This section outlines visual assets dependency safety. It verifies libraries and icon system compliance with contemporary React architectures.

### A. Lucide React Compatibility
- **Version Compatibility**: Supports Lucide React version `^0.460.0` or later.
- **React 19 & Next.js 15 Support**: Fully compliant with Next.js 15 Server Components and React 19 dynamic rendering models.
- **Tree Shaking Safety**: Natively exports modular SVG icons, ensuring that unused assets are discarded during the production compiler build step.

### B. Material Symbols Compatibility
- **Renderer Performance**: Loaded via modern `@material-symbols/font-support` package, standard HTML styles links (Google Fonts API), or static inline SVG mappings.
- **Next.js 15 Optimizations**: Utilizes Next.js standard google font loader (`next/font/google` for self-hosted material icon font assets) or standard static CDN stylesheet templates, eliminating server-side layout shifts and runtime hydration errors.
- **React 19 Safety**: Relies entirely on standard font glyph rendering classes (e.g. `className="material-symbols-outlined"`) without modifying DOM nodes outside of React's fiber reconciler.
