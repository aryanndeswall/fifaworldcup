import { NextResponse } from 'next/server';
import { dbReadonly } from '@arenaos/db';
import { redis } from '@arenaos/lib';
import { sql } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export async function GET() {
  let dbStatus = 'disconnected';
  let redisStatus = 'disconnected';
  let hasError = false;

  try {
    await dbReadonly.execute(sql`SELECT 1`);
    dbStatus = 'connected';
  } catch (err: any) {
    dbStatus = `error: ${err.message || err}`;
    hasError = true;
  }

  try {
    const pingResponse = await redis.ping();
    if (pingResponse === 'PONG' || pingResponse) {
      redisStatus = 'connected';
    } else {
      redisStatus = 'unexpected response';
      hasError = true;
    }
  } catch (err: any) {
    redisStatus = `error: ${err.message || err}`;
    hasError = true;
  }

  const payload = {
    status: hasError ? 'error' : 'ok',
    services: {
      db: dbStatus,
      redis: redisStatus,
    },
  };

  return NextResponse.json(payload, {
    status: hasError ? 500 : 200,
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
    }
  });
}
