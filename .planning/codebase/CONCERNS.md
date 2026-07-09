# Codebase Concerns

**Analysis Date:** 2026-07-09

## Tech Debt & Vulnerabilities

### 1. Keyless Local Mocking Fallback
- **Concern:** The backend implements a mock response mechanism (`GeminiClient._generate_mock_response`) to simulate Gemini output if the `GEMINI_API_KEY` is missing or is a placeholder.
- **Risk:** While convenient for local development, if this key is misconfigured in production, the application will silently execute mock instructions instead of failing fast or raising alerts.
- **Mitigation:** Add an environment validation check during startup to raise a critical warning or exit if the environment is set to `production` but the key is missing/placeholder.

### 2. Lack of Frontend Unit Tests
- **Concern:** The frontend Next.js application has no tests (no Jest/Vitest/Playwright).
- **Risk:** Unintentional regressions in Zustand stores (`src/stores/`) or TanStack queries could break the volunteer dispatch board or fan map dashboard during rapid development.
- **Mitigation:** Configure a lightweight test suite (Vitest + React Testing Library) to assert basic page render states and store hooks.

### 3. Hardcoded Mock IDs in Gateway Test cases
- **Concern:** Tests and client mocks rely on hardcoded UUIDs and gate names (e.g. `c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a33`, `gate_2`, `gate_4`).
- **Risk:** If database schemas or seed files assign different IDs to zones or staff members, AI parsing will fail guardrail validations because mock outputs will reference missing entities.
- **Mitigation:** Seed the database with static IDs or fetch valid IDs dynamically during mock generation.

---

## Fragile Areas & Edge Cases

### 1. WebSocket Session Cleanup
- **Concern:** WebSocket connections are tracked in-memory by the `ConnectionManager` (`app/websocket/manager.py`).
- **Risk:** In a multi-instance production environment behind a load balancer, connections will be split across different backend instances. Broadcasting to a channel will only reach clients connected to that specific instance.
- **Mitigation:** Leverage Redis Pub/Sub to coordinate WebSocket broadcasts across multiple backend container instances.

### 2. Alembic Database In-Sync status
- **Concern:** Docker Compose mounts a local postgres volume, and Alembic migrations must be run to initialize the schema structure.
- **Risk:** If migrations fail or are out-of-sync with the python models, database queries will raise exceptions.
- **Mitigation:** Configure the docker backend startup script to run alembic upgrades (`alembic upgrade head`) automatically before launching the web server.

### 3. Ingress Gate Capacity Calculations
- **Concern:** The crowd redirect actions (e.g., Gate B to Gate D) are based on turnstile capacity levels.
- **Risk:** Rapid fluctuations in spectator ingress rate could cause ping-ponging directions, redirecting crowd flows back and forth between gates, creating confusion.
- **Mitigation:** Introduce damping factors or cooldown periods (e.g., 2-5 minutes) for any AI-recommended redirections.

---

*Concerns analysis: 2026-07-09*
*Update as issues are resolved or discovered*
