import { db, gates, zones } from '@arenaos/db';

export async function ensureSeeded() {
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
      { id: 'Gate 1', name: 'North gate 1', zoneId: 'Zone A', currentOccupancy: 0, coordinates: '{"latitude": 34.0528, "longitude": -118.2443}' },
      { id: 'Gate 2', name: 'North gate 2', zoneId: 'Zone A', currentOccupancy: 0, coordinates: '{"latitude": 34.0528, "longitude": -118.2431}' },
      { id: 'Gate 3', name: 'East gate 1', zoneId: 'Zone C', currentOccupancy: 0, coordinates: '{"latitude": 34.0520, "longitude": -118.2427}' },
      { id: 'Gate 4', name: 'East gate 2', zoneId: 'Zone C', currentOccupancy: 0, coordinates: '{"latitude": 34.0512, "longitude": -118.2431}' },
      { id: 'Gate 5', name: 'West gate 1', zoneId: 'Zone D', currentOccupancy: 0, coordinates: '{"latitude": 34.0512, "longitude": -118.2443}' },
    ];
    await db.insert(gates).values(defaultGates);
  }
}
