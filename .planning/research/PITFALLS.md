# Pitfalls Research

**Domain:** Serverless Full-Stack Next.js (ArenaOS Migration)
**Researched:** 2026-07-09
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Serverless Database Connection Starvation

**What goes wrong:**
During high spectator ingress spikes (many concurrent clients), database queries suddenly fail with "Too many connections" errors.

**Why it happens:**
Stateless serverless instances (Vercel Edge/Serverless) scale horizontally. Each instance initiates its own PostgreSQL connection. Standard PostgreSQL only supports a few hundred concurrent connections before failing.

**How to avoid:**
Use a Neon connection pooler (Websocket proxying or pooler endpoint) rather than direct database node connection URIs. Cache database client connections globally in the codebase.

**Warning signs:**
Database query latency spikes under stress test; client queries fail intermittently with connection pool exhaustion logs.

**Phase to address:**
Phase 1 (Database & API migration).

---

### Pitfall 2: Serverless Function Execution Timeout on AI Gates

**What goes wrong:**
Coordinator commands timed out with a 504 Gateway Timeout from Vercel.

**Why it happens:**
Vercel serverless functions on the Hobby tier have a maximum execution duration limit of 10 seconds. Cold starts combined with large prompts, schema generations, and database operations can easily exceed this limit.

**How to avoid:**
1. Migrate the AI routing gateway to Vercel Edge functions (which support longer streaming limits and faster cold starts).
2. Set low timeout values on database queries.
3. Stream AI responses or return immediately with an incident ID while processing dispatches asynchronously.

**Warning signs:**
504 status codes on `/api/ai/command` endpoint; average response time exceeds 8 seconds during local checks.

**Phase to address:**
Phase 1 (AI Command Router).

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Simple polling instead of SSE | Extremely fast to build. | Inefficient resource use, database load scales linearly with browser tabs. | Acceptable for MVP initial route verification. |
| Hardcoded Mock Mappings | Keyless testing works without API keys. | Breaks tests when database records change. | Only during initial setup, must migrate to dynamic IDs before launch. |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Gemini API | Including Markdown backticks (e.g. ` ```json `) in the model's text return. | Pass `response_mime_type: "application/json"` in model configuration and strip leading markdown wrappers programmatically. |
| Neon Database | Forgetting to run schema migrations under serverless. | Write a separate migration script that runs `drizzle-kit push:pg` or database sync routines on deployment hooks. |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Spatial Proximity scans without indexes | Latency increases exponentially with coordinate counts. | Add spatial indexing (`GiST` indexes) in Postgres/PostGIS. | >1,000 zone check-ins per minute |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Leaking `GEMINI_API_KEY` to client | Users can hijack key for personal use, racking up massive bills. | Keep Gemini API calls strictly inside serverless route files; never reference `NEXT_PUBLIC_GEMINI_API_KEY`. |
| Unauthenticated Incident dispatches | Attackers could flood operations with fake dispatches. | Secure all `/api/ai/` endpoints behind coordinator session cookies. |

---
*Pitfalls research for: ArenaOS Smart Stadium platform*
*Researched: 2026-07-09*
