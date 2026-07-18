import { Redis } from '@upstash/redis';

class MockRedis {
  private store: Record<string, Record<string, string>> = {};

  async hset(key: string, value: Record<string, any>) {
    if (!this.store[key]) {
      this.store[key] = {};
    }
    for (const [k, v] of Object.entries(value)) {
      this.store[key][k] = typeof v === 'object' ? JSON.stringify(v) : String(v);
    }
    return Object.keys(value).length;
  }

  async hgetall(key: string) {
    return this.store[key] || null;
  }

  async ping() {
    return 'PONG';
  }
}

const url = process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN;
const forceMock = process.env.USE_MOCK_REDIS === 'true';

export const redis = (url && token && !forceMock)
  ? new Redis({ url, token })
  : (new MockRedis() as unknown as Redis);

if (!url || !token || forceMock) {
  // ponytail: Fall back to in-memory simulation store when Upstash keys are missing or mock is forced
  console.warn('UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN is missing. Falling back to MockRedis.');
}
