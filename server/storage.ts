import { type User, type InsertUser, type SocialMediaPost, type InsertSocialMediaPost } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createSocialMediaPost(post: InsertSocialMediaPost): Promise<SocialMediaPost>;
  getSocialMediaPost(id: string): Promise<SocialMediaPost | undefined>;
  getAllSocialMediaPosts(): Promise<SocialMediaPost[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private socialMediaPosts: Map<string, SocialMediaPost>;

  constructor() {
    this.users = new Map();
    this.socialMediaPosts = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createSocialMediaPost(insertPost: InsertSocialMediaPost): Promise<SocialMediaPost> {
    const id = randomUUID();
    const post: SocialMediaPost = {
      ...insertPost,
      id,
      createdAt: new Date(),
      geminiAnalysis: insertPost.geminiAnalysis || null,
      captions: insertPost.captions || null,
    };
    this.socialMediaPosts.set(id, post);
    return post;
  }

  async getSocialMediaPost(id: string): Promise<SocialMediaPost | undefined> {
    return this.socialMediaPosts.get(id);
  }

  async getAllSocialMediaPosts(): Promise<SocialMediaPost[]> {
    return Array.from(this.socialMediaPosts.values());
  }
}

export const storage = new MemStorage();
