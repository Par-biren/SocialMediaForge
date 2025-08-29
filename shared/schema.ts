import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const socialMediaPosts = pgTable("social_media_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  originalImagePath: text("original_image_path").notNull(),
  originalImageName: text("original_image_name").notNull(),
  formats: jsonb("formats").notNull(), // Store generated format info
  enhancements: jsonb("enhancements").notNull(), // Store applied enhancements
  geminiAnalysis: text("gemini_analysis"), // Store Gemini's image analysis
  captions: jsonb("captions").default(null), // Store platform-specific captions with hashtags and songs
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertSocialMediaPostSchema = createInsertSchema(socialMediaPosts).pick({
  originalImagePath: true,
  originalImageName: true,
  formats: true,
  enhancements: true,
  geminiAnalysis: true,
  captions: true,
});

export const enhancementOptionsSchema = z.object({
  gradientOverlay: z.boolean().default(false),
  dropShadow: z.boolean().default(false),
  borderFrame: z.boolean().default(false),
  textSpaceOverlay: z.boolean().default(false),
  fitMode: z.enum(["auto", "contain", "cover"]).default("auto"),
});

export const socialMediaFormatSchema = z.object({
  platform: z.enum(["instagram-post", "instagram-story", "facebook-post", "linkedin-post", "twitter-post", "whatsapp-story"]),
  width: z.number(),
  height: z.number(),
  aspectRatio: z.string(),
  filePath: z.string(),
  fileSize: z.number(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertSocialMediaPost = z.infer<typeof insertSocialMediaPostSchema>;
export type SocialMediaPost = typeof socialMediaPosts.$inferSelect;
export type EnhancementOptions = z.infer<typeof enhancementOptionsSchema>;
export type SocialMediaFormat = z.infer<typeof socialMediaFormatSchema>;
