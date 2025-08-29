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
      model: "gemini-2.5-flash",
      contents: contents,
    });

    return response.text || "";
  } catch (error) {
    console.error("Error analyzing image with Gemini:", error);
    throw new Error(`Failed to analyze image: ${error}`);
  }
}

export async function generateSocialMediaCaptions(imagePath: string): Promise<{
  instagram: { caption: string; hashtags: string; songSuggestion: string };
  facebook: { caption: string; hashtags: string; songSuggestion: string };
  linkedin: { caption: string; hashtags: string; songSuggestion: string };
  twitter: { caption: string; hashtags: string; songSuggestion: string };
  whatsapp: { caption: string; hashtags: string; songSuggestion: string };
}> {
  try {
    const imageBytes = fs.readFileSync(imagePath);

    const systemPrompt = `You are a professional social media content creator. Analyze this image and create platform-specific captions with emojis, hashtags, and song suggestions.

For each platform, provide:
- A compelling caption with relevant emojis (2-3 sentences)
- Popular hashtags (5-8 hashtags per platform)
- A trending song suggestion that matches the mood/content

Platform Guidelines:
- Instagram: Creative, visual, lifestyle-focused
- Facebook: Engaging, community-building, longer format
- LinkedIn: Professional, inspiring, business-focused
- Twitter: Concise, trending, conversation-starting
- WhatsApp: Casual, personal, shareable

Respond with JSON in this exact format:
{
  "instagram": {
    "caption": "Caption with emojis",
    "hashtags": "#hashtag1 #hashtag2 #hashtag3",
    "songSuggestion": "Artist - Song Name"
  },
  "facebook": {
    "caption": "Caption with emojis",
    "hashtags": "#hashtag1 #hashtag2 #hashtag3",
    "songSuggestion": "Artist - Song Name"
  },
  "linkedin": {
    "caption": "Caption with emojis",
    "hashtags": "#hashtag1 #hashtag2 #hashtag3",
    "songSuggestion": "Artist - Song Name"
  },
  "twitter": {
    "caption": "Caption with emojis",
    "hashtags": "#hashtag1 #hashtag2 #hashtag3",
    "songSuggestion": "Artist - Song Name"
  },
  "whatsapp": {
    "caption": "Caption with emojis",
    "hashtags": "#hashtag1 #hashtag2 #hashtag3",
    "songSuggestion": "Artist - Song Name"
  }
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            instagram: {
              type: "object",
              properties: {
                caption: { type: "string" },
                hashtags: { type: "string" },
                songSuggestion: { type: "string" }
              }
            },
            facebook: {
              type: "object",
              properties: {
                caption: { type: "string" },
                hashtags: { type: "string" },
                songSuggestion: { type: "string" }
              }
            },
            linkedin: {
              type: "object",
              properties: {
                caption: { type: "string" },
                hashtags: { type: "string" },
                songSuggestion: { type: "string" }
              }
            },
            twitter: {
              type: "object",
              properties: {
                caption: { type: "string" },
                hashtags: { type: "string" },
                songSuggestion: { type: "string" }
              }
            },
            whatsapp: {
              type: "object",
              properties: {
                caption: { type: "string" },
                hashtags: { type: "string" },
                songSuggestion: { type: "string" }
              }
            }
          }
        }
      },
      contents: [
        {
          inlineData: {
            data: imageBytes.toString("base64"),
            mimeType: "image/jpeg",
          },
        },
        "Analyze this image and create engaging social media captions with emojis, hashtags, and song suggestions for each platform.",
      ],
    });

    const rawJson = response.text;
    if (rawJson) {
      return JSON.parse(rawJson);
    } else {
      throw new Error("Empty response from model");
    }
  } catch (error) {
    console.error("Error generating captions:", error);
    // Return default captions on error
    return {
      instagram: {
        caption: "✨ Creating something beautiful today! 📸 #mood",
        hashtags: "#photography #creative #inspiration #mood #aesthetic",
        songSuggestion: "Billie Eilish - lovely"
      },
      facebook: {
        caption: "🌟 Sharing a moment that caught my eye today! What do you think? 💭",
        hashtags: "#photography #creative #inspiration #community #sharing",
        songSuggestion: "Ed Sheeran - Perfect"
      },
      linkedin: {
        caption: "💼 Sometimes the best ideas come from unexpected moments. Innovation starts with observation. 🎯",
        hashtags: "#innovation #creativity #business #inspiration #leadership",
        songSuggestion: "Imagine Dragons - Believer"
      },
      twitter: {
        caption: "📸 When you capture the perfect moment ✨ #mood",
        hashtags: "#photography #creative #mood #aesthetic #viral",
        songSuggestion: "Dua Lipa - Levitating"
      },
      whatsapp: {
        caption: "🔥 Look what I found today! Thought you'd love this ❤️",
        hashtags: "#mood #vibes #share #love #moments",
        songSuggestion: "The Weeknd - Blinding Lights"
      }
    };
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
