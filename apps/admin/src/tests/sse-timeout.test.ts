import assert from 'assert';
import { db, zones, gates, incidents } from '@arenaos/db';

// Mock db.select to prevent real Postgres queries
// @ts-ignore
db.select = () => {
  return {
    from: (table: any) => {
      const tableName = table.tableName || (table._ && table._.name);
      if (table === zones) {
        return Promise.resolve([
          { id: 'Zone A', name: 'Zone A', capacity: 50000 }
        ]);
      }
      if (table === gates) {
        return Promise.resolve([
          { id: 'Gate 1', name: 'Gate 1', zoneId: 'Zone A', currentOccupancy: 100, coordinates: '{"latitude": 34.05, "longitude": -118.24}' }
        ]);
      }
      // For other tables like incidents
      return {
        where: () => Promise.resolve([])
      };
    }
  } as any;
};

// Now import GET
import { GET } from '../app/api/telemetry/sse/route';

async function runTests() {
  console.log('Running SSE timeout integration tests...');

  // Mock global.setInterval to capture the callback
  const originalSetInterval = global.setInterval;
  let intervalCallback: (() => Promise<void>) | null = null;
  let intervalDelay = 0;
  
  // @ts-ignore
  global.setInterval = (cb: () => Promise<void>, delay: number) => {
    if (delay === 3000 || delay === undefined) {
      intervalCallback = cb;
      intervalDelay = delay || 3000;
    }
    return originalSetInterval(cb, delay);
  };

  try {
    const req = new Request('http://localhost:3000/api/telemetry/sse');
    const res = await GET(req);

    assert.strictEqual(res.headers.get('Content-Type'), 'text/event-stream');

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();

    // 1. Initial snapshot should be sent immediately
    const firstChunk = await reader.read();
    assert.ok(!firstChunk.done);
    const firstData = decoder.decode(firstChunk.value);
    assert.ok(firstData.includes('data:'), 'Should send initial snapshot data');

    // After reading the first chunk, the async start function has advanced past getSnapshot and set the interval
    assert.strictEqual(intervalDelay, 3000, 'SSE should check/tick every 3 seconds');
    assert.ok(intervalCallback !== null, 'setInterval should have been called');

    // 2. Trigger the interval callback 9 times manually (ticks 1 to 9)
    for (let i = 0; i < 9; i++) {
      await intervalCallback!();
      const chunk = await reader.read();
      assert.ok(!chunk.done);
      const data = decoder.decode(chunk.value);
      assert.ok(data.includes('data:'), 'Should send snapshot tick');
    }

    // 3. The 10th tick should close the stream and send ending event
    await intervalCallback!();
    const endingChunk = await reader.read();
    assert.ok(!endingChunk.done);
    const endingData = decoder.decode(endingChunk.value);
    assert.ok(endingData.includes('event: end'), 'Should send event: end');
    assert.ok(endingData.includes('{"stream": "ended"}'), 'Should contain end payload');

    // The stream should now be closed
    const closedChunk = await reader.read();
    assert.ok(closedChunk.done, 'Stream should be closed');

    console.log('✓ SSE timeout tests passed successfully!');
  } finally {
    global.setInterval = originalSetInterval;
  }
}

runTests().catch(err => {
  console.error('SSE timeout tests failed:', err);
  process.exit(1);
});
