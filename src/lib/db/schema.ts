import { pgTable, text, integer, timestamp } from 'drizzle-orm/pg-core';

export const zones = pgTable('zones', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  capacity: integer('capacity').notNull(),
});

export const gates = pgTable('gates', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  zoneId: text('zone_id').notNull().references(() => zones.id),
  currentOccupancy: integer('current_occupancy').notNull().default(0),
  coordinates: text('coordinates'), // Stores coordinate details (e.g. JSON string representation)
});

export const turnstiles = pgTable('turnstiles', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  gateId: text('gate_id').notNull().references(() => gates.id),
  status: text('status').notNull().default('active'), // 'active' | 'congested' | 'offline'
  throughputRate: integer('throughput_rate').notNull().default(0),
});

export const incidents = pgTable('incidents', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(), // 'crowd' | 'security' | 'medical' | 'infrastructure'
  severity: text('severity').notNull(), // 'low' | 'medium' | 'high' | 'critical'
  zoneId: text('zone_id').references(() => zones.id),
  description: text('description'),
  status: text('status').notNull().default('active'), // 'active' | 'resolved'
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

