import { Video, Confession, InsertVideo, InsertConfession } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getVideos(): Promise<Video[]>;
  createVideo(video: InsertVideo & { filename: string }): Promise<Video>;
  deleteVideo(id: string): Promise<void>;

  getConfessions(): Promise<Confession[]>;
  createConfession(confession: InsertConfession): Promise<Confession>;
  deleteConfession(id: string): Promise<void>;

  getSettings(): Promise<{ confessionExpiryHours: number }>;
  updateSettings(settings: { confessionExpiryHours: number }): Promise<{ confessionExpiryHours: number }>;
}

export class MemStorage implements IStorage {
  private videos: Map<string, Video>;
  private confessions: Map<string, Confession>;
  private settings: { confessionExpiryHours: number };

  constructor() {
    this.videos = new Map();
    this.confessions = new Map();
    this.settings = { confessionExpiryHours: 24 }; // Default 24 hours
    console.log("Using In-Memory Storage for improved reliability");
  }

  async getSettings(): Promise<{ confessionExpiryHours: number }> {
    return this.settings;
  }

  async updateSettings(settings: { confessionExpiryHours: number }): Promise<{ confessionExpiryHours: number }> {
    this.settings = settings;
    return this.settings;
  }

  async getVideos(): Promise<Video[]> {
    return Array.from(this.videos.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createVideo(insertVideo: InsertVideo & { filename: string }): Promise<Video> {
    const id = randomUUID();
    const video: Video = {
      id,
      title: insertVideo.title,
      filename: insertVideo.filename,
      createdAt: new Date().toISOString(),
    };
    this.videos.set(id, video);
    return video;
  }

  async deleteVideo(id: string): Promise<void> {
    this.videos.delete(id);
  }

  async getConfessions(): Promise<Confession[]> {
    const now = new Date();
    // Filter out expired confessions
    const allConfessions = Array.from(this.confessions.values());
    const validConfessions = allConfessions.filter(c => {
      if (!c.expiresAt) return true;
      return new Date(c.expiresAt) > now;
    });

    // Cleanup expired confessions from map
    allConfessions.forEach(c => {
      if (c.expiresAt && new Date(c.expiresAt) <= now) {
        this.confessions.delete(c.id);
      }
    });

    return validConfessions.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createConfession(insertConfession: InsertConfession): Promise<Confession> {
    const id = randomUUID();
    const createdAt = new Date();
    const expiresAt = new Date(createdAt.getTime() + this.settings.confessionExpiryHours * 60 * 60 * 1000);
    
    const confession: Confession = {
      id,
      content: insertConfession.content,
      createdAt: createdAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
    };
    this.confessions.set(id, confession);
    return confession;
  }

  async deleteConfession(id: string): Promise<void> {
    this.confessions.delete(id);
  }
}

export const storage = new MemStorage();
