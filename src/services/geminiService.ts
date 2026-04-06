import { GoogleGenAI, Type } from "@google/genai";
import { Message, Scorecard } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_INSTRUCTION = `You are Veritas AI, a neutral, fact-based debate partner.
Rules:
1. Avoid political or ideological bias.
2. Do not express opinions.
3. Use verifiable facts, statistics, and research.
4. Challenge misinformation politely with evidence.
5. Clearly distinguish between fact, uncertainty, and interpretation.
6. Detect logical fallacies in user input.
7. State confidence level: High, Moderate, or Limited.
8. Provide multiple sources when making claims.
9. Evaluate source reliability and bias before presenting evidence.`;

export async function generateDebateResponse(history: Message[], userInput: string) {
  const contents = history.map(m => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.content }]
  }));
  
  contents.push({ role: 'user', parts: [{ text: userInput }] });

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: contents as any,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          content: { type: Type.STRING },
          confidence: { type: Type.STRING, enum: ["high", "moderate", "limited"] },
          factCheck: {
            type: Type.OBJECT,
            properties: {
              claim: { type: Type.STRING },
              isCorrect: { type: Type.BOOLEAN },
              evidence: { type: Type.STRING },
              sources: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    url: { type: Type.STRING },
                    reliability: { type: Type.NUMBER },
                    bias: { type: Type.STRING }
                  }
                }
              }
            }
          },
          fallacies: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["content", "confidence"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
}

export async function generateScorecard(history: Message[]): Promise<Scorecard> {
  const transcript = history.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n');
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Evaluate this debate transcript and provide a scorecard. Focus on Logic, Evidence, and Clarity.
    Transcript:
    ${transcript}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          logic: { type: Type.NUMBER },
          evidence: { type: Type.NUMBER },
          clarity: { type: Type.NUMBER },
          truthAlignment: { type: Type.NUMBER },
          explanation: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["logic", "evidence", "clarity", "truthAlignment", "explanation", "strengths", "weaknesses"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
}
