import { db, incidents } from '@arenaos/db';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { incidentId } = body;

    if (!incidentId || typeof incidentId !== 'string') {
      return NextResponse.json({ success: false, error: 'Incident ID is required' }, { status: 400 });
    }

    const updated = await db.update(incidents)
      .set({ status: 'resolved' })
      .where(eq(incidents.id, incidentId))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json({ success: false, error: 'Incident not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, status: 'resolved' });
  } catch (error: any) {
    console.error('API /api/incidents/resolve failure:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Internal Server Error'
    }, { status: 500 });
  }
}
