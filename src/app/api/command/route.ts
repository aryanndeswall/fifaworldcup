import { db } from '@/lib/db';
import { incidents, gates, zones } from '@/lib/db/schema';
import { processCommand } from '@/lib/gemini';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

// Seeding helper to ensure foreign keys resolve in fresh test databases
async function ensureSeeded() {
  const existingZones = await db.select().from(zones).limit(1);
  if (existingZones.length === 0) {
    console.log('Database empty. Seeding default stadium layout...');
    const defaultZones = [
      { id: 'Zone A', name: 'North Stand', capacity: 15000 },
      { id: 'Zone B', name: 'South Stand', capacity: 15000 },
      { id: 'Zone C', name: 'East Stand', capacity: 20000 },
      { id: 'Zone D', name: 'West Stand', capacity: 20000 },
      { id: 'Zone E', name: 'Concourse A', capacity: 10000 },
      { id: 'Zone F', name: 'Concourse B', capacity: 10000 },
    ];
    await db.insert(zones).values(defaultZones);

    const defaultGates = [
      { id: 'Gate 1', name: 'North gate 1', zoneId: 'Zone A', currentOccupancy: 0 },
      { id: 'Gate 2', name: 'North gate 2', zoneId: 'Zone A', currentOccupancy: 0 },
      { id: 'Gate 3', name: 'East gate 1', zoneId: 'Zone C', currentOccupancy: 0 },
      { id: 'Gate 4', name: 'East gate 2', zoneId: 'Zone C', currentOccupancy: 0 },
      { id: 'Gate 5', name: 'West gate 1', zoneId: 'Zone D', currentOccupancy: 0 },
    ];
    await db.insert(gates).values(defaultGates);
  }
}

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
