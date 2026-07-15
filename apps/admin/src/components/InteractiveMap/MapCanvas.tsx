'use client';

import React, { useState, useCallback } from 'react';
import Map, { NavigationControl } from 'react-map-gl/mapbox';
import { PulsingMarker } from './PulsingMarker';
import { RouteRedirection } from './RouteRedirection';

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

  // ponytail: support mock canvas fallback for tokenless/local offline developer environments
  const isDummyToken = !token || token.includes('placeholder') || token === 'pk.eyJ1IjoicGxhY2Vob2xkZXIifQ';

  if (isDummyToken) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center bg-[#070b19] border border-cyan-500/20 p-6 text-center font-mono relative overflow-hidden">
        {/* Futuristic Background Scanning Lines */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.05),transparent)] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0.3)_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px] pointer-events-none" />
        
        <span className="text-[#ff00ff] text-base font-bold mb-2 tracking-wider animate-pulse">▲ MOCK GIS SCANNER ACTIVE</span>
        <p className="text-[#bbc9cd] text-xs max-w-md leading-relaxed mb-6 font-sans">
          To run live Mapbox services, specify a valid token for <code>NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN</code> in your environment variables.
        </p>

        {/* Developer fallback interactive grid layout */}
        <div className="w-full max-w-xl h-64 border border-[#00f3ff]/20 bg-[#0c1324]/60 relative flex flex-col justify-between p-4 glass-panel rounded-sm">
          {/* Coordinates grid HUD overlay */}
          <div className="flex justify-between text-[9px] text-[#00f3ff]/60 border-b border-[#00f3ff]/10 pb-1">
            <span>GRID SYSTEM: EPSG:4326</span>
            <span>LAT: 34.0522° N | LNG: 118.2437° W</span>
          </div>

          <div className="flex-grow relative flex items-center justify-center border-y border-dashed border-[#00f3ff]/10 my-2">
            {/* Pulsing Stadium center */}
            <div className="absolute w-4 h-4 border border-[#00f3ff]/50 rounded-full animate-ping" />
            <div className="absolute w-2 h-2 bg-[#00f3ff] rounded-full shadow-[0_0_8px_#00f3ff]" />
            <span className="absolute -top-5 text-[8px] text-[#00f3ff] uppercase tracking-widest font-bold">Stadium Center</span>

            {/* Plotted Gate Markers */}
            {gates.map((g, index) => {
              const angle = (index * 2 * Math.PI) / 5;
              const radius = 60; // radius in pixels for fallback layout
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              const isSelected = selectedGateId === g.id;

              return (
                <button
                  key={g.id}
                  onClick={() => onSelectGate(g)}
                  type="button"
                  style={{ transform: `translate(${x}px, ${y}px)` }}
                  className={`absolute w-8 h-8 rounded-full flex flex-col items-center justify-center border cursor-pointer transition-all duration-300 ${
                    isSelected 
                      ? 'border-[#ff00ff] bg-[#ff00ff]/20 shadow-[0_0_10px_#ff00ff]' 
                      : 'border-[#00f3ff]/30 hover:border-[#00f3ff] hover:bg-[#00f3ff]/10'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${
                    g.status === 'congested' || g.status === 'critical' ? 'bg-[#ff00ff]' : 'bg-[#00f3ff]'
                  }`} />
                  <span className="text-[7px] text-white mt-0.5 font-bold uppercase">{g.id.replace('Gate ', 'G')}</span>
                </button>
              );
            })}
          </div>

          <div className="flex justify-between items-center text-[9px] text-[#bbc9cd] border-t border-[#00f3ff]/10 pt-1">
            <span>STADIUM FLOW SIMULATOR</span>
            <span>TOTAL GATES: {gates.length}</span>
          </div>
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
