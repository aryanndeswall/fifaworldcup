import { db, zones, gates, incidents } from '@arenaos/db';
import { redis } from '@arenaos/lib';
import { eq } from 'drizzle-orm';

export interface TelemetrySnapshot {
  timestamp: string;
  zones: Array<{
    id: string;
    name: string;
    capacity: number;
    occupancy: number;
    percentFull: number;
    congestionLevel: 'normal' | 'elevated' | 'congested' | 'critical';
  }>;
  gates: Array<{
    id: string;
    name: string;
    zoneId: string;
    occupancy: number;
    status: string;
    throughputRate: number;
    latitude: number;
    longitude: number;
  }>;
  globalStats: {
    totalOccupancy: number;
    totalCapacity: number;
    percentFull: number;
    activeAlerts: number;
  };
  incidents: Array<{
    id: string;
    title: string;
    category: string;
    severity: string;
    zoneId: string | null;
    description: string | null;
    status: string;
    createdAt: string;
  }>;
}

export function congestionLevel(pct: number): TelemetrySnapshot['zones'][0]['congestionLevel'] {
  if (pct >= 95) return 'critical';
  if (pct >= 80) return 'congested';
  if (pct >= 60) return 'elevated';
  return 'normal';
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

// Loads simulation state from Redis or seeds it if missing
async function loadSimulationState(): Promise<Record<string, { occupancy: number; throughput: number; status: string }>> {
  const cacheKey = 'stadium:telemetry';
  try {
    const cached = await redis.hgetall(cacheKey);
    if (cached && Object.keys(cached).length > 0) {
      const state: Record<string, { occupancy: number; throughput: number; status: string }> = {};
      for (const [k, v] of Object.entries(cached)) {
        if (typeof v === 'string') {
          state[k] = JSON.parse(v);
        } else {
          state[k] = v as any;
        }
      }
      return state;
    }
  } catch (err) {
    console.error('Failed to read simulation state from Redis, seeding default:', err);
  }

  // Seed default state
  const dbGates = await db.select().from(gates);
  const state: Record<string, { occupancy: number; throughput: number; status: string }> = {};
  for (const g of dbGates) {
    state[g.id] = {
      occupancy: Math.floor(Math.random() * g.currentOccupancy || Math.floor(Math.random() * 1500) + 200),
      throughput: Math.floor(Math.random() * 120) + 30,
      status: 'active',
    };
  }
  
  try {
    await redis.hset(cacheKey, state);
  } catch (err) {
    console.error('Failed to save seeded simulation state to Redis:', err);
  }

  return state;
}

async function saveSimulationState(state: Record<string, { occupancy: number; throughput: number; status: string }>) {
  const cacheKey = 'stadium:telemetry';
  try {
    await redis.hset(cacheKey, state);
  } catch (err) {
    console.error('Failed to save updated simulation state to Redis:', err);
  }
}

export function tickSimulation(state: Record<string, { occupancy: number; throughput: number; status: string }>) {
  for (const id of Object.keys(state)) {
    const s = state[id];
    const delta = Math.floor(Math.random() * 80) - 35; // -35 to +45
    s.occupancy = clamp(s.occupancy + delta, 0, 3000);
    s.throughput = clamp(s.throughput + Math.floor(Math.random() * 20) - 10, 5, 250);
    if (s.occupancy > 2500) {
      s.status = 'congested';
    } else if (s.occupancy < 1000 && s.status === 'congested') {
      s.status = 'active';
    }
  }
}

export async function getSnapshot(): Promise<TelemetrySnapshot> {
  const state = await loadSimulationState();
  tickSimulation(state);
  await saveSimulationState(state);

  const dbZones = await db.select().from(zones);
  const dbGates = await db.select().from(gates);

  const zoneOccupancy: Record<string, number> = {};
  for (const g of dbGates) {
    const s = state[g.id] ?? { occupancy: 0, throughput: 0, status: 'active' };
    zoneOccupancy[g.zoneId] = (zoneOccupancy[g.zoneId] ?? 0) + s.occupancy;
  }

  const zoneSnapshots = dbZones.map(z => {
    const occ = zoneOccupancy[z.id] ?? 0;
    const pct = Math.round((occ / z.capacity) * 100);
    return {
      id: z.id,
      name: z.name,
      capacity: z.capacity,
      occupancy: occ,
      percentFull: Math.min(pct, 100),
      congestionLevel: congestionLevel(pct),
    };
  });

  const gateSnapshots = dbGates.map((g, index) => {
    const s = state[g.id] ?? { occupancy: 0, throughput: 30, status: 'active' };
    
    // Parse coordinates with deterministic radial fallback centered on stadium
    let latitude = 34.0522;
    let longitude = -118.2437;
    if (g.coordinates) {
      try {
        const parsed = JSON.parse(g.coordinates);
        if (typeof parsed.latitude === 'number' && typeof parsed.longitude === 'number') {
          latitude = parsed.latitude;
          longitude = parsed.longitude;
        }
      } catch (e) {
        console.warn(`Failed to parse coordinates for gate ${g.id}:`, e);
      }
    } else {
      // Fallback ring offset based on index
      const angle = (index * 2 * Math.PI) / 5;
      const radius = 0.0008; // deterministic small offset
      latitude += Math.sin(angle) * radius;
      longitude += Math.cos(angle) * radius;
    }

    return {
      id: g.id,
      name: g.name,
      zoneId: g.zoneId,
      occupancy: s.occupancy,
      status: s.status,
      throughputRate: s.throughput,
      latitude,
      longitude,
    };
  });

  const totalOccupancy = zoneSnapshots.reduce((a, z) => a + z.occupancy, 0);
  const totalCapacity = dbZones.reduce((a, z) => a + z.capacity, 0);
  const activeAlerts = zoneSnapshots.filter(z => z.congestionLevel === 'congested' || z.congestionLevel === 'critical').length;

  const dbIncidents = await db.select().from(incidents).where(eq(incidents.status, 'active'));

  const incidentSnapshots = dbIncidents.map(inc => ({
    id: inc.id,
    title: inc.title,
    category: inc.category,
    severity: inc.severity,
    zoneId: inc.zoneId,
    description: inc.description,
    status: inc.status,
    createdAt: inc.createdAt.toISOString(),
  }));

  return {
    timestamp: new Date().toISOString(),
    zones: zoneSnapshots.sort((a, b) => a.id.localeCompare(b.id)),
    gates: gateSnapshots.sort((a, b) => a.id.localeCompare(b.id)),
    globalStats: {
      totalOccupancy,
      totalCapacity,
      percentFull: totalCapacity > 0 ? Math.round((totalOccupancy / totalCapacity) * 100) : 0,
      activeAlerts,
    },
    incidents: incidentSnapshots.sort((a, b) => a.id.localeCompare(b.id)),
  };
}
