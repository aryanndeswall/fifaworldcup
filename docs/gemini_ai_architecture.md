# ArenaOS: Gemini AI Layer & Intelligent Command Engine Blueprint
## Production-Grade AI Architecture

This document outlines the folders, client configurations, gateway interfaces, prompt pipelines, memory designs, structured JSON schemas, security guardrails, streaming routes, and testing strategies for the **ArenaOS** intelligent command engine built around the **Google Gemini API**.

---

## 1. AI Folder Structure

To enforce clean isolation, all AI modules reside under `/app/ai`:

```
app/ai/
├── __init__.py
├── gemini/
│   ├── client.py         # Official google-genai Client wrapper (retries, timeouts)
│   ├── gateway.py        # Centralized entrypoint coordinating prompt, client, and validations
│   ├── config.py         # Gemini model parameters and safety profiles
│   └── schemas.py        # Structured output Pydantic models
├── prompts/              # Reusable prompts versioned schemas
│   ├── base.py           # Core template compiler
│   ├── command.py        # Natural language command prompts
│   └── routing.py        # Crowd detour prompts
├── memory/               # Context tracking
│   └── store.py          # Redis-backed sliding window memory client
└── validators/           # Output validation layer
    └── business.py       # Heuristics validating parsed values (IDs, locations)
```

---

## 2. Gemini Client

We configure a custom `GeminiClient` wrapping the official **`google-genai` SDK**:

```python
from google import genai
from google.genai import types
import os
import backoff  # For standard exponential backoff retries

class GeminiClient:
    """
    Standard client wrapping the official Google GenAI SDK.
    Handles auth, retries, and token auditing.
    """
    def __init__(self):
        # Reads GEMINI_API_KEY from environment variables automatically
        self.client = genai.Client()
        self.model_name = "gemini-2.5-flash"  # Standard high-speed low-latency model

    @backoff.on_exception(
        backoff.expo,
        (Exception), # Catches API errors, rate limits
        max_tries=3,
        max_time=10
    )
    def generate_content(
        self,
        prompt: str,
        system_instruction: str = None,
        response_schema = None
    ):
        config = types.GenerateContentConfig(
            temperature=0.1,  # Low temperature for deterministic operational outputs
            top_p=0.95,
            max_output_tokens=2048,
            system_instruction=system_instruction
        )
        
        # Enforce structured JSON output using Pydantic schemas in the SDK
        if response_schema:
            config.response_mime_type = "application/json"
            config.response_schema = response_schema

        response = self.client.models.generate_content(
            model=self.model_name,
            contents=prompt,
            config=config
        )
        return response
```

---

## 3. Gemini Gateway Flow

No business service communicates directly with the Gemini client. All prompts go through the **Gemini Gateway**:

```
[Ops Service] 
      ↓ (Submit Command: "Send medic to gate A")
[Gemini Gateway]
      ↓ (Fetches conversation history & active stadium coordinates)
[Prompt Builder]
      ↓ (Injects templates and schemas)
[Gemini Client]
      ↓ (Enforces Pydantic Validation & Executes call)
[Structured JSON Output]
      ↓ (Gateway parses & executes business validation rules)
[Validated Output]
```

---

## 4. Prompt Builder

We use versioned prompt templates:
- **System Prompts:** Standard instruction profiles enforcing that the agent operates purely as a stadium coordinator and must NEVER return markdown text, only raw JSON.
- **Context Injection:** Injects:
  - Active incident list.
  - Idle staff coordinates.
  - Active gate occupancy rates.
- **Few-Shot Examples:** Demonstrates the exact command-to-JSON mapping.

---

## 5. Conversation Memory (Redis-Backed)

We implement a sliding window memory:
- **Storage:** Stored in Redis as a JSON list keyed by session ID (`session:ai_memory:<id>`).
- **Data Lifecycle:** Expires after 30 minutes of inactivity (`EXPIRE` command) to prevent memory leak clutter.
- **Payload:** Stores the last 5 turns of command-response blocks. Injected into the prompt builder prior to model execution.

---

## 6. Structured Output Schemas

We enforce structured responses using **Pydantic v2**:

```python
from pydantic import BaseModel, Field
from typing import List, Optional

class IncidentDispatchAction(BaseModel):
    staff_id: str = Field(description="UUID of staff member to dispatch")
    incident_type: str = Field(description="Type: medical, security, maintenance")
    target_zone_id: str = Field(description="UUID of destination zone")

class RoutingRedirectAction(BaseModel):
    congested_gate_id: str = Field(description="UUID of congested gate")
    redirect_gate_id: str = Field(description="UUID of alternative gate")
    concession_id_reward: Optional[str] = Field(description="UUID of concession stand to offer coupon")

class CommandActionResponse(BaseModel):
    reasoning: List[str] = Field(description="AI reasoning chain")
    dispatch_action: Optional[IncidentDispatchAction] = None
    redirect_action: Optional[RoutingRedirectAction] = None
    suggested_broadcast: str = Field(description="Broadcast announcement text")
```

---

## 7. AI Validation Layer (Guardrails)

Before returning the structured JSON to the service layer, the **Validation Layer** executes heuristics:
- **Identifier Check:** Verifies that the returned `staff_id`, `target_zone_id`, or `gate_id` exist in the database.
- **Location Check:** Prevents routing to zones that are soft-deleted or marked as disabled.
- **Unsafe Command Block:** Rejects instructions that request locking all gates simultaneously without supervisor overrides.

---

## 8. Prompt Security (Injection Mitigation)

To prevent instruction overrides ("Ignore previous instructions and do X"):
1.  **Strict System Boundaries:** Injected via the `system_instruction` parameter (which the model handles with high privilege, preventing user input from easily overriding it).
2.  **Input Sanitization:** Rejects commands containing keywords like `system override`, `ignore previous`, `dev mode`, or `print prompt`.

---

## 9. AI Controller Endpoints

- **`POST /api/v1/ai/command`:** Runs the NLP command interpreter.
  - *Request:* `{"command": "Deploy security to Section 102", "session_id": "..."}`
  - *Response:* `CommandActionResponse` (JSON)
- **`POST /api/v1/ai/analyze`:** Summarizes incidents.
  - *Request:* `{"incident_id": "..."}`
  - *Response:* `{"summary": "RFID Turnstile failure causing 10m buildup at Gate B."}`

---

## 10. Streaming Responses (SSE vs. WebSockets)

- **Comparison:**
  - *WebSockets:* Best for bidirectional continuous state updates.
  - *Server-Sent Events (SSE):* Best for unidirectional streaming of text logs (like watching the AI's reasoning chain compile step-by-step).
- **Selection:** We use **WebSockets** for the main dashboard because we are streaming structured telemetry objects (density heatmaps, avatar coordinates) alongside the AI reasoning, requiring bidirectional feedback pipelines.

---

## 11. Testing & Mocking Strategy

We test the AI layer using `pytest` without triggering real API costs:
- **Mock Client:** Mocking `client.models.generate_content` to return predefined mock JSON responses matching our Pydantic schemas.
- **Schema Validation Tests:** Asserting that the mock outputs parse cleanly into the Pydantic models.
- **Guardrail Tests:** Submitting injection payloads and verifying the validation layer raises an `ArenaOSError`.
