'use client';

import React, { useState, useRef } from 'react';

interface ThroughputAreaChartProps {
  history: number[];
  width?: number;
  height?: number;
}

export function ThroughputAreaChart({
  history = [],
  width = 240,
  height = 120,
}: ThroughputAreaChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const paddingLeft = 32;
  const paddingRight = 8;
  const paddingTop = 8;
  const paddingBottom = 20;
  const chartWidth = 200;
  const chartHeight = 92;

  // Render error state if no active data stream
  if (!history || history.length === 0) {
    return (
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="bg-[#0c1324] border border-[#1e293b]"
      >
        <text
          x={width / 2}
          y={height / 2}
          fill="#f43f5e"
          fontSize="10"
          fontWeight="bold"
          fontFamily="monospace"
          textAnchor="middle"
          dominantBaseline="middle"
          className="animate-pulse"
        >
          NO ACTIVE DATA STREAM
        </text>
      </svg>
    );
  }

  // T-08-01-01 Mitigation: Fallback protection against empty/single tick or zero max range to prevent division-by-zero
  const maxVal = Math.max(...history, 200);
  const maxRange = maxVal > 0 ? maxVal : 200;
  const len = history.length;
  const denomX = Math.max(len - 1, 1);

  // Compute points
  const points = history.map((val, idx) => {
    const x = paddingLeft + (idx / denomX) * chartWidth;
    // Y-coordinate starts at 8px top padding, goes down to 100px (8 + 92)
    const y = 100 - (val / maxRange) * chartHeight;
    return { x, y, val, idx };
  });

  // closed area path starts at (x0, 100), loops through all (xi, yi), down to (xn-1, 100), back to (x0, 100)
  let areaPath = '';
  let linePath = '';

  if (points.length > 0) {
    const startX = points[0].x;
    const endX = points[points.length - 1].x;
    
    linePath = `M ${points.map(p => `${p.x} ${p.y}`).join(' L ')}`;
    areaPath = `M ${startX} 100 L ${points.map(p => `${p.x} ${p.y}`).join(' L ')} L ${endX} 100 Z`;
  }

  // Grid line levels at 25%, 50%, 75%, 100% of maximum range
  const gridLevels = [0.25, 0.5, 0.75, 1.0];

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current || points.length === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;

    // Find the closest point in the history based on x coordinate
    let closestIdx = 0;
    let minDiff = Math.abs(points[0].x - mouseX);

    for (let i = 1; i < points.length; i++) {
      const diff = Math.abs(points[i].x - mouseX);
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = i;
      }
    }

    setHoveredIdx(closestIdx);
  };

  const handleMouseLeave = () => {
    setHoveredIdx(null);
  };

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="bg-[#0c1324] select-none font-mono"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <defs>
        <linearGradient id="glowArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#00f3ff" stopOpacity={0.3} />
          <stop offset="100%" stopColor="#00f3ff" stopOpacity={0.0} />
        </linearGradient>
      </defs>

      {/* Grid Lines at 25%, 50%, 75%, 100% */}
      {gridLevels.map((lvl) => {
        const y = 100 - lvl * chartHeight;
        const gridVal = Math.round(lvl * maxRange);
        return (
          <g key={lvl} className="opacity-40">
            <line
              x1={paddingLeft}
              y1={y}
              x2={paddingLeft + chartWidth}
              y2={y}
              stroke="#1e293b"
              strokeDasharray="2 2"
            />
            <text
              x={paddingLeft - 4}
              y={y + 3}
              fill="#bbc9cd"
              fontSize="8"
              textAnchor="end"
            >
              {gridVal}
            </text>
          </g>
        );
      })}

      {/* Baseline (0 value) */}
      <line
        x1={paddingLeft}
        y1={100}
        x2={paddingLeft + chartWidth}
        y2={100}
        stroke="#1e293b"
        strokeWidth={1}
      />
      <text
        x={paddingLeft - 4}
        y={103}
        fill="#bbc9cd"
        fontSize="8"
        textAnchor="end"
        className="opacity-40"
      >
        0
      </text>

      {/* Area path */}
      {areaPath && (
        <path
          d={areaPath}
          fill="url(#glowArea)"
        />
      )}

      {/* Line trail path */}
      {linePath && (
        <path
          d={linePath}
          fill="none"
          stroke="#00f3ff"
          strokeWidth={2}
          className="transition-all duration-300 ease-out"
        />
      )}

      {/* Data Vertices */}
      {points.map((p) => (
        <circle
          key={p.idx}
          cx={p.x}
          cy={p.y}
          r={2.5}
          fill="#0c1324"
          stroke="#00f3ff"
          strokeWidth={1.5}
          className="transition-all duration-300 ease-out"
        />
      ))}

      {/* X-Axis labels at bottom */}
      <g className="opacity-60 text-[8px] fill-[#bbc9cd]">
        <text x={32} y={114} textAnchor="start">
          -10s
        </text>
        <text x={98} y={114} textAnchor="middle">
          -8s
        </text>
        <text x={165} y={114} textAnchor="middle">
          -4s
        </text>
        <text x={232} y={114} textAnchor="end">
          Now
        </text>
      </g>

      {/* Hover Indicator Vertical Line & Tooltip */}
      {hoveredIdx !== null && points[hoveredIdx] && (
        <g>
          {/* Vertical indicator line */}
          <line
            x1={points[hoveredIdx].x}
            y1={8}
            x2={points[hoveredIdx].x}
            y2={100}
            stroke="#ff00ff"
            strokeDasharray="2 2"
            strokeWidth={1}
          />
          {/* Pulsing indicator circle at vertex */}
          <circle
            cx={points[hoveredIdx].x}
            cy={points[hoveredIdx].y}
            r={4}
            fill="#ff00ff"
            className="animate-ping opacity-75"
          />
          <circle
            cx={points[hoveredIdx].x}
            cy={points[hoveredIdx].y}
            r={3}
            fill="#ff00ff"
          />

          {/* Tooltip box: width 75, height 18. Align to avoid overflow */}
          {(() => {
            const pt = points[hoveredIdx];
            const tooltipW = 75;
            const tooltipH = 18;
            let tooltipX = pt.x - tooltipW / 2;
            // Bound horizontal positioning
            if (tooltipX < paddingLeft) tooltipX = paddingLeft;
            if (tooltipX + tooltipW > width - paddingRight) {
              tooltipX = width - paddingRight - tooltipW;
            }
            // Position above or below vertex depending on space
            const tooltipY = pt.y - tooltipH - 6 > paddingTop ? pt.y - tooltipH - 6 : pt.y + 6;

            return (
              <g className="pointer-events-none">
                <rect
                  x={tooltipX}
                  y={tooltipY}
                  width={tooltipW}
                  height={tooltipH}
                  fill="#0c1324"
                  stroke="#ff00ff"
                  strokeWidth={1}
                  rx={2}
                />
                <text
                  x={tooltipX + tooltipW / 2}
                  y={tooltipY + 12}
                  fill="#dce1fb"
                  fontSize="8"
                  fontWeight="bold"
                  textAnchor="middle"
                >
                  {pt.val} pax/min
                </text>
              </g>
            );
          })()}
        </g>
      )}
    </svg>
  );
}
