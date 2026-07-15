import assert from 'assert';
import { db, incidents } from '@arenaos/db';
import { eq } from 'drizzle-orm';
import { getSnapshot } from '../lib/simulation';
import { POST as resolveIncident } from '../app/api/incidents/resolve/route';

async function runTests() {
  console.log('Running Ingress & Volunteer Dispatch Integration tests...');

  const testIncidentId = `test-inc-${Date.now()}`;
  console.log(`1. Seeding active test incident ${testIncidentId}...`);
  await db.insert(incidents).values({
    id: testIncidentId,
    title: 'Test Queue Overflow',
    category: 'crowd',
    severity: 'critical',
    zoneId: 'Zone A',
    description: 'Test incident description for queue overflow integration validation',
    status: 'active',
  });

  console.log('2. Fetching simulation snapshot...');
  const snapshot = await getSnapshot();
  const found = snapshot.incidents.find(inc => inc.id === testIncidentId);
  assert.ok(found, 'Seeded incident should be present in telemetry snapshot');
  assert.strictEqual(found?.status, 'active');

  console.log('3. Resolving incident via API endpoint...');
  const request = new Request('http://localhost/api/incidents/resolve', {
    method: 'POST',
    body: JSON.stringify({ incidentId: testIncidentId }),
  });
  const response = await resolveIncident(request);
  assert.strictEqual(response.status, 200, 'API call should return HTTP 200');
  
  const body = await response.json();
  assert.strictEqual(body.success, true, 'API success should be true');
  assert.strictEqual(body.status, 'resolved', 'API response status should be resolved');

  console.log('4. Verifying incident is removed from snapshot...');
  const snapshotAfter = await getSnapshot();
  const foundAfter = snapshotAfter.incidents.find(inc => inc.id === testIncidentId);
  assert.ok(!foundAfter, 'Resolved incident should not be present in active telemetry snapshot');

  console.log('5. Cleaning up test incident...');
  await db.delete(incidents).where(eq(incidents.id, testIncidentId));
  console.log('✓ Ingress & Volunteer Dispatch Integration tests passed successfully!');
}

runTests().catch(err => {
  const isDbIssue = err.code === 'ECONNREFUSED' || 
                    err.code === '28P01' ||
                    err.message?.includes('ECONNREFUSED') || 
                    err.message?.includes('password authentication failed') ||
                    err.cause?.code === 'ECONNREFUSED' ||
                    err.cause?.code === '28P01';
  if (isDbIssue) {
    console.warn('⚠️ Database connection or authentication failed. Skipping ingress-dispatch integration tests.');
    process.exit(0);
  }
  console.error('Test execution failed:', err);
  process.exit(1);
});
