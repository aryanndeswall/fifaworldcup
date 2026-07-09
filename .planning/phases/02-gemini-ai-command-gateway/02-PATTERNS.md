# Phase 2: Gemini AI Command Gateway - Pattern Map

**Analysis Date:** 2026-07-09

## Files to be Created/Modified

### 1. Database Schema
- **Files Modified:** `src/lib/db/schema.ts` (Add `incidents` table).
- **Relational Layout:**
  - `incidents` table:
    - id: text (primary key)
    - title: text (not null)
    - category: text (not null)
    - severity: text (not null)
    - zoneId: text (references zones.id)
    - description: text
    - status: text (default 'active')
    - createdAt: timestamp (default now)

### 2. API Endpoint & Gateway
- **Files Created:**
  - `src/app/api/command/route.ts` (Next.js route handler POST endpoint).
  - `src/lib/gemini.ts` (Gemini API client wrapper with structured output configuration and mock fallback).

### 3. Testing & Validation
- **Files Created:**
  - `src/tests/command.test.ts` (tsx test file for mocking/testing `/api/command` endpoint).

---

## Established Patterns

### Next.js API POST Route Pattern
```typescript
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    // process body
    return NextResponse.json({ success: true, data: {} });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}
```

---

## Integration Points
- **Next.js Routing:** POST endpoint at `/api/command` receives commands from the frontend UI or external triggers.
- **Drizzle Client:** The API route imports `db` from `@/lib/db` to insert new incidents or update turnstiles/gates status based on the AI command gateway's structured actions.

---
*Patterns mapped: 2026-07-09*
