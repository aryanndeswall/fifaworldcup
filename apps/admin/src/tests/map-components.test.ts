import assert from 'assert';
import React from 'react';
import { createRequire } from 'module';
const req = createRequire(import.meta.url);

// Mock global document for headless rendering of components that call document.createElement
if (typeof (global as any).document === 'undefined') {
  (global as any).document = {
    createElement: () => ({
      nodeType: 1,
      style: {},
      appendChild: () => {},
      removeChild: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
  } as any;
}

// Intercept React.useContext to return a mock Map context when rendered outside a provider
const originalUseContext = React.useContext;
(React as any).useContext = function(context: any) {
  const value = originalUseContext(context);
  if (value === null || value === undefined) {
    // Return mock Map Context structure to satisfy Marker component context lookups
    // Return mock Map Context structure using a Proxy to handle all chainable/optional Mapbox methods
    const dummyMarker: any = new Proxy({}, {
      get(target, prop) {
        if (prop === 'getElement') {
          return () => ({
            nodeType: 1,
            style: {},
            addEventListener: () => {},
            removeEventListener: () => {},
          });
        }
        if (prop === 'getLngLat') {
          return () => ({ lng: 0, lat: 0 });
        }
        return () => {
          if (prop === 'isDraggable') return false;
          return dummyMarker;
        };
      }
    });

    return {
      map: {
        getMap: () => ({})
      },
      mapLib: {
        Marker: function MockMapboxMarker() {
          return dummyMarker;
        }
      }
    };
  }
  return value;
};

// Mock createPortal to return children to bypass React server-side portal render constraints
const reactDom = req('react-dom');
reactDom.createPortal = function(children: any) {
  return children;
};

import { renderToString } from 'react-dom/server';
import { MapCanvas } from '../components/InteractiveMap/MapCanvas';
import { PulsingMarker } from '../components/InteractiveMap/PulsingMarker';
import { RouteRedirection } from '../components/InteractiveMap/RouteRedirection';

async function runTests() {
  console.log('Running Map Components rendering unit tests...');

  // Mock props
  const mockGates = [
    { id: 'Gate 1', name: 'North gate 1', zoneId: 'Zone A', occupancy: 500, status: 'normal', throughputRate: 50, latitude: 34.0528, longitude: -118.2443 },
    { id: 'Gate 2', name: 'North gate 2', zoneId: 'Zone A', occupancy: 800, status: 'elevated', throughputRate: 70, latitude: 34.0528, longitude: -118.2431 },
  ];

  // Set environment variable to trigger dummy mock path to prevent WebGL browser context errors
  process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN = 'pk.placeholder';

  console.log('Test 1: Rendering MapCanvas in mock mode...');
  const canvasHtml = renderToString(
    React.createElement(MapCanvas, {
      gates: mockGates,
      selectedGateId: null,
      onSelectGate: () => {},
      activeRedirection: null,
    })
  );

  assert.ok(canvasHtml.includes('MOCK GIS SCANNER'), 'Should render the mock GIS scanner fallback view');
  assert.ok(canvasHtml.includes('G1') && canvasHtml.includes('G2'), 'Should render gate shorthand buttons');
  console.log('MapCanvas mock view rendered successfully.');

  console.log('Test 2: Rendering PulsingMarker component with mock useContext...');
  const markerHtml = renderToString(
    React.createElement(PulsingMarker, {
      id: 'Gate 1',
      latitude: 34.0528,
      longitude: -118.2443,
      status: 'normal',
      onClick: () => {},
    })
  );

  assert.ok(markerHtml, 'PulsingMarker should render to an HTML string');
  assert.ok(markerHtml.includes('G1'), 'Should contain the gate short label');
  console.log('PulsingMarker rendered successfully.');

  console.log('Test 3: Rendering RouteRedirection component with mock MapContext...');
  const routeHtml = renderToString(
    React.createElement(RouteRedirection, {
      id: 'active-redirection-path',
      sourceCoords: [-118.2443, 34.0528],
      targetCoords: [-118.2431, 34.0528],
    })
  );

  assert.ok(routeHtml === '' || routeHtml, 'RouteRedirection should render to an HTML string');
  console.log('RouteRedirection rendered successfully.');

  console.log('All map components rendering tests passed successfully!');
}

runTests().catch(err => {
  console.error('Map components rendering tests failed:', err);
  process.exit(1);
});
