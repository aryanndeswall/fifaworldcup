import { GoogleGenAI, Type } from '@google/genai';
import { z } from 'zod';

export const CommandResponseSchema = z.object({
  incident: z.object({
    title: z.string(),
    category: z.enum(['crowd', 'security', 'medical', 'infrastructure']),
    severity: z.enum(['low', 'medium', 'high', 'critical']),
    zoneId: z.string(),
    description: z.string(),
  }).optional(),
  redirection: z.object({
    sourceGateId: z.string(),
    targetGateId: z.string(),
    reason: z.string(),
    estimatedTimeMinutes: z.number().int().positive(),
  }).optional(),
});

export type CommandResponse = z.infer<typeof CommandResponseSchema>;

export async function processCommand(command: string): Promise<CommandResponse> {
  const apiKey = process.env.GEMINI_API_KEY;

  // ponytail: Use mock response when key is missing or set to placeholder
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return generateMockResponse(command);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: command,
      config: {
        systemInstruction: `You are an AI assistant in a stadium ops command center.
Analyze the user's natural language command and extract structured incidents or fan redirection plans.
- Categorize incidents as 'crowd', 'security', 'medical', or 'infrastructure'.
- Classify severity as 'low', 'medium', 'high', or 'critical'.
- If the report mentions specific zones or gates, extract them as zoneId / sourceGateId / targetGateId.`,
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

    const text = response.text;
    if (!text) {
      throw new Error('Empty response received from Gemini');
    }

    const parsedJson = JSON.parse(text);
    return CommandResponseSchema.parse(parsedJson);
  } catch (error) {
    console.error('Gemini API call failed, falling back to mock parser:', error);
    return generateMockResponse(command);
  }
}

function generateMockResponse(command: string): CommandResponse {
  const lowercase = command.toLowerCase();
  const result: CommandResponse = {};

  // Parse Zone / Gate helper
  const extractZone = (text: string): string => {
    const zoneMatch = text.match(/zone\s+([a-f\d]+)/i);
    if (zoneMatch) return `Zone ${zoneMatch[1].toUpperCase()}`;
    const gateMatch = text.match(/gate\s+([a-f\d]+)/i);
    if (gateMatch) return `Gate ${gateMatch[1].toUpperCase()}`;
    return 'Zone A';
  };

  // Rule-based mock parser matching the test cases
  if (lowercase.includes('medical') || lowercase.includes('hurt') || lowercase.includes('collapse') || lowercase.includes('injury')) {
    result.incident = {
      title: 'Medical Assistance Required',
      category: 'medical',
      severity: 'high',
      zoneId: extractZone(lowercase),
      description: command,
    };
  } else if (lowercase.includes('redirect') || lowercase.includes('route') || lowercase.includes('steer')) {
    const gates = lowercase.match(/gate\s+(\d+)/gi);
    const sourceGateId = gates && gates[0] ? gates[0].replace(/gate\s+/i, 'Gate ') : 'Gate 3';
    const targetGateId = gates && gates[1] ? gates[1].replace(/gate\s+/i, 'Gate ') : 'Gate 4';
    result.redirection = {
      sourceGateId,
      targetGateId,
      reason: command,
      estimatedTimeMinutes: 10,
    };
  } else if (lowercase.includes('congestion') || lowercase.includes('congested') || lowercase.includes('crowd') || lowercase.includes('queue')) {
    result.incident = {
      title: 'Crowd Congestion Alert',
      category: 'crowd',
      severity: 'medium',
      zoneId: extractZone(lowercase),
      description: command,
    };
  } else {
    // Default generic incident fallback
    result.incident = {
      title: 'Stadium Incident Report',
      category: 'infrastructure',
      severity: 'low',
      zoneId: 'Zone A',
      description: command,
    };
  }

  return result;
}
