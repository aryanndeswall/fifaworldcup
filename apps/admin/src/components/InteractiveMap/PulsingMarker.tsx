'use client';

import React from 'react';
import { Marker } from 'react-map-gl/mapbox';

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
        type="button"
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
