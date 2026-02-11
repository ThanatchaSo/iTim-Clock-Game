import { GoogleGenAI, Type } from "@google/genai";
import { Routine } from '../types';

const getAiClient = () => {
  if (!process.env.API_KEY) {
    console.warn("API Key not found. AI features will be disabled.");
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateFriendlyMessage = async (
  timeString: string,
  routine: Routine
): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return routine.description;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a single short, cheerful sentence for a kindergarten child.
      Context: The time is ${timeString}. The current routine is "${routine.name}".
      The message should be encouraging or a fun fact related to this time of day.
      Keep it very simple and under 15 words.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            message: { type: Type.STRING }
          }
        }
      }
    });

    const json = JSON.parse(response.text || '{}');
    return json.message || routine.description;
  } catch (error) {
    console.error("Error generating message:", error);
    return routine.description;
  }
};

export const generateChallengeTime = async (): Promise<{ hours: number; minutes: number; prompt: string }> => {
  const ai = getAiClient();
  // Fallback if no API key
  if (!ai) {
    const h = Math.floor(Math.random() * 12) + 1;
    const m = Math.floor(Math.random() * 2) * 30; // 0 or 30
    return { hours: h, minutes: m, prompt: `Can you set the clock to ${h}:${m === 0 ? '00' : m}?` };
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Generate a random time for a child to practice setting the clock. Keep minutes to either 00 or 30 for simplicity.",
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hours: { type: Type.INTEGER },
            minutes: { type: Type.INTEGER },
            prompt: { type: Type.STRING, description: "A friendly request like 'Show me 3 o'clock!'" }
          }
        }
      }
    });
    
    const data = JSON.parse(response.text || '{}');
    return {
      hours: data.hours ?? 12,
      minutes: data.minutes ?? 0,
      prompt: data.prompt ?? "Show me 12:00!"
    };

  } catch (e) {
    return { hours: 9, minutes: 0, prompt: "Show me 9:00!" };
  }
};
