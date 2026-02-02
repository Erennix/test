import { Video, Confession, InsertVideo, InsertConfession, Settings, Reply } from "@shared/schema";
import { randomUUID } from "crypto";
import redisClient from "./redis";

export interface IStorage {
  getVideos(): Promise<Video[]>;
  createVideo(
  video: InsertVideo & { url: string; publicId: string }
): Promise<Video>;
  deleteVideo(id: string): Promise<void>;

  getConfessions(): Promise<Confession[]>;
  createConfession(confession: InsertConfession): Promise<Confession>;
  deleteConfession(id: string): Promise<void>;
  createReply(confessionId: string, content: string): Promise<Confession>;

  getSettings(): Promise<Settings>;
  updateSettings(settings: Settings): Promise<Settings>;
}

export class RedisStorage implements IStorage {
  private settings: Settings;
  private SETTINGS_KEY = "settings";
  private VIDEOS_KEY = "videos";
  private CONFESSIONS_KEY = "confessions";

  constructor() {
    this.settings = { 
      confessionExpiryHours: 24, 
      replyExpiryHours: 12,
      aboutTitle: "About Heartbroken",
      aboutContent: "This is a place for the fragmented. A sanctuary for the echoes of what was, and the whispers of what could have been. Anonymous. Ephemeral. Necessary."
    };
    this.initSettings();
    console.log("Using Redis Storage for production-grade reliability");
  }

  private async initSettings() {
    try {
      const stored = await redisClient.get(this.SETTINGS_KEY);
      if (stored) {
        this.settings = JSON.parse(stored);
      } else {
        await redisClient.set(this.SETTINGS_KEY, JSON.stringify(this.settings));
      }
    } catch (err) {
      console.error("Error initializing Redis settings:", err);
    }
  }

  async getSettings(): Promise<Settings> {
    const stored = await redisClient.get(this.SETTINGS_KEY);
    return stored ? JSON.parse(stored) : this.settings;
  }

  async updateSettings(settings: Settings): Promise<Settings> {
    await redisClient.set(this.SETTINGS_KEY, JSON.stringify(settings));
    this.settings = settings;
    return this.settings;
  }

  async getVideos(): Promise<Video[]> {
    const videos = await redisClient.hGetAll(this.VIDEOS_KEY);
    return Object.values(videos)
      .map((v: string) => JSON.parse(v))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createVideo(
  insertVideo: InsertVideo & { url: string; publicId: string }
): Promise<Video> {
  const id = randomUUID();

  const video: Video = {
    id,
    title: insertVideo.title,
    url: insertVideo.url,
    publicId: insertVideo.publicId,
    createdAt: new Date().toISOString(),
  };

  await redisClient.hSet(this.VIDEOS_KEY, id, JSON.stringify(video));
  return video;
}


  async deleteVideo(id: string): Promise<void> {
    await redisClient.hDel(this.VIDEOS_KEY, id);
  }

  async getConfessions(): Promise<Confession[]> {
    const now = new Date();
    const confessionsRaw = await redisClient.hGetAll(this.CONFESSIONS_KEY);
    const confessions = Object.values(confessionsRaw).map((c: string) => JSON.parse(c) as Confession);
    
    const validConfessions: Confession[] = [];
    for (const c of confessions) {
      const isExpired = c.expiresAt && new Date(c.expiresAt) <= now;
      if (isExpired) {
        await redisClient.hDel(this.CONFESSIONS_KEY, c.id);
        continue;
      }
      
      c.replies = c.replies.filter((r: Reply) => !r.expiresAt || new Date(r.expiresAt) > now);
      validConfessions.push(c);
    }

    return validConfessions.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createConfession(insertConfession: InsertConfession): Promise<Confession> {
    const id = randomUUID();
    const createdAt = new Date();
    const settings = await this.getSettings();
    const expiresAt = new Date(createdAt.getTime() + settings.confessionExpiryHours * 60 * 60 * 1000);
    
    const confession: Confession = {
      id,
      content: insertConfession.content,
      createdAt: createdAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
      replies: [],
    };
    await redisClient.hSet(this.CONFESSIONS_KEY, id, JSON.stringify(confession));
    return confession;
  }

  async createReply(confessionId: string, content: string): Promise<Confession> {
    const raw = await redisClient.hGet(this.CONFESSIONS_KEY, confessionId);
    if (!raw) throw new Error("Confession not found");
    const confession = JSON.parse(raw) as Confession;

    const createdAt = new Date();
    const settings = await this.getSettings();
    const expiresAt = new Date(createdAt.getTime() + settings.replyExpiryHours * 60 * 60 * 1000);

    const reply = {
      id: randomUUID(),
      confessionId,
      content,
      createdAt: createdAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
    };

    confession.replies.push(reply);
    await redisClient.hSet(this.CONFESSIONS_KEY, confessionId, JSON.stringify(confession));
    return confession;
  }

  async deleteConfession(id: string): Promise<void> {
    await redisClient.hDel(this.CONFESSIONS_KEY, id);
  }
}

export const storage = new RedisStorage();
