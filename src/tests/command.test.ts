import assert from 'assert';
import { processCommand } from '../lib/gemini';

async function runTests() {
  console.log('Running Gemini Command Gateway tests...');

  // Test 1: Medical Incident Mock Fallback
  console.log('Test 1: Medical incident detection...');
  const res1 = await processCommand('Medical help needed in Zone A. Someone has collapsed.');
  assert.ok(res1.incident, 'Should extract incident');
  assert.strictEqual(res1.incident?.category, 'medical');
  assert.strictEqual(res1.incident?.zoneId, 'Zone A');

  // Test 2: Crowd Congestion Mock Fallback
  console.log('Test 2: Crowd congestion detection...');
  const res2 = await processCommand('Gate 3 is congested.');
  assert.ok(res2.incident, 'Should extract incident');
  assert.strictEqual(res2.incident?.category, 'crowd');
  assert.strictEqual(res2.incident?.zoneId, 'Gate 3');

  // Test 3: Redirection Mock Fallback
  console.log('Test 3: Redirection detection...');
  const res3 = await processCommand('Redirect fans from Gate 3 to Gate 4.');
  assert.ok(res3.redirection, 'Should extract redirection');
  assert.strictEqual(res3.redirection?.sourceGateId, 'Gate 3');
  assert.strictEqual(res3.redirection?.targetGateId, 'Gate 4');

  console.log('All tests passed successfully!');
}

runTests().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
