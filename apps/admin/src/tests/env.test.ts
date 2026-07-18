import assert from 'assert';
import { validateEnv } from '@arenaos/lib';

console.log('Running environment validation unit tests...');

// Test case 1: Valid variables should pass
console.log('Test 1: Valid env configuration...');
const validEnv = {
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:5433/arenaos',
  UPSTASH_REDIS_REST_URL: 'https://mock-redis.upstash.io',
  UPSTASH_REDIS_REST_TOKEN: 'mocktoken',
  CLERK_SECRET_KEY: 'sk_test_mocksecret',
  TEST_VERIFICATION_SECRET: 'test-secret',
  GEMINI_API_KEY: 'mock-gemini-key',
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test_mockpub',
  NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN: 'pk.mockmapbox',
};

const result = validateEnv(validEnv);
assert.ok(result.server.DATABASE_URL === validEnv.DATABASE_URL);
assert.ok(result.client.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY === validEnv.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
console.log('✓ Test 1 passed.');

// Test case 2: Missing variable in dev should emit warning but not throw
console.log('Test 2: Missing env variable in dev (should warn, not throw)...');
const devEnv = {
  ...validEnv,
  DATABASE_URL: undefined,
  ENVIRONMENT: 'development',
  NODE_ENV: 'development',
};

// Capture console.warn to verify warning is printed
let warnCalled = false;
const originalWarn = console.warn;
console.warn = (...args) => {
  warnCalled = true;
  originalWarn(...args);
};

try {
  const devResult = validateEnv(devEnv as any);
  assert.ok(devResult, 'Should return empty objects or parseable keys without throwing');
  assert.ok(warnCalled, 'Should have logged a warning');
} finally {
  console.warn = originalWarn;
}
console.log('✓ Test 2 passed.');

// Test case 3: Missing variable in production should throw
console.log('Test 3: Missing env variable in production (should throw)...');
const prodEnv = {
  ...validEnv,
  DATABASE_URL: undefined,
  ENVIRONMENT: 'production',
  NODE_ENV: 'production',
};

assert.throws(() => {
  validateEnv(prodEnv as any);
}, /Required environment variables are missing or invalid/);
console.log('✓ Test 3 passed.');

// Test case 4: Dummy values should not throw even in production mode
console.log('Test 4: Placeholder/dummy values in production mode (should skip strict crashing)...');
const dummyEnv = {
  ...validEnv,
  DATABASE_URL: undefined, // Missing required var
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test_ZHVtbXkuY2xlcmsuYWNjb3VudHMuZGV2JA', // Dummy marker
  ENVIRONMENT: 'production',
  NODE_ENV: 'production',
};

let dummyWarnCalled = false;
const originalWarn2 = console.warn;
console.warn = (...args) => {
  dummyWarnCalled = true;
  originalWarn2(...args);
};

try {
  const dummyResult = validateEnv(dummyEnv as any);
  assert.ok(dummyResult, 'Should not throw when dummy publishable key is present');
} finally {
  console.warn = originalWarn2;
}
console.log('✓ Test 4 passed.');

console.log('All environment validation tests completed successfully!');
