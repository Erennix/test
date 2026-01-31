import { Video, Confession, InsertVideo, InsertConfession } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getVideos(): Promise<Video[]>;
  createVideo(video: InsertVideo & { filename: string }): Promise<Video>;
  deleteVideo(id: string): Promise<void>;

  getConfessions(): Promise<Confession[]>;
  createConfession(confession: InsertConfession): Promise<Confession>;
  deleteConfession(id: string): Promise<void>;
  createReply(confessionId: string, content: string): Promise<Confession>;

  getSettings(): Promise<{ confessionExpiryHours: number; replyExpiryHours: number }>;
  updateSettings(settings: { confessionExpiryHours: number; replyExpiryHours: number }): Promise<{ confessionExpiryHours: number; replyExpiryHours: number }>;
}

export class MemStorage implements IStorage {
  private videos: Map<string, Video>;
  private confessions: Map<string, Confession>;
  private settings: { confessionExpiryHours: number; replyExpiryHours: number };

  constructor() {
    this.videos = new Map();
    this.confessions = new Map();
    this.settings = { confessionExpiryHours: 24, replyExpiryHours: 12 }; // Defaults
    console.log("Using In-Memory Storage for improved reliability");
  }

  async getSettings(): Promise<{ confessionExpiryHours: number; replyExpiryHours: number }> {
    return this.settings;
  }

  async updateSettings(settings: { confessionExpiryHours: number; replyExpiryHours: number }): Promise<{ confessionExpiryHours: number; replyExpiryHours: number }> {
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
    const allConfessions = Array.from(this.confessions.values());
    
    // Filter and cleanup
    const validConfessions = allConfessions.filter(c => {
      const isExpired = c.expiresAt && new Date(c.expiresAt) <= now;
      if (isExpired) {
        this.confessions.delete(c.id);
        return false;
      }
      
      // Also filter expired replies within valid confessions
      c.replies = c.replies.filter(r => {
        return !r.expiresAt || new Date(r.expiresAt) > now;
      });
      
      return true;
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
      replies: [],
    };
    this.confessions.set(id, confession);
    return confession;
  }

  async createReply(confessionId: string, content: string): Promise<Confession> {
    const confession = this.confessions.get(confessionId);
    if (!confession) throw new Error("Confession not found");

    const createdAt = new Date();
    const expiresAt = new Date(createdAt.getTime() + this.settings.replyExpiryHours * 60 * 60 * 1000);

    const reply = {
      id: randomUUID(),
      confessionId,
      content,
      createdAt: createdAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
    };

    confession.replies.push(reply);
    return confession;
  }

  async deleteConfession(id: string): Promise<void> {
    this.confessions.delete(id);
  }
}

export const storage = new MemStorage();
