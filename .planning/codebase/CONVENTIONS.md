# Coding Conventions

**Analysis Date:** 2026-07-09

## Naming Patterns

### Files & Directories:
- **TypeScript/React:** PascalCase for React components (`SideRays.tsx`), kebab-case or directory names in parentheses for pages (`(dashboard)`), camelCase for custom hooks (`useCrowdStore.ts`).
- **Python:** snake_case for all module files (`client.py`, `gateway.py`, `ai.py`).
- **Tests:** `test_*.py` for python tests.

### Functions & Methods:
- **Python:** snake_case (`process_command`, `_apply_guardrails`).
- **TypeScript:** camelCase (`useCrowdStore`, `health_check` in python backend is snake_case).

### Variables:
- **Python/TS Variables:** camelCase in TypeScript, snake_case in Python.
- **Constants:** UPPER_SNAKE_CASE in both languages (`VALID_CHANNELS`, `API_V1_STR`).
- **Private properties:** Prefixed with a single underscore in Python (`_parse_and_validate`, `_apply_guardrails`).

### Types & Schemas:
- **Pydantic schemas:** PascalCase (`CommandActionResponse`, `AICommandRequest`).
- **TypeScript Types/Interfaces:** PascalCase.

---

## Code Style

### Python (Backend)
- Standard PEP 8 formatting is preferred.
- Type annotations are highly encouraged on all function signatures (`def process_command(self, user_command: str) -> CommandActionResponse:`).
- Explicit `try...except` blocks with precise exceptions (e.g., `json.JSONDecodeError`, `ValidationError`, `ArenaOSError`).

### TypeScript / Next.js (Frontend)
- Indentation: 2 spaces.
- Semicolons: Required (as defined in `.prettierrc`).
- Quotes: Single quotes preferred for code strings, double quotes for JSX attributes.
- TailwindCSS: Clean class ordering.

---

## Import Organization

### Python (Backend)
1. Standard library imports (e.g., `import json`, `import logging`).
2. Third-party package imports (e.g., `from fastapi import APIRouter`, `from pydantic import BaseModel`).
3. Local/application imports (e.g., `from app.ai.gemini.gateway import gemini_gateway`).

### TypeScript (Frontend)
1. React core imports.
2. Third-party libraries (e.g., `@tanstack/react-query`, `zustand`, `framer-motion`).
3. Shared components and hooks (`@/components`, `@/hooks`).
4. Local assets and styles.

---

## Error Handling

### Python (Backend)
- **Central Exception Base:** `ArenaOSError` (from `app.exceptions.base`) is the base class for operations errors. It carries a `status_code` and a `message`.
- **FastAPI Exception Handlers:** Handlers registered in `app/main.py` intercept `ArenaOSError` and general `Exception` types to format error responses into standard JSON:
  ```json
  {"detail": "Error message"}
  ```
- **Validation Exceptions:** Raise `ValidationError` when inputs fail Pydantic structure checks or custom business validation guardrails.

---

## Logging

- **Framework:** Python's native `logging` library.
- **Logger Namespace:** `"ArenaOS"` is used by all application files to ensure centralized logging.
- **Best Practices:**
  - Log failures with `logger.error` or `logger.warning` with error contexts.
  - Log core operations (e.g., parsing user commands, WebSocket connection joins) at `logger.info` or `logger.debug` levels.

---

## Comments & Documentation

- **Mindset:** Explain *why* a design decision was made, not *what* the code does (matches **Ponytail** mode requirements).
- **Docstrings:** Use docstrings for classes and gateways describing their responsibilities (e.g., `GeminiGateway` and `GeminiClient` class docs).
- **Ponytail comments:** Use `# ponytail:` or `// ponytail:` comments to mark intentional simplifications (e.g., mocking fallback behaviors to support keyless deployments).

---

*Conventions analysis: 2026-07-09*
*Update as rules evolve*
