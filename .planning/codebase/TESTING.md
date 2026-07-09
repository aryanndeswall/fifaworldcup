# Testing Patterns

**Analysis Date:** 2026-07-09

## Test Framework

### Backend (Python)
- **Runner:** `pytest` (v8.2.2).
- **Client Integration Tool:** `fastapi.testclient.TestClient` for synchronous HTTP endpoint verification.
- **Assertion:** Standard Python `assert` expressions and `pytest.raises` for exception handling validation.
- **Execution Command:**
  ```bash
  # Run all backend tests from the apps/backend directory
  pytest
  ```

### Frontend (TypeScript)
- Currently has no configured unit testing framework (no Jest/Vitest/Playwright packages are present in dependencies yet). Testing is conducted via manual web verification and FastAPI endpoint health assertions.

---

## Test File Organization

### Python (Backend)
- All test suites reside under `/apps/backend/tests/`.
- **Naming Pattern:** `test_*.py` (e.g., `test_ai.py`, `test_health.py`, `test_twin.py`).

```
apps/backend/
├── app/
└── tests/
    ├── test_ai.py       # Gemini Client/Gateway unit and route checks
    ├── test_health.py   # Liveness, readiness, and health status checks
    └── test_twin.py     # Simulator state and telemetry updates verification
```

---

## Mocking and Test Patterns

### 1. Keyless Test Strategy (Sandbox Mocking)
To enable testing without credentials, the system incorporates sandbox fallback modes.
- The `gemini_client` has a local sandbox simulation method `_generate_mock_response()` that returns pre-determined JSON payloads when `GEMINI_API_KEY` is not found or is a placeholder.
- This allows testing AI routing logic and schemas locally without calling out to the Google GenAI endpoints.

### 2. HTTP Endpoint Assertions
Standard TestClient checks query endpoints and verify JSON attributes:
```python
def test_ai_controller_command_endpoint():
    response = client.post("/api/v1/ai/command", json={"command": "Deploy emergency medical staff"})
    assert response.status_code == 200
    
    payload = response.json()
    assert payload["success"] is True
    assert "dispatch_action" in payload
```

### 3. Exception Checking
Use `pytest.raises` to verify that invalid inputs trigger the appropriate validation exception:
```python
def test_gateway_guardrail_reject():
    with pytest.raises(ValidationError):
        gemini_gateway._parse_and_validate('{"reasoning": ["failed"], "dispatch_action": {"target_zone_id": "unknown_zone"}}')
```

---

*Testing patterns analysis: 2026-07-09*
*Update as testing libraries are added*
