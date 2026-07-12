# Phase 7: Interactive GIS Maps (v2.0) - Pattern Mapping

This document lists the files to be created or modified in Phase 7, classifying their roles and data flows, identifying their closest analogs in the codebase, and providing concrete boilerplate code.

---

## 1. Summary of Target Files

### Files to Create
1. [`apps/admin/src/components/InteractiveMap/index.tsx`](file:///D:/fifaworldcup/apps/admin/src/components/InteractiveMap/index.tsx) - Dynamic wrapper to disable SSR for the WebGL map engine.
2. [`apps/admin/src/components/InteractiveMap/MapCanvas.tsx`](file:///D:/fifaworldcup/apps/admin/src/components/InteractiveMap/MapCanvas.tsx) - Core map container rendering the Mapbox view, markers, popups, and route animations.
3. [`apps/admin/src/components/InteractiveMap/PulsingMarker.tsx`](file:///D:/fifaworldcup/apps/admin/src/components/InteractiveMap/PulsingMarker.tsx) - Custom pulsing SVG markers color-coded by real-time congestion severity.
4. [`apps/admin/src/components/InteractiveMap/RouteRedirection.tsx`](file:///D:/fifaworldcup/apps/admin/src/components/InteractiveMap/RouteRedirection.tsx) - Animated GeoJSON redirection paths utilizing high-performance line styling.

### Files to Modify
1. [`apps/admin/src/app/(dashboard)/overview/page.tsx`](file:///D:/fifaworldcup/apps/admin/src/app/(dashboard)/overview/page.tsx) - Relocate existing grid cards to floating overlay panels and mount the `<InteractiveMap>` full-screen.
2. [`apps/admin/src/app/globals.css`](file:///D:/fifaworldcup/apps/admin/src/app/globals.css) - Add custom layout adjustments and transition variables if needed.

---

## 2. Patterns & Analogs for New Files

### A. SSR-Safe Map Wrapper: `components/InteractiveMap/index.tsx`

*   **Role and Data Flow:** 
    Next.js dynamic client wrapper. It imports `MapCanvas` dynamically and specifies `ssr: false`. This acts as a loading barrier, shielding the Node.js server compilation from referencing browser-only WebGL APIs (`window`, `WebGLRenderingContext`).
*   **Closest Existing Analog:**
    There are no client-only dynamic wrappers currently, but client wrappers resemble standard client components like [`components/DispatchDrawer.tsx`](file:///D:/fifaworldcup/apps/admin/src/components/DispatchDrawer.tsx). Its imports follow the modular package patterns seen throughout the application.
*   **Concrete Code Excerpt:**
    ```typescript
    'use client';

    import dynamic from 'next/dynamic';
    import React from 'react';

    export const InteractiveMap = dynamic(
      () => import('./MapCanvas').then((mod) => mod.MapCanvas),
      {
        ssr: false,
        loading: () => (
          <div className="h-full w-full flex flex-col items-center justify-center bg-[#0c1324] text-[#00f3ff] font-mono text-xs gap-3">
            <span className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin"></span>
            <span className="tracking-widest uppercase animate-pulse">Initializing GIS Canvas...</span>
          </div>
        ),
      }
    );
    ```

---

### B. Core Map Coordinator: `components/InteractiveMap/MapCanvas.tsx`

*   **Role and Data Flow:**
    Renders `react-map-gl` Map component centered at stadium coordinates (`34.0522, -118.2437`). Subscribes to live gate and incident state arrays passed down via props, and renders custom marker overlays, active route paths, and translucent popup overlays.
*   **Closest Existing Analog:**
    [`app/(dashboard)/overview/page.tsx`](file:///D:/fifaworldcup/apps/admin/src/app/(dashboard)/overview/page.tsx). This page already receives `snapshot.gates` and `snapshot.zones` from telemetry and coordinates incident modals, dispatch states, and user actions.
*   **Concrete Code Excerpt:**
    ```typescript
    'use client';

    import React, { useState, useCallback } from 'react';
    import Map, { NavigationControl } from 'react-map-gl';
    import { PulsingMarker } from './PulsingMarker';
    import { RouteRedirection } from './RouteRedirection';
    import 'mapbox-gl/dist/mapbox-gl.css';

    // Fallback coords centered at Downtown LA / Stadium Area
    const INITIAL_VIEWPORT = {
      latitude: 34.0522,
      longitude: -118.2437,
      zoom: 16,
      pitch: 45,
      bearing: -30
    };

    interface MapCanvasProps {
      gates: Array<{
        id: string;
        name: string;
        zoneId: string;
        occupancy: number;
        status: string;
        throughputRate: number;
        latitude: number;
        longitude: number;
      }>;
      selectedGateId?: string | null;
      onSelectGate: (gate: any) => void;
      activeRedirection?: {
        sourceCoords: [number, number];
        targetCoords: [number, number];
      } | null;
    }

    export function MapCanvas({ gates, selectedGateId, onSelectGate, activeRedirection }: MapCanvasProps) {
      const [viewState, setViewState] = useState(INITIAL_VIEWPORT);
      const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;

      const onMapLoad = useCallback((event: any) => {
        const map = event.target;
        // Clean up visual clutter to make neon cyberpunk colors stand out
        const layersToHide = ['poi-label', 'transit-label', 'road-label'];
        layersToHide.forEach((layer) => {
          if (map.getLayer(layer)) {
            map.setLayoutProperty(layer, 'visibility', 'none');
          }
        });
      }, []);

      if (!token) {
        return (
          <div className="h-full w-full flex flex-col items-center justify-center bg-[#0c1324] border border-cyan-500/20 p-6 text-center font-mono">
            <span className="text-[#ff00ff] text-xl font-bold mb-2">▲ MAPBOX TOKEN MISSING</span>
            <p className="text-[#bbc9cd] text-xs max-w-md leading-relaxed mb-4">
              Please define <code>NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN</code> in your environment config.
            </p>
            {/* Developer grid fallback view */}
            <div className="w-full max-w-sm h-40 border border-dashed border-[#00f3ff]/30 flex items-center justify-center bg-slate-950/40 relative">
              <span className="text-[10px] text-[#00f3ff]/60 uppercase tracking-widest animate-pulse">GRID COORDINATE SIMULATOR ACTIVE</span>
            </div>
          </div>
        );
      }

      return (
        <div className="w-full h-full relative overflow-hidden">
          <Map
            {...viewState}
            onMove={(evt) => setViewState(evt.viewState)}
            mapboxAccessToken={token}
            mapStyle="mapbox://styles/mapbox/dark-v11"
            onLoad={onMapLoad}
            reuseMaps
          >
            <NavigationControl position="bottom-right" showCompass={false} />

            {/* Turnstile / Gate Pulsing Overlay Markers */}
            {gates.map((gate) => (
              <PulsingMarker
                key={gate.id}
                id={gate.id}
                latitude={gate.latitude}
                longitude={gate.longitude}
                status={gate.status}
                onClick={() => onSelectGate(gate)}
              />
            ))}

            {/* Redirection Route Path Animation */}
            {activeRedirection && (
              <RouteRedirection
                id="active-redirection-path"
                sourceCoords={activeRedirection.sourceCoords}
                targetCoords={activeRedirection.targetCoords}
              />
            )}
          </Map>
        </div>
      );
    }
    ```

---

### C. Live SVG Node Marker: `components/InteractiveMap/PulsingMarker.tsx`

*   **Role and Data Flow:**
    Renders a custom HTML Marker inside `react-map-gl`. Positions itself at `latitude` and `longitude`. Colors the markers according to the congestion level of the gate snapshot. Utilizes CSS animations on child spans to prevent map translations from colliding with scale transformations, avoiding positioning jitter.
*   **Closest Existing Analog:**
    The gate render loop in [`app/(dashboard)/overview/page.tsx`](file:///D:/fifaworldcup/apps/admin/src/app/(dashboard)/overview/page.tsx#L328-L350), which maps dynamic gate occupancy status to specific colored borders and text states.
*   **Concrete Code Excerpt:**
    ```typescript
    'use client';

    import React from 'react';
    import { Marker } from 'react-map-gl';

    interface PulsingMarkerProps {
      id: string;
      latitude: number;
      longitude: number;
      status: string; // 'normal' | 'elevated' | 'congested' | 'critical' | 'offline'
      onClick: () => void;
    }

    const COLOR_THEMES: Record<string, { ring: string; dot: string; glow: string }> = {
      normal: {
        ring: 'bg-[#00f3ff] text-[#00f3ff]',
        dot: 'bg-[#00f3ff]',
        glow: 'shadow-[0_0_12px_rgba(0,243,255,0.6)]',
      },
      elevated: {
        ring: 'bg-[#f59e0b] text-[#f59e0b]',
        dot: 'bg-[#f59e0b]',
        glow: 'shadow-[0_0_12px_rgba(245,158,11,0.6)]',
      },
      congested: {
        ring: 'bg-[#ff00ff] text-[#ff00ff]',
        dot: 'bg-[#ff00ff]',
        glow: 'shadow-[0_0_12px_rgba(255,0,255,0.6)]',
      },
      critical: {
        ring: 'bg-[#f43f5e] text-[#f43f5e]',
        dot: 'bg-[#f43f5e]',
        glow: 'shadow-[0_0_12px_rgba(244,63,94,0.6)]',
      },
      offline: {
        ring: 'bg-[#94a3b8] text-[#94a3b8]',
        dot: 'bg-[#94a3b8]',
        glow: 'shadow-[0_0_8px_rgba(148,163,184,0.3)]',
      },
    };

    export function PulsingMarker({ id, latitude, longitude, status, onClick }: PulsingMarkerProps) {
      const theme = COLOR_THEMES[status] || COLOR_THEMES.normal;

      return (
        <Marker latitude={latitude} longitude={longitude} anchor="center">
          <button
            onClick={onClick}
            className="relative flex items-center justify-center w-8 h-8 focus:outline-none cursor-pointer group"
          >
            {/* Animating expansion ring (Pulsing Halo) */}
            <span
              className={`absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping ${theme.ring}`}
              style={{ animationDuration: '2s' }}
            />

            {/* Inner neon solid dot */}
            <span
              className={`relative inline-flex rounded-full h-3.5 w-3.5 border border-[#0c1324] ${theme.dot} ${theme.glow} transition-all duration-300 group-hover:scale-125`}
            />

            {/* Cyberpunk short indicator label */}
            <span className="absolute -bottom-3.5 text-[8px] font-mono font-bold text-white uppercase tracking-tighter bg-[#0c1324]/90 px-1 border border-slate-800">
              {id.replace('Gate ', 'G')}
            </span>
          </button>
        </Marker>
      );
    }
    ```

---

### D. Flow Animation Vector Path: `components/InteractiveMap/RouteRedirection.tsx`

*   **Role and Data Flow:**
    Renders GeoJSON paths utilizing Mapbox's vector rendering source. Modifies the layer paint property directly inside a `requestAnimationFrame` loop, dodging React's virtual DOM reconciliation cycle and keeping map interactions running at 60fps.
*   **Closest Existing Analog:**
    No Mapbox layers exist, but client-side visual loop cleanups share logic with standard window timers and `useEffect` ref cleanups in the sidebar layout.
*   **Concrete Code Excerpt:**
    ```typescript
    'use client';

    import React, { useEffect, useRef } from 'react';
    import { Source, Layer, useMap } from 'react-map-gl';

    interface RouteRedirectionProps {
      id: string;
      sourceCoords: [number, number]; // [longitude, latitude]
      targetCoords: [number, number];
    }

    export function RouteRedirection({ id, sourceCoords, targetCoords }: RouteRedirectionProps) {
      const { current: map } = useMap();
      const animationFrameId = useRef<number | null>(null);

      const geojson: GeoJSON.Feature = {
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates: [sourceCoords, targetCoords],
        },
      };

      useEffect(() => {
        if (!map) return;

        // Sequence of offsets to create flowing dash movement
        const dashPatterns = [
          [0, 4, 2],
          [1, 4, 1],
          [2, 4, 0],
          [0, 2, 2, 2],
          [0, 3, 2, 1],
        ];

        let index = 0;
        let lastTimestamp = 0;
        const interval = 80; // duration per step (ms)

        const animate = (timestamp: number) => {
          if (!map.getLayer(id)) return;

          if (timestamp - lastTimestamp > interval) {
            index = (index + 1) % dashPatterns.length;
            map.setPaintProperty(id, 'line-dasharray', dashPatterns[index]);
            lastTimestamp = timestamp;
          }
          animationFrameId.current = requestAnimationFrame(animate);
        };

        animationFrameId.current = requestAnimationFrame(animate);

        return () => {
          if (animationFrameId.current) {
            cancelAnimationFrame(animationFrameId.current);
          }
        };
      }, [map, id]);

      return (
        <Source id={`${id}-source`} type="geojson" data={geojson}>
          {/* Faded track pathway line */}
          <Layer
            id={`${id}-bg`}
            type="line"
            paint={{
              'line-color': '#00f3ff',
              'line-width': 2.5,
              'line-opacity': 0.15,
            }}
          />
          {/* Glowing flowing dash overlay */}
          <Layer
            id={id}
            type="line"
            paint={{
              'line-color': '#ff00ff',
              'line-width': 3,
              'line-dasharray': [0, 4, 2],
            }}
          />
        </Source>
      );
    }
    ```

---

## 3. Patterns & Analogs for Modified Files

### A. Command Center layout: `app/(dashboard)/overview/page.tsx`

*   **Role and Data Flow:**
    The central coordinator view of operations. In Phase 7, the layout is refactored: instead of drawing separate scrolling telemetry cards as a grid, the central grid is replaced by `InteractiveMap`. Telemetry summaries and interactive details display in floating HUD overlays (`.glass-panel`) placed over the map canvas.
*   **Closest Existing Analog:**
    Self (previous layout design). We preserve the Zustand subscriptions, event flows, and forms, replacing only the render layout.
*   **Proposed Structural Integration:**
    ```diff
    - {/* Zone Cards Grid */}
    - <div className="flex-1 overflow-y-auto p-2">
    -   <h2 className="text-[9px] font-bold text-[#00f3ff] uppercase tracking-widest mb-2">Stadium Zone Telemetry</h2>
    -   {/* ... Grid contents ... */}
    - </div>
    + {/* Full Screen GIS Map Container */}
    + <div className="flex-1 relative w-full h-full min-h-0 bg-[#070b19]">
    +   <InteractiveMap 
    +     gates={mappedGates}
    +     selectedGateId={selectedGate?.id}
    +     onSelectGate={(gate) => setSelectedGate(gate)}
    +     activeRedirection={activeRedirection}
    +   />
    +
    +   {/* Floating HUD Panels: Relocated Zone Status summaries */}
    +   <div className="absolute top-4 left-4 z-30 pointer-events-none max-w-sm hidden lg:block">
    +     {/* Floating list of critical zones / summaries */}
    +   </div>
    + </div>
    ```

### B. Global styles: `app/globals.css`

*   **Role and Data Flow:**
    Defines global Tailwind styles and custom design variables. 
*   **Proposed Additions:**
    If any map popup or HUD drawer overrides are needed, they are appended here following the `.glass-panel` convention.
*   **Concrete Code Excerpt:**
    ```css
    /* Map Container Adjustments */
    .mapboxgl-popup-content {
      background: rgba(15, 23, 42, 0.9) !important;
      backdrop-filter: blur(12px) !important;
      border: 1px solid rgba(0, 243, 255, 0.4) !important;
      border-radius: 0px !important;
      color: #dce1fb !important;
      box-shadow: 0 0 15px rgba(0, 243, 255, 0.2) !important;
      font-family: monospace;
    }

    .mapboxgl-popup-anchor-top .mapboxgl-popup-tip {
      border-bottom-color: rgba(0, 243, 255, 0.4) !important;
    }
    .mapboxgl-popup-anchor-bottom .mapboxgl-popup-tip {
      border-top-color: rgba(0, 243, 255, 0.4) !important;
    }
    ```

---

## 4. Telemetry Coordinates Resolution

Coordinates of the gates will be parsed dynamically. Gate coordinate templates default to a ring configuration surrounding the center of the stadium (`34.0522, -118.2437`):

| Gate ID | Longitude | Latitude | Target Zone ID |
|---|---|---|---|
| Gate 1 | -118.2443 | 34.0528 | Zone A |
| Gate 2 | -118.2431 | 34.0528 | Zone A |
| Gate 3 | -118.2427 | 34.0520 | Zone C |
| Gate 4 | -118.2431 | 34.0512 | Zone C |
| Gate 5 | -118.2443 | 34.0512 | Zone D |

If coordinates stored in `gates.coordinates` are empty or fail to parse, coordinates are computed using small, deterministic mathematical offsets based on the item index.
