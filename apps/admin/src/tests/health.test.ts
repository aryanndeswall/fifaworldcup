import assert from 'assert';
import { db } from '@arenaos/db';
import { redis } from '@arenaos/lib';

// Capture original methods
const originalDbExecute = db.execute;
const originalRedisPing = redis.ping;

// Import route handlers
import { GET as getAdminHealth } from '../app/api/health/route';
import { GET as getFanHealth } from '../../../fan/src/app/api/health/route';

// Helper to mock redis.ping on both the instance and Upstash Redis prototype
function mockRedisPing(fn: () => Promise<any>) {
  redis.ping = fn;
  try {
    const { Redis } = require('@upstash/redis');
    if (Redis && Redis.prototype) {
      Redis.prototype.ping = fn;
    }
  } catch (_) {}
}

function restoreRedisPing() {
  redis.ping = originalRedisPing;
  try {
    const { Redis } = require('@upstash/redis');
    if (Redis && Redis.prototype) {
      Redis.prototype.ping = originalRedisPing;
    }
  } catch (_) {}
}

async function runTests() {
  console.log('Running health check integration tests...');

  // Test Case 1: Healthy system
  console.log('Test 1: Healthy system (both DB and Redis connected)...');
  db.execute = () => Promise.resolve({} as any);
  mockRedisPing(() => Promise.resolve('PONG'));

  const res1 = await getAdminHealth();
  assert.strictEqual(res1.status, 200);
  assert.strictEqual(res1.headers.get('Cache-Control'), 'no-store, no-cache, must-revalidate, proxy-revalidate');
  assert.strictEqual(res1.headers.get('Pragma'), 'no-cache');
  assert.strictEqual(res1.headers.get('Expires'), '0');

  const body1 = await res1.json();
  assert.strictEqual(body1.status, 'ok');
  assert.strictEqual(body1.services.db, 'connected');
  assert.strictEqual(body1.services.redis, 'connected');
  console.log('✓ Test 1 passed.');

  // Test Case 2: DB Connection Failure
  console.log('Test 2: DB connection failure handling...');
  db.execute = () => Promise.reject(new Error('Connection timeout'));
  mockRedisPing(() => Promise.resolve('PONG'));

  const res2 = await getAdminHealth();
  assert.strictEqual(res2.status, 500);
  assert.strictEqual(res2.headers.get('Cache-Control'), 'no-store, no-cache, must-revalidate, proxy-revalidate');

  const body2 = await res2.json();
  assert.strictEqual(body2.status, 'error');
  assert.ok(body2.services.db.includes('error: Connection timeout'));
  assert.strictEqual(body2.services.redis, 'connected');
  console.log('✓ Test 2 passed.');

  // Test Case 3: Redis Connection Failure
  console.log('Test 3: Redis connection failure handling...');
  db.execute = () => Promise.resolve({} as any);
  mockRedisPing(() => Promise.reject(new Error('Redis is down')));

  const res3 = await getAdminHealth();
  const body3 = await res3.json();
  console.log('body3 response status:', res3.status, 'body:', JSON.stringify(body3, null, 2));
  assert.strictEqual(res3.status, 500);
  assert.strictEqual(body3.status, 'error');
  assert.strictEqual(body3.services.db, 'connected');
  assert.ok(body3.services.redis.includes('error: Redis is down'));
  console.log('✓ Test 3 passed.');

  // Test Case 4: Fan Health Check Endpoint
  console.log('Test 4: Fan health check validation...');
  // import { dbReadonly } from '@arenaos/db' inside fan route.ts
  // We should mock dbReadonly execute as well
  const { dbReadonly } = await import('@arenaos/db');
  const originalDbReadonlyExecute = dbReadonly.execute;
  
  dbReadonly.execute = () => Promise.resolve({} as any);
  mockRedisPing(() => Promise.resolve('PONG'));

  try {
    const res4 = await getFanHealth();
    assert.strictEqual(res4.status, 200);
    assert.strictEqual(res4.headers.get('Cache-Control'), 'no-store, no-cache, must-revalidate, proxy-revalidate');
    
    const body4 = await res4.json();
    assert.strictEqual(body4.status, 'ok');
    assert.strictEqual(body4.services.db, 'connected');
    assert.strictEqual(body4.services.redis, 'connected');
  } finally {
    dbReadonly.execute = originalDbReadonlyExecute;
  }
  console.log('✓ Test 4 passed.');

  // Restore methods
  db.execute = originalDbExecute;
  restoreRedisPing();

  console.log('✓ Health check integration tests completed successfully!');
}

runTests().catch(err => {
  console.error('Health check tests failed:', err);
  process.exit(1);
});
