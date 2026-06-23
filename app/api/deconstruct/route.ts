import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const taskSchema = {
  type: Type.OBJECT,
  properties: {
    tasks: {
      type: Type.ARRAY,
      description: "A list of structured, actionable micro-tasks extracted from the panic dump.",
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Short, action-oriented title starting with an imperative verb." },
          context: { type: Type.STRING, description: "Tactical, immediate advice or reassurance on how to handle it right now." },
          urgency: { type: Type.STRING, enum: ["CRITICAL", "HIGH", "MEDIUM"] },
          estimatedMinutes: { type: Type.INTEGER, description: "Realistic micro-duration under 30 minutes." }
        },
        required: ["title", "context", "urgency", "estimatedMinutes"],
      },
    },
  },
  required: ["tasks"],
};

// Helper delay function for our retry logic
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request: Request) {
  try {
    const { panicDump } = await request.json();
    if (!panicDump) {
      return NextResponse.json({ error: "Panic dump text is required." }, { status: 400 });
    }

    let response;
    let maxRetries = 3;
    let baseDelay = 1500; // Start with a 1.5 second fallback delay

    for (let i = 0; i < maxRetries; i++) {
      try {
        response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: `Deconstruct the following chaotic thoughts and schedule them into immediate, structured micro-tasks: "${panicDump}"`,
          config: {
            systemInstruction: "You are Clutch AI, an aggressive execution engine that saves individuals from missing critical deadlines. Break overwhelming tasks into immediate, bite-sized, non-intimidating starter actions.",
            responseMimeType: "application/json",
            responseSchema: taskSchema,
            temperature: 0.3,
          },
        });
        
        // If successful, break out of the retry loop
        if (response && response.text) break;

      } catch (apiError: any) {
        console.warn(`Attempt ${i + 1} failed. Status caught: ${apiError?.status}. Retrying...`);
        // If we hit our last attempt, throw the error forward
        if (i === maxRetries - 1) throw apiError;
        // Wait dynamically longer each time (exponential backoff)
        await delay(baseDelay * (i + 1));
      }
    }

    const responseText = response?.text;
    if (!responseText) {
      throw new Error("Empty response received from Gemini infrastructure.");
    }

    return NextResponse.json(JSON.parse(responseText));

  } catch (error: any) {
    console.error("Resilient AI Endpoint Error:", error);
    return NextResponse.json(
      { error: "The engine is heavily congested. Please click again to retry the cycle." }, 
      { status: 500 }
    );
  }
}