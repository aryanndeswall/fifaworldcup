import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

// ponytail: Dependency-free env parser to load credentials for local tests
function loadEnv() {
  const envPaths = [
    path.resolve(process.cwd(), '.env'),
    path.resolve(process.cwd(), 'apps/admin/.env'),
    path.resolve(process.cwd(), '../../.env'),
  ];
  for (const envPath of envPaths) {
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf8');
      for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const index = trimmed.indexOf('=');
        if (index > 0) {
          const key = trimmed.substring(0, index).trim();
          let val = trimmed.substring(index + 1).trim();
          if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.substring(1, val.length - 1);
          }
          if (!process.env[key]) {
            process.env[key] = val;
          }
        }
      }
      break;
    }
  }
}

loadEnv();

const testFiles = [
  'src/tests/redis.test.ts',
  'src/tests/simulation.test.ts',
  'src/tests/database.test.ts',
  'src/tests/command.test.ts',
  'src/tests/map-dependencies.test.ts',
  'src/tests/map-coordinate-seeding.test.ts',
  'src/tests/map-components.test.ts',
  'src/tests/charts.test.ts',
  'src/tests/ingress-dispatch.test.ts',
  'src/tests/env.test.ts',
  'src/tests/sse-timeout.test.ts',
  'src/tests/health.test.ts',
];

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log(' GSD ► RUNNING ALL UNIT & INTEGRATION TESTS');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

let failed = false;
for (const file of testFiles) {
  try {
    console.log(`\n▶ Running ${file}...`);
    execSync(`npx tsx ${file}`, { stdio: 'inherit' });
    console.log(`✓ ${file} passed.`);
  } catch (err) {
    console.error(`✗ ${file} failed.`);
    failed = true;
  }
}

if (failed) {
  console.log('\n❌ Some test suites failed.');
  process.exit(1);
} else {
  console.log('\n🎉 All test suites completed successfully!');
}
