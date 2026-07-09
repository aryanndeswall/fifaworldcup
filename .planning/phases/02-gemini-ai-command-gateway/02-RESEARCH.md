# Phase 2: Gemini AI Command Gateway - Technical Research

**Date:** 2026-07-09

## 1. SDK Integration & Next.js API Routes

The project uses Next.js 15 App Router. The API route will reside at `src/app/api/command/route.ts` as a Node.js Serverless function (to avoid Edge runtime limits and support full package dependencies).

### Endpoint Specification:
- **Path:** `/api/command`
- **Method:** `POST`
- **Payload:** `{ command: string }`
- **Response:**
  ```json
  {
    "success": true,
    "incident": {
      "title": "string",
      "category": "crowd | security | medical | infrastructure",
      "severity": "low | medium | high | critical",
      "zoneId": "string",
      "description": "string"
    },
    "redirection": {
      "sourceGateId": "string",
      "targetGateId": "string",
      "reason": "string",
      "estimatedTimeMinutes": 10
    }
  }
  ```

---

## 2. Gemini structured Schema Integration

We use the official `@google/genai` SDK. To request structured JSON, we pass the Zod-like schema directly via the `responseSchema` field inside `config`.

### Model Initialization & Invocation:
```typescript
import { GoogleGenAI, Type } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const response = await ai.models.generateContent({
  model: 'gemini-2.5-flash',
  contents: command,
  config: {
    systemInstruction: "You are a stadium ops command center assistant...",
    responseMimeType: 'application/json',
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        incident: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            category: { type: Type.STRING, enum: ['crowd', 'security', 'medical', 'infrastructure'] },
            severity: { type: Type.STRING, enum: ['low', 'medium', 'high', 'critical'] },
            zoneId: { type: Type.STRING },
            description: { type: Type.STRING }
          },
          required: ['title', 'category', 'severity', 'zoneId', 'description']
        },
        redirection: {
          type: Type.OBJECT,
          properties: {
            sourceGateId: { type: Type.STRING },
            targetGateId: { type: Type.STRING },
            reason: { type: Type.STRING },
            estimatedTimeMinutes: { type: Type.INTEGER }
          },
          required: ['sourceGateId', 'targetGateId', 'reason', 'estimatedTimeMinutes']
        }
      }
    }
  }
});
```

---

## 3. Keyless Mock Fallback Implementation

To maintain local development flow and CI testing without credentials:
- If `process.env.GEMINI_API_KEY` is missing or is set to placeholder strings (e.g. `your_gemini_api_key_here`), we bypass the Google GenAI SDK call.
- We run a mock rule-based matcher on the input string to generate realistic responses:
  - If the prompt mentions "medical" or "hurt" or "doctor" -> output a medical incident.
  - If the prompt mentions "gate" and "redirect" -> output a redirection.
  - Else -> output a generic crowd incident.

Example logic:
```typescript
// ponytail: Mock fallback logic when API key is missing
if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes('placeholder')) {
  return generateMockResponse(command);
}
```

---

## 4. Validation Architecture

We will verify the implementation with:
1. **Zod Parsing:** Ensure the returned JSON strictly matches the schema.
2. **API Endpoint Test Script:** A local test script under `src/tests/command.test.ts` (or `scratch/test-command.ts`) that calls `/api/command` with mock requests, verifying both keyless mock responses and general error handling.

---
*Research completed: 2026-07-09*
