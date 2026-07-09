# Phase 2: Gemini AI Command Gateway - Context

**Gathered:** 2026-07-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Expose a typesafe POST endpoint at `/api/command` that leverages the Gemini API to parse natural language stadium coordinator requests into validated, structured incident definitions and crowd redirection commands.

</domain>

<decisions>
## Implementation Decisions

### SDK Selection
- **D-01:** Use the official **Google GenAI SDK (`@google/genai`)** for all Gemini API communications (using `gemini-2.5-flash` model).

### Structured Output and Validation
- **D-02:** Enforce structured JSON returns using Gemini's native `responseSchema` parameters mapped from our Pydantic-like typescript shapes. Validate output structures using a Zod validator on receipt to ensure integrity before database insertion.

### Keyless Mock Fallback
- **D-03:** Support keyless environments by automatically generating realistic mock actions when `GEMINI_API_KEY` is absent (using `// ponytail:` comment tags to mark mock logic).

### Routing
- **D-04:** Consolidate the endpoint under Next.js App Router API directory: `/src/app/api/command/route.ts`.

### the agent's Discretion
- Exact system prompt layout, prompt templates, and structural validation routines are left to the agent's discretion.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

- No external specs — requirements fully captured in decisions above.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/lib/db/schema.ts` — Relational DB layouts (zones, gates, turnstiles) to populate structured outputs.
- `src/stores/useIncidentStore.ts` — Client store for tracking incidents.

### Established Patterns
- We can inspect the old Python implementation in `git show HEAD:apps/backend/app/ai/gemini/client.py` and `git show HEAD:apps/backend/app/ai/gemini/gateway.py` to port system instructions and mock behavior patterns.

</code_context>

<specifics>
## Specific Ideas
- The system instructions should instruct Gemini to output action structures matching:
  - `incident`: { title: string, category: string, severity: string, zoneId: string, description: string }
  - `redirection`: { sourceGateId: string, targetGateId: string, reason: string, estimatedTimeMinutes: number }

</specifics>

<deferred>
## Deferred Ideas
- None — discussion stayed within phase scope.

</deferred>

---
*Phase: 02-gemini-ai-command-gateway*
*Context gathered: 2026-07-09*
