import { db, incidents, gates, zones } from '@arenaos/db';
import { processCommand } from '@arenaos/lib';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { ensureSeeded } from '../../../lib/seed';

export async function POST(request: Request) {
  try {
    const { command } = await request.json();
    if (!command) {
      return NextResponse.json({ success: false, error: 'Command prompt is required' }, { status: 400 });
    }

    // Ensure database is seeded with layout metadata first
    await ensureSeeded();

    // Call Gemini translation gateway
    const action = await processCommand(command);

    // Apply database updates
    if (action.incident) {
      // Resolve zoneId: the AI may return a gate ID (e.g. "Gate 3") or zone ID (e.g. "Zone A").
      // Validate it exists in zones; if it's a gate, look up its parent zone instead.
      let resolvedZoneId: string | null = null;
      const extractedId = action.incident.zoneId;
      if (extractedId) {
        const matchedZone = await db.select().from(zones).where(eq(zones.id, extractedId)).limit(1);
        if (matchedZone.length > 0) {
          resolvedZoneId = extractedId;
        } else {
          const matchedGate = await db.select().from(gates).where(eq(gates.id, extractedId)).limit(1);
          if (matchedGate.length > 0) {
            resolvedZoneId = matchedGate[0].zoneId;
          }
        }
      }

      await db.insert(incidents).values({
        id: crypto.randomUUID(),
        title: action.incident.title,
        category: action.incident.category,
        severity: action.incident.severity,
        zoneId: resolvedZoneId,
        description: action.incident.description,
        status: 'active',
        createdAt: new Date(),
      });
    }

    if (action.redirection) {
      // Simulate gate load adjustments
      await db.update(gates)
        .set({ currentOccupancy: 500 })
        .where(eq(gates.id, action.redirection.targetGateId));
    }

    return NextResponse.json({
      success: true,
      ...action
    });
  } catch (error: any) {
    console.error('API /api/command failure:', error);
    return NextResponse.json({
      success: false,
      error: error.message || 'Internal Server Error'
    }, { status: 500 });
  }
}
