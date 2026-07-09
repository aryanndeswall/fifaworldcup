import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

export * from './schema';

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  throw new Error('DATABASE_URL is not defined in the environment variables');
}

const readonlyDbUrl = process.env.DATABASE_READONLY_URL || dbUrl;

const writePool = new Pool({
  connectionString: dbUrl,
  ssl: dbUrl.includes('neon.tech') ? { rejectUnauthorized: false } : false,
});

const readPool = new Pool({
  connectionString: readonlyDbUrl,
  ssl: readonlyDbUrl.includes('neon.tech') ? { rejectUnauthorized: false } : false,
});

export const db = drizzle(writePool, { schema });
export const dbReadonly = drizzle(readPool, { schema });
