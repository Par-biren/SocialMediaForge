import * as fs from "fs";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeImageForSocialMedia(imagePath: string): Promise<string> {
  try {
    const imageBytes = fs.readFileSync(imagePath);

    const contents = [
      {
        inlineData: {
          data: imageBytes.toString("base64"),
          mimeType: "image/jpeg",
        },
      },
      `Analyze this image for social media optimization. Provide detailed insights about:
      1. Main subject and composition
      2. Color palette and mood
      3. Best positioning for different aspect ratios
      4. Recommended enhancements (gradients, shadows, borders)
      5. Text overlay suggestions for social media formats
      6. Overall aesthetic and brand compatibility
      
      Focus on how to optimize this image for Instagram, Facebook, LinkedIn, Twitter, and WhatsApp formats while maintaining visual appeal and professional quality.`,
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash-preview",
      contents: contents,
    });

    return response.text || "";
  } catch (error) {
    console.error("Error analyzing image with Gemini:", error);
    throw new Error(`Failed to analyze image: ${error}`);
  }
}

export async function generateEnhancementSuggestions(imagePath: string, targetPlatform: string): Promise<{
  gradientOverlay: boolean;
  dropShadow: boolean;
  borderFrame: boolean;
  textSpaceOverlay: boolean;
  reasoning: string;
}> {
  try {
    const imageBytes = fs.readFileSync(imagePath);

    const systemPrompt = `You are a social media design expert. Analyze the image and recommend enhancement options for ${targetPlatform}.
    Consider the platform's aesthetic preferences and typical user engagement patterns.
    Respond with JSON in this format:
    {
      "gradientOverlay": boolean,
      "dropShadow": boolean, 
      "borderFrame": boolean,
      "textSpaceOverlay": boolean,
      "reasoning": "Detailed explanation of recommendations"
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            gradientOverlay: { type: "boolean" },
            dropShadow: { type: "boolean" },
            borderFrame: { type: "boolean" },
            textSpaceOverlay: { type: "boolean" },
            reasoning: { type: "string" },
          },
          required: ["gradientOverlay", "dropShadow", "borderFrame", "textSpaceOverlay", "reasoning"],
        },
      },
      contents: [
        {
          inlineData: {
            data: imageBytes.toString("base64"),
            mimeType: "image/jpeg",
          },
        },
        `Analyze this image for ${targetPlatform} and recommend enhancement options.`,
      ],
    });

    const rawJson = response.text;
    if (rawJson) {
      return JSON.parse(rawJson);
    } else {
      throw new Error("Empty response from model");
    }
  } catch (error) {
    console.error("Error generating enhancement suggestions:", error);
    // Return conservative defaults on error
    return {
      gradientOverlay: false,
      dropShadow: true,
      borderFrame: false,
      textSpaceOverlay: true,
      reasoning: "Using default enhancement suggestions due to analysis error.",
    };
  }
}
