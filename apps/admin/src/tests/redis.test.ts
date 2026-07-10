import assert from 'assert';
import { redis } from '@arenaos/lib';

async function runTests() {
  console.log('Running Redis cache client unit tests...');

  // Test 1: Ping responding with PONG
  console.log('Test 1: Redis ping...');
  const pong = await redis.ping();
  assert.strictEqual(pong, 'PONG', 'Ping check should return PONG');

  // Test 2: Hash operations set & get
  console.log('Test 2: Redis hash set & getall...');
  const testKey = 'test:stadium:occupancy';
  const testVal = { 'gate-1': { occupancy: 450, status: 'active' } };

  await redis.hset(testKey, testVal);
  const fetched = await redis.hgetall(testKey);

  assert.ok(fetched, 'Should fetch hashed data back');
  assert.ok(fetched['gate-1'], 'Should contain gate-1 nested values');
  
  // Clean up if it was a real connection, or just parse checking
  const parsed = typeof fetched['gate-1'] === 'string' 
    ? JSON.parse(fetched['gate-1']) 
    : fetched['gate-1'];
    
  assert.strictEqual(parsed.occupancy, 450);
  assert.strictEqual(parsed.status, 'active');

  console.log('All Redis unit tests passed successfully!');
}

runTests().catch(err => {
  console.error('Redis tests failed:', err);
  process.exit(1);
});
