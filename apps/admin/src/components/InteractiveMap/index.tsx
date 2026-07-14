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
