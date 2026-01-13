import { GoogleGenAI, Type, Modality } from "@google/genai";
import { GroundingChunk } from "../types";

// Initialize Gemini client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Step 1: Identify the landmark in the image using Gemini 3 Pro Vision.
 */
export async function identifyLandmark(base64Image: string): Promise<{ name: string; description: string }> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image,
          },
        },
        {
          text: `Identify the main landmark in this photo. If it's a famous building, statue, or place, provide its name and a very brief 1-sentence visual description. 
          Return the result in JSON format.`
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "The name of the landmark." },
          description: { type: Type.STRING, description: "A brief visual description." },
          isLandmark: { type: Type.BOOLEAN, description: "Whether a specific landmark was identified." }
        },
        required: ["name", "description", "isLandmark"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from vision model");

  const data = JSON.parse(text);
  
  if (!data.isLandmark) {
    // Fallback if not a specific landmark
    return {
      name: "Unknown Location",
      description: data.description || "I couldn't identify a specific famous landmark here."
    };
  }

  return { name: data.name, description: data.description };
}

/**
 * Step 2: Fetch history and facts using Gemini 3 Flash with Search Grounding.
 */
export async function getLandmarkHistory(landmarkName: string): Promise<{ text: string; sources: GroundingChunk[] }> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Write a short, engaging tour guide script about "${landmarkName}". 
    Include 2-3 fascinating historical facts. Keep it under 100 words so it can be spoken easily.`,
    config: {
      tools: [{ googleSearch: {} }]
    }
  });

  const text = response.text || "I found some information but couldn't generate a summary.";
  const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

  return { text, sources };
}

/**
 * Step 3: Generate speech audio for the history text.
 */
export async function generateSpeech(text: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' }, // Kore is usually good for narration
        },
      },
    },
  });

  const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!audioData) {
    throw new Error("Failed to generate speech audio");
  }
  return audioData;
}
