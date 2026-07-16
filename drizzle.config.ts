import { defineConfig } from 'drizzle-kit';

const dbUrl = process.env.DATABASE_URL || 'postgresql://mock:mock@localhost:5432/mock';

export default defineConfig({
  schema: './packages/db/src/schema.ts',
  out: './packages/db/drizzle',
  dialect: 'postgresql',
  schemaFilter: ["public"],
  tablesFilter: ["zones", "gates", "turnstiles", "incidents"],
  dbCredentials: {
    url: dbUrl,
  },
});
