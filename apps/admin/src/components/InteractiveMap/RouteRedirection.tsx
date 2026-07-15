'use client';

import React, { useEffect, useRef } from 'react';
import { Source, Layer, useMap } from 'react-map-gl/mapbox';

interface RouteRedirectionProps {
  id: string;
  sourceCoords: [number, number]; // [longitude, latitude]
  targetCoords: [number, number];
}

export function RouteRedirection({ id, sourceCoords, targetCoords }: RouteRedirectionProps) {
  const { current: map } = useMap();
  const animationFrameId = useRef<number | null>(null);

  const geojson: any = {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'LineString',
      coordinates: [sourceCoords, targetCoords],
    },
  };

  useEffect(() => {
    if (!map) return;

    const rawMap = map.getMap();
    if (!rawMap) return;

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
      if (!rawMap.getLayer(id)) return;

      if (timestamp - lastTimestamp > interval) {
        index = (index + 1) % dashPatterns.length;
        rawMap.setPaintProperty(id, 'line-dasharray', dashPatterns[index]);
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
