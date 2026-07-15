import assert from 'assert';
import React from 'react';
import { renderToString } from 'react-dom/server';
import { ThroughputAreaChart } from '../components/charts/ThroughputAreaChart';
import { CapacityBarChart } from '../components/charts/CapacityBarChart';

async function runTests() {
  console.log('Running SVG Charts rendering unit tests...');

  // Test 1: ThroughputAreaChart with empty history (error state)
  console.log('Test 1: ThroughputAreaChart empty history...');
  const emptyHtml = renderToString(React.createElement(ThroughputAreaChart, { history: [] }));
  assert.ok(emptyHtml.includes('NO ACTIVE DATA STREAM'), 'Should render fallback for empty stream');

  // Test 2: ThroughputAreaChart with data
  console.log('Test 2: ThroughputAreaChart rendering paths...');
  const history = [100, 150, 120, 180, 200];
  const chartHtml = renderToString(React.createElement(ThroughputAreaChart, { history }));
  assert.ok(chartHtml.includes('d="M 32'), 'Should contain line path coordinates starting at x=32');
  assert.ok(chartHtml.includes('glowArea'), 'Should contain glowArea linear gradient reference');
  assert.ok(chartHtml.includes('-10s') && chartHtml.includes('Now'), 'Should render X-axis labels');

  // Test 3: CapacityBarChart empty state
  console.log('Test 3: CapacityBarChart empty state...');
  const emptyBarHtml = renderToString(React.createElement(CapacityBarChart, { zones: [] }));
  assert.ok(emptyBarHtml.includes('WAITING FOR STREAM'), 'Should show empty state text');

  // Test 4: CapacityBarChart with zones
  console.log('Test 4: CapacityBarChart with zones capacity colors...');
  const zones = [
    { id: 'ZA', name: 'Zone A', percentFull: 50 }, // normal: #00f3ff
    { id: 'ZB', name: 'Zone B', percentFull: 78 }, // elevated: #f59e0b
    { id: 'ZC', name: 'Zone C', percentFull: 88 }, // congested: #ff00ff
    { id: 'ZD', name: 'Zone D', percentFull: 98 }, // critical: #f43f5e
  ];
  const barHtml = renderToString(React.createElement(CapacityBarChart, { zones }));
  
  // Verify color themes and neonGlow filter exists
  assert.ok(barHtml.includes('neonGlow'), 'Should embed neonGlow filter');
  assert.ok(barHtml.includes('#00f3ff'), 'Should include Neon Cyan for Normal');
  assert.ok(barHtml.includes('#f59e0b'), 'Should include Amber for Elevated');
  assert.ok(barHtml.includes('#ff00ff'), 'Should include Hot Pink for Congested');
  assert.ok(barHtml.includes('#f43f5e'), 'Should include Rose for Critical');
  assert.ok(barHtml.includes('ZA') && barHtml.includes('ZB'), 'Should render zone labels');

  console.log('All SVG charts rendering tests completed successfully!');
}

runTests().catch(err => {
  console.error('SVG charts rendering tests failed:', err);
  process.exit(1);
});
