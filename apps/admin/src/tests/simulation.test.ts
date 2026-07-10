import assert from 'assert';
import { congestionLevel, tickSimulation } from '../lib/simulation';

async function runTests() {
  console.log('Running Digital Twin Simulation unit tests...');

  // Test 1: congestionLevel boundaries
  console.log('Test 1: congestionLevel boundaries...');
  assert.strictEqual(congestionLevel(59), 'normal');
  assert.strictEqual(congestionLevel(60), 'elevated');
  assert.strictEqual(congestionLevel(79), 'elevated');
  assert.strictEqual(congestionLevel(80), 'congested');
  assert.strictEqual(congestionLevel(94), 'congested');
  assert.strictEqual(congestionLevel(95), 'critical');
  assert.strictEqual(congestionLevel(100), 'critical');

  // Test 2: tickSimulation occupancy boundaries & state transitions
  console.log('Test 2: tickSimulation status updates...');
  
  // Normal state ticking
  const state = {
    'Gate-A': { occupancy: 1200, throughput: 50, status: 'active' }
  };
  tickSimulation(state);
  assert.ok(state['Gate-A'].occupancy >= 1200 - 35 && state['Gate-A'].occupancy <= 1200 + 45, 'Occupancy should change within random delta walk range');
  assert.ok(state['Gate-A'].throughput >= 40 && state['Gate-A'].throughput <= 70, 'Throughput should change within random walk bounds');

  // Trigger Congestion status (occupancy > 2500)
  const congestedState = {
    'Gate-B': { occupancy: 2600, throughput: 100, status: 'active' }
  };
  tickSimulation(congestedState);
  assert.strictEqual(congestedState['Gate-B'].status, 'congested', 'Status should transition to congested when occupancy exceeds 2500');

  // Recovery from Congested to Active (occupancy < 1000)
  const recoveryState = {
    'Gate-C': { occupancy: 950, throughput: 100, status: 'congested' }
  };
  tickSimulation(recoveryState);
  assert.strictEqual(recoveryState['Gate-C'].status, 'active', 'Status should transition back to active when occupancy drops below 1000');

  console.log('All simulation tests passed successfully!');
}

runTests().catch(err => {
  console.error('Simulation tests failed:', err);
  process.exit(1);
});
