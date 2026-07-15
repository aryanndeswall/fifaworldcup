'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

interface ZoneData {
  id: string;
  name: string;
  percentFull: number;
}

interface CapacityBarChartProps {
  zones?: ZoneData[];
}

const getCapacityColor = (percent: number) => {
  if (percent >= 95) return '#f43f5e'; // Critical (Rose Alert)
  if (percent >= 85) return '#ff00ff'; // Congested (Hot Pink)
  if (percent >= 70) return '#f59e0b'; // Elevated (Amber Warning)
  return '#00f3ff'; // Normal (Neon Cyan)
};

const getZoneShortName = (id: string) => {
  if (!id) return '';
  if (id.length <= 2) return id.toUpperCase();
  
  // If id is "Zone A" -> "ZA"
  const parts = id.split(' ');
  if (parts.length > 1 && parts[0].toLowerCase() === 'zone') {
    return ('Z' + parts[1][0]).toUpperCase();
  }
  return id.slice(0, 2).toUpperCase();
};

export function CapacityBarChart({ zones = [] }: CapacityBarChartProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="w-[220px] bg-[#0c1324]/80 border-2 border-[#1e293b] backdrop-blur-md shadow-lg p-3 font-mono flex flex-col pointer-events-auto">
      {/* Collapsible Toggle Button */}
      <button
        type="button"
        aria-expanded={isOpen ? 'true' : 'false'}
        aria-controls="capacity-hud-content"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between text-left text-[10px] font-bold leading-3 text-[#00f3ff] hover:text-[#8aebff] focus:outline-none transition-colors border-b border-[#1e293b]/50 pb-2 mb-2 uppercase"
      >
        <span>{isOpen ? '[-] HIDE CAPACITY HUD' : '[+] SHOW CAPACITY HUD'}</span>
        <ChevronDown
          size={12}
          className={`transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Collapsible Content */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id="capacity-hud-content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            {zones.length === 0 ? (
              <div className="h-[112px] flex items-center justify-center text-[10px] text-[#bbc9cd] animate-pulse">
                WAITING FOR STREAM
              </div>
            ) : (
              <svg
                width={220}
                height={112}
                viewBox="0 0 220 112"
                className="bg-transparent"
              >
                <defs>
                  <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="2" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {zones.slice(0, 4).map((zone, idx) => {
                  const y = 8 + idx * 28;
                  const shortName = getZoneShortName(zone.id);
                  const color = getCapacityColor(zone.percentFull);
                  const fillWidth = Math.round((Math.max(0, Math.min(zone.percentFull, 100)) / 100) * 140);

                  return (
                    <g key={zone.id}>
                      {/* Zone Label */}
                      <text
                        x={12}
                        y={y + 10}
                        fill="#bbc9cd"
                        fontSize="10"
                        fontWeight="600"
                        className="font-mono"
                      >
                        {shortName}
                      </text>

                      {/* Background empty track */}
                      <rect
                        x={44}
                        y={y}
                        width={140}
                        height={12}
                        fill="#1e293b"
                        rx={1}
                      />

                      {/* Glowing capacity fill */}
                      {fillWidth > 0 && (
                        <rect
                          x={44}
                          y={y}
                          width={fillWidth}
                          height={12}
                          fill={color}
                          filter="url(#neonGlow)"
                          rx={1}
                          className="transition-all duration-500 ease-out"
                        />
                      )}

                      {/* Percentage Readout */}
                      <text
                        x={212}
                        y={y + 10}
                        fill={color}
                        fontSize="10"
                        fontWeight="700"
                        textAnchor="end"
                        className="font-mono"
                      >
                        {Math.round(zone.percentFull)}%
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
