export interface SocialMediaFormat {
  platform: string;
  width: number;
  height: number;
  aspectRatio: string;
  filePath: string;
  fileSize: number;
}

export interface EnhancementOptions {
  gradientOverlay: boolean;
  dropShadow: boolean;
  borderFrame: boolean;
  textSpaceOverlay: boolean;
  fitMode: "auto" | "contain" | "cover";
}

export interface ProcessingResult {
  id: string;
  analysis: string;
  formats: SocialMediaFormat[];
  captions: {
    instagram?: { caption: string; hashtags: string; songSuggestion: string };
    facebook?: { caption: string; hashtags: string; songSuggestion: string };
    linkedin?: { caption: string; hashtags: string; songSuggestion: string };
    twitter?: { caption: string; hashtags: string; songSuggestion: string };
    whatsapp?: { caption: string; hashtags: string; songSuggestion: string };
  } | null;
  message: string;
}

export interface PlatformConfig {
  name: string;
  icon: string;
  color: string;
  dimensions: string;
  aspectRatio: [number, number];
}

export const PLATFORM_CONFIGS: Record<string, PlatformConfig> = {
  "instagram-post": {
    name: "Instagram Post",
    icon: "fab fa-instagram",
    color: "text-pink-500",
    dimensions: "1080×1080",
    aspectRatio: [1, 1],
  },
  "instagram-story": {
    name: "Instagram Story",
    icon: "fab fa-instagram",
    color: "text-purple-500",
    dimensions: "1080×1920",
    aspectRatio: [9, 16],
  },
  "facebook-post": {
    name: "Facebook Post",
    icon: "fab fa-facebook",
    color: "text-blue-600",
    dimensions: "1200×628",
    aspectRatio: [1200, 628],
  },
  "linkedin-post": {
    name: "LinkedIn Post",
    icon: "fab fa-linkedin",
    color: "text-blue-700",
    dimensions: "1200×627",
    aspectRatio: [1200, 627],
  },
  "twitter-post": {
    name: "Twitter/X Post",
    icon: "fab fa-twitter",
    color: "text-sky-500",
    dimensions: "1200×675",
    aspectRatio: [1200, 675],
  },
  "whatsapp-story": {
    name: "WhatsApp Story",
    icon: "fab fa-whatsapp",
    color: "text-green-500",
    dimensions: "1080×1920",
    aspectRatio: [9, 16],
  },
};
