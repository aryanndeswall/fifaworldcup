import { db } from '@/lib/db';
import { zones, gates, turnstiles } from '@/lib/db/schema';

// Simulation state stored in-memory (resets on cold starts — acceptable for demo)
// ponytail: In production this would live in Upstash Redis
const simulationState: Record<string, { occupancy: number; throughput: number; status: string }> = {};
let simulationRunning = false;
let lastSeed = 0;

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
  }>;
  globalStats: {
    totalOccupancy: number;
    totalCapacity: number;
    percentFull: number;
    activeAlerts: number;
  };
}

function congestionLevel(pct: number): TelemetrySnapshot['zones'][0]['congestionLevel'] {
  if (pct >= 95) return 'critical';
  if (pct >= 80) return 'congested';
  if (pct >= 60) return 'elevated';
  return 'normal';
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

async function seedSimulationState() {
  // Only seed once per process lifetime
  if (Object.keys(simulationState).length > 0) return;

  const dbGates = await db.select().from(gates);
  for (const g of dbGates) {
    simulationState[g.id] = {
      occupancy: Math.floor(Math.random() * g.currentOccupancy || Math.floor(Math.random() * 1500) + 200),
      throughput: Math.floor(Math.random() * 120) + 30,
      status: 'active',
    };
  }
}

function tickSimulation() {
  // Randomly walk occupancy values each tick
  for (const id of Object.keys(simulationState)) {
    const state = simulationState[id];
    const delta = Math.floor(Math.random() * 80) - 35; // -35 to +45
    state.occupancy = clamp(state.occupancy + delta, 0, 3000);
    state.throughput = clamp(state.throughput + Math.floor(Math.random() * 20) - 10, 5, 250);
    // Occasionally flip congestion status
    if (state.occupancy > 2500) {
      state.status = 'congested';
    } else if (state.occupancy < 1000 && state.status === 'congested') {
      state.status = 'active';
    }
  }
}

export async function getSnapshot(): Promise<TelemetrySnapshot> {
  await seedSimulationState();
  tickSimulation();

  const dbZones = await db.select().from(zones);
  const dbGates = await db.select().from(gates);

  // Aggregate occupancy per zone from gates
  const zoneOccupancy: Record<string, number> = {};
  for (const g of dbGates) {
    const state = simulationState[g.id] ?? { occupancy: 0, throughput: 0, status: 'active' };
    zoneOccupancy[g.zoneId] = (zoneOccupancy[g.zoneId] ?? 0) + state.occupancy;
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

  const gateSnapshots = dbGates.map(g => {
    const state = simulationState[g.id] ?? { occupancy: 0, throughput: 30, status: 'active' };
    return {
      id: g.id,
      name: g.name,
      zoneId: g.zoneId,
      occupancy: state.occupancy,
      status: state.status,
      throughputRate: state.throughput,
    };
  });

  const totalOccupancy = zoneSnapshots.reduce((a, z) => a + z.occupancy, 0);
  const totalCapacity = dbZones.reduce((a, z) => a + z.capacity, 0);
  const activeAlerts = zoneSnapshots.filter(z => z.congestionLevel === 'congested' || z.congestionLevel === 'critical').length;

  return {
    timestamp: new Date().toISOString(),
    zones: zoneSnapshots,
    gates: gateSnapshots,
    globalStats: {
      totalOccupancy,
      totalCapacity,
      percentFull: totalCapacity > 0 ? Math.round((totalOccupancy / totalCapacity) * 100) : 0,
      activeAlerts,
    },
  };
}
