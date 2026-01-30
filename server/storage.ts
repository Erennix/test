import { Video, Confession, InsertVideo, InsertConfession } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getVideos(): Promise<Video[]>;
  createVideo(video: InsertVideo & { filename: string }): Promise<Video>;
  deleteVideo(id: string): Promise<void>;

  getConfessions(): Promise<Confession[]>;
  createConfession(confession: InsertConfession): Promise<Confession>;
  deleteConfession(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private videos: Map<string, Video>;
  private confessions: Map<string, Confession>;

  constructor() {
    this.videos = new Map();
    this.confessions = new Map();
    console.log("Using In-Memory Storage for improved reliability");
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
    return Array.from(this.confessions.values()).sort((a, b) => 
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
    this.confessions.set(id, confession);
    return confession;
  }

  async deleteConfession(id: string): Promise<void> {
    this.confessions.delete(id);
  }
}

export const storage = new MemStorage();
