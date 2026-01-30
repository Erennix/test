import { Video, Confession, InsertVideo, InsertConfession } from "@shared/schema";
import Redis from "ioredis";
import config from "./config";
import { randomUUID } from "crypto";

export interface IStorage {
  getVideos(): Promise<Video[]>;
  createVideo(video: InsertVideo & { filename: string }): Promise<Video>;
  deleteVideo(id: string): Promise<void>;

  getConfessions(): Promise<Confession[]>;
  createConfession(confession: InsertConfession): Promise<Confession>;
  deleteConfession(id: string): Promise<void>;
}

export class RedisStorage implements IStorage {
  private redis: Redis;

  constructor() {
    this.redis = new Redis(config.redisUrl);
    this.redis.on("error", (err) => {
      console.error("Redis error:", err);
    });
    this.redis.on("connect", () => {
      console.log("Connected to Redis at", config.redisUrl);
    });
  }

  // Videos are stored in a Hash: videos -> { id: JSON_STRING }

  async getVideos(): Promise<Video[]> {
    const videos = await this.redis.hvals("videos");
    return videos.map((v) => JSON.parse(v)).sort((a, b) => 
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
    await this.redis.hset("videos", id, JSON.stringify(video));
    return video;
  }

  async deleteVideo(id: string): Promise<void> {
    await this.redis.hdel("videos", id);
  }

  // Confessions are stored in a Hash: confessions -> { id: JSON_STRING }

  async getConfessions(): Promise<Confession[]> {
    const confessions = await this.redis.hvals("confessions");
    return confessions.map((c) => JSON.parse(c)).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createConfession(insertConfession: InsertConfession): Promise<Confession> {
    const id = randomUUID();
    const confession: Confession = {
      id,
      content: insertConfession.content,
      createdAt: new Date().toISOString(),
    };
    await this.redis.hset("confessions", id, JSON.stringify(confession));
    return confession;
  }

  async deleteConfession(id: string): Promise<void> {
    await this.redis.hdel("confessions", id);
  }
}

export const storage = new RedisStorage();
