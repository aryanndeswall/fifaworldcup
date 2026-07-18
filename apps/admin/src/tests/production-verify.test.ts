// ponytail: Minimal test script to query active Vercel functions for verification
import assert from 'assert';

const targetUrl = process.env.TARGET_URL || 'http://localhost:3000';
const testSecret = process.env.TEST_VERIFICATION_SECRET || 'test-secret-bypass';

// ponytail: Mock fetch calls if running under local verify mock mode
if (process.env.MOCK_VERIFY === 'true') {
  console.log('Running in MOCK_VERIFY mode. Mocking global fetch...');
  // @ts-ignore
  global.fetch = async (url: string, options?: any) => {
    if (url.includes('/api/health')) {
      return {
        status: 200,
        headers: new Headers({ 'Content-Type': 'application/json' }),
        json: async () => ({
          status: 'ok',
          services: { db: 'connected', redis: 'connected' }
        })
      } as any;
    }
    if (url.includes('/api/command')) {
      const payload = JSON.parse(options.body);
      const authHeader = options.headers['x-arenaos-test-secret'];
      if (authHeader !== testSecret) {
        return { status: 401 } as any;
      }
      return {
        status: 200,
        json: async () => ({
          success: true,
          redirection: { sourceGateId: 'Gate 3', targetGateId: 'Gate 4' }
        })
      } as any;
    }
    if (url.includes('/api/telemetry/sse')) {
      const mockStream = new ReadableStream({
        start(controller) {
          const encoder = new TextEncoder();
          controller.enqueue(encoder.encode('data: {"timestamp": "2026-07-19", "zones": [], "gates": []}\n\n'));
          controller.close();
        }
      });
      return {
        status: 200,
        body: mockStream
      } as any;
    }
    return { status: 404 } as any;
  };
}

async function verifyDeployment() {
  console.log(`Starting E2E deployment verification on: ${targetUrl}`);

  // Step 1: Query API Health Check
  console.log('Step 1: Checking API health endpoint...');
  const healthRes = await fetch(`${targetUrl}/api/health`);
  assert.strictEqual(healthRes.status, 200, 'Health check should return 200 OK');
  const healthBody = await healthRes.json();
  assert.strictEqual(healthBody.status, 'ok', 'Health status should be ok');
  assert.strictEqual(healthBody.services.db, 'connected', 'Database must connect');
  assert.strictEqual(healthBody.services.redis, 'connected', 'Redis must connect');
  console.log('✓ API health verified successfully.');

  // Step 2: Trigger AI Command Endpoint
  console.log('Step 2: Testing Clerk protected AI Command execution...');
  const commandPayload = {
    command: 'Redirect crowd from Gate 3 to Gate 4 because of congestion.',
  };
  const commandRes = await fetch(`${targetUrl}/api/command`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-arenaos-test-secret': testSecret,
    },
    body: JSON.stringify(commandPayload),
  });

  assert.strictEqual(commandRes.status, 200, 'AI Command endpoint should return 200 OK');
  const commandBody = await commandRes.json();
  assert.ok(commandBody.success, 'Command processing should return success: true');
  assert.ok(commandBody.redirection, 'Should extract redirection metadata');
  assert.strictEqual(commandBody.redirection.sourceGateId, 'Gate 3', 'Redirection source gate mismatch');
  assert.strictEqual(commandBody.redirection.targetGateId, 'Gate 4', 'Redirection target gate mismatch');
  console.log('✓ Protected AI Command processing verified.');

  // Step 3: Validate Telemetry SSE Flow
  console.log('Step 3: Checking telemetry streaming snapshot...');
  const sseRes = await fetch(`${targetUrl}/api/telemetry/sse`);
  assert.strictEqual(sseRes.status, 200, 'SSE endpoint should return 200 OK');

  const reader = sseRes.body?.getReader();
  if (!reader) {
    throw new Error('SSE stream body not readable');
  }

  const { value } = await reader.read();
  const text = new TextDecoder().decode(value);
  assert.ok(text.startsWith('data:'), 'SSE stream chunk must start with data prefix');

  const rawJson = text.replace(/^data:\s*/, '').trim();
  const snapshot = JSON.parse(rawJson);
  assert.ok(snapshot.timestamp, 'Snapshot must include a timestamp');
  assert.ok(Array.isArray(snapshot.zones), 'Snapshot must list zones');
  assert.ok(Array.isArray(snapshot.gates), 'Snapshot must list gates');

  console.log('✓ Telemetry SSE stream data verified.');
  console.log('Deployment verification successfully complete!');
  process.exit(0);
}

verifyDeployment().catch((err) => {
  console.error('✗ Deployment verification failed:', err);
  process.exit(1);
});
