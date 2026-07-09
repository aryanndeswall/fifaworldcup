import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';

// ponytail: Using standard pg Pool instead of Neon HTTP driver so the same DB_URL
// works for both local Docker Postgres (tcp) and Neon production (ssl tcp).
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not defined in the environment variables');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL.includes('neon.tech') ? { rejectUnauthorized: false } : false,
});

export const db = drizzle(pool);

