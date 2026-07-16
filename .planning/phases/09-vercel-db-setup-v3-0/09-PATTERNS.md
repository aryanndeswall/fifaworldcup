# Phase 09: Vercel & DB Setup (v3.0) — Pattern Mapping

This document maps the files to be created or modified during Phase 9 to their closest codebase analogs, detailing roles, data flows, and code excerpts.

---

## 1. Summary of Phase Files

| File Path | Action | Role | Data Flow |
|---|---|---|---|
| [`drizzle.config.ts`](file:///D:/fifaworldcup/drizzle.config.ts) | Modify | Drizzle CLI Config | CLI reads config → Compiles schemas → Generates SQL migrations |
| [`packages/db/src/index.ts`](file:///D:/fifaworldcup/packages/db/src/index.ts) | Modify | Database Client & Pool Manager | Reads `DB_POOL_MAX` & URIs → Initializes Pools → Exports Drizzle DB objects |
| [`packages/db/package.json`](file:///D:/fifaworldcup/packages/db/package.json) | Modify | Node Package Config | Houses CLI execution commands for developers & CI pipelines |
| [`packages/db/src/migrate.ts`](file:///D:/fifaworldcup/packages/db/src/migrate.ts) | Create | Out-of-band DB Migrator | Reads `MIGRATION_DATABASE_URL` → Executes migrations → Tears down connection pool |

---

## 2. Detailed Pattern Mappings

### 2.1. Drizzle CLI Configuration
* **Target File:** [`drizzle.config.ts`](file:///D:/fifaworldcup/drizzle.config.ts) (Modify)
* **Role:** Centralized Drizzle Kit configuration.
* **Data Flow:** CLI command execution environment reads database URL and schema targets to compile schemas and write SQL files.
* **Closest Analog:** Root [`drizzle.config.ts`](file:///D:/fifaworldcup/drizzle.config.ts#L1-L17) (current version).
* **Code Excerpt Comparison:**
  ```diff
  -  schema: './src/lib/db/schema.ts',
  -  out: './drizzle',
  +  schema: './packages/db/src/schema.ts',
  +  out: './packages/db/drizzle',
  ```
* **Production Build Safeguard Pattern:**
  Provide a mock Postgres URI fallback to prevent static build compilation or TS checking from failing in environments where `DATABASE_URL` is omitted:
  ```typescript
  const dbUrl = process.env.DATABASE_URL || 'postgresql://mock:mock@localhost:5432/mock';
  ```

---

### 2.2. Database Client & Pool Management
* **Target File:** [`packages/db/src/index.ts`](file:///D:/fifaworldcup/packages/db/src/index.ts) (Modify)
* **Role:** Database client mapping and connection pooling constraint logic.
* **Data Flow:** Environment values (`DATABASE_URL`, `DATABASE_READONLY_URL`, `DB_POOL_MAX`) → Connection Pool initialization → Exporting typesafe ORM instances (`db`, `dbReadonly`).
* **Closest Analog:** [`packages/db/src/index.ts`](file:///D:/fifaworldcup/packages/db/src/index.ts#L11-L24) (current version).
* **Code Excerpt (Modified Connection Sizing):**
  ```typescript
  // Dynamic pool size parser with serverless-friendly defaults (max: 1 connection per lambda container)
  const maxConnections = process.env.DB_POOL_MAX ? parseInt(process.env.DB_POOL_MAX, 10) : 1;

  const writePool = new Pool({
    connectionString: dbUrl,
    ssl: dbUrl.includes('neon.tech') ? { rejectUnauthorized: false } : false,
    max: maxConnections,
    idleTimeoutMillis: 10000,
  });
  ```

---

### 2.3. Package Database Scripts Configuration
* **Target File:** [`packages/db/package.json`](file:///D:/fifaworldcup/packages/db/package.json) (Modify)
* **Role:** Defining workspace scripts for database operations.
* **Data Flow:** User/CI invokes command → Package manager invokes local CLI binaries.
* **Closest Analog:** [`apps/admin/package.json`](file:///D:/fifaworldcup/apps/admin/package.json#L5-L12).
* **Script Integration Excerpt:**
  ```json
  "scripts": {
    "db:generate": "drizzle-kit generate",
    "db:migrate": "tsx src/migrate.ts"
  }
  ```

---

### 2.4. Out-of-Band Migrator Runner
* **Target File:** `packages/db/src/migrate.ts` (Create)
* **Role:** Stateless, direct-node migration runner.
* **Data Flow:** Reads direct DB node string `MIGRATION_DATABASE_URL` (bypassing PgBouncer `6543` / `-pooler` transactional ports) → Executes pending DDL migrations → Closes pool socket.
* **Closest Analog:** [`packages/db/src/index.ts`](file:///D:/fifaworldcup/packages/db/src/index.ts) (connection pool establishment) and [`apps/admin/src/tests/run-all.ts`](file:///D:/fifaworldcup/apps/admin/src/tests/run-all.ts) (script runner structure using `tsx`).
* **Implementation Pattern:**
  ```typescript
  import { migrate } from 'drizzle-orm/node-postgres/migrator';
  import { drizzle } from 'drizzle-orm/node-postgres';
  import { Pool } from 'pg';
  import * as path from 'path';

  async function main() {
    // 1. Target direct DB port (5432) to avoid transaction pooling session locks
    const connectionString = process.env.MIGRATION_DATABASE_URL || process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('Neither MIGRATION_DATABASE_URL nor DATABASE_URL is set');
    }

    console.log('Initializing migration connection pool...');
    const pool = new Pool({
      connectionString,
      ssl: connectionString.includes('neon.tech') ? { rejectUnauthorized: false } : false,
      max: 1, // Single connection is sufficient for DDL execution
    });

    const db = drizzle(pool);

    try {
      console.log('Executing pending DDL schema updates...');
      await migrate(db, {
        migrationsFolder: path.join(__dirname, '../drizzle'),
      });
      console.log('Migrations completed successfully.');
    } catch (error) {
      console.error('Migration failed:', error);
      process.exit(1);
    } finally {
      await pool.end();
    }
  }

  main();
  ```

---

## 3. Deployment Configuration Patterns

### 3.1. Vercel Ignore Build Rules
To avoid unnecessary billing and compute costs when deploying the monorepo, both applications map their ignore command in the Vercel project dashboard to [`scripts/vercel-ignore.sh`](file:///D:/fifaworldcup/scripts/vercel-ignore.sh):
- **Admin App build ignore:**
  ```bash
  bash ../../scripts/vercel-ignore.sh admin
  ```
- **Fan App build ignore:**
  ```bash
  bash ../../scripts/vercel-ignore.sh fan
  ```

### 3.2. Serverless Database Integration Strategy
- **PgBouncer Port Binding:**
  - Standard runtime apps (`apps/admin`, `apps/fan`) connect via transaction pooler host URLs (Port `6543` / `-pooler` subdomains) dynamically stored in `DATABASE_URL` and `DATABASE_READONLY_URL`.
- **Direct Port Binding:**
  - GitHub Actions runs migrations against `MIGRATION_DATABASE_URL` mapping to direct Postgres hosts (Port `5432` / bypasses pgBouncer) to ensure transactional locks (`CREATE TABLE`, `ALTER TABLE`) execute without error.
