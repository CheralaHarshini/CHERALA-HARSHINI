import { GoogleGenAI, Type } from "@google/genai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export interface AnalysisResult {
  isBullying: boolean;
  severity: "low" | "medium" | "high" | "none";
  category: string[];
  explanation: string;
  confidence: number;
}

export async function analyzeText(text: string): Promise<AnalysisResult> {
  if (!GEMINI_API_KEY) {
    throw new Error("Gemini API key is not configured.");
  }

  const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the following text for cyberbullying. 
    Text: "${text}"`,
    config: {
      systemInstruction: `You are an expert in digital safety and cyberbullying detection. 
      Your task is to analyze text for harmful content including harassment, hate speech, threats, and exclusion.
      
      Cyberbullying criteria:
      1. Harassment: Repeatedly sending mean or insulting messages.
      2. Exclusion: Intentionally leaving someone out of an online group.
      3. Outing: Sharing someone's secrets or embarrassing information online.
      4. Cyberstalking: Sending frequent, threatening, or intimidating messages.
      5. Fraping: Logging into someone's account and posting inappropriate content.
      
      Provide a structured JSON response.
      Categories can include: "Harassment", "Hate Speech", "Threat", "Insult", "Doxing", "Sexual Harassment", "None".
      Severity: "none", "low", "medium", "high".
      Confidence: a number between 0 and 1.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isBullying: { type: Type.BOOLEAN },
          severity: { type: Type.STRING, enum: ["none", "low", "medium", "high"] },
          category: { type: Type.ARRAY, items: { type: Type.STRING } },
          explanation: { type: Type.STRING },
          confidence: { type: Type.NUMBER }
        },
        required: ["isBullying", "severity", "category", "explanation", "confidence"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Failed to analyze content.");
  }
}
