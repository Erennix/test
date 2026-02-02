import { z } from "zod";

// We'll use Zod for validation, even though we aren't using Drizzle tables directly
// because we are using Redis.

export const videoSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Title is required"),
  // Cloudinary fields
  url: z.string().url(),
  publicId: z.string(),
  createdAt: z
    .union([z.string(), z.date()])
    .transform(val => new Date(val).toISOString()),
});


export const replySchema = z.object({
  id: z.string(),
  confessionId: z.string(),
  content: z.string().min(1, "The void needs your response").max(300, "Too many words for a reply"),
  createdAt: z.string().or(z.date()).transform(val => new Date(val).toISOString()),
  expiresAt: z.string().optional(),
});

export const confessionSchema = z.object({
  id: z.string(),
  content: z.string().min(1, "Content is required").max(500, "Confession is too long"),
  createdAt: z.string().or(z.date()).transform(val => new Date(val).toISOString()),
  expiresAt: z.string().optional(),
  replies: z.array(replySchema).default([]),
});

export const insertVideoSchema = videoSchema.pick({ title: true });
export const insertConfessionSchema = confessionSchema.pick({ content: true });
export const insertReplySchema = replySchema.pick({ content: true, confessionId: true });

export const settingsSchema = z.object({
  confessionExpiryHours: z.number(),
  replyExpiryHours: z.number(),
  aboutTitle: z.string().default("About Heartbroken"),
  aboutContent: z.string().default("This is a place for the fragmented. A sanctuary for the echoes of what was, and the whispers of what could have been. Anonymous. Ephemeral. Necessary."),
});

export type Settings = z.infer<typeof settingsSchema>;
export type Video = z.infer<typeof videoSchema>;
export type Confession = z.infer<typeof confessionSchema>;
export type Reply = z.infer<typeof replySchema>;
export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type InsertConfession = z.infer<typeof insertConfessionSchema>;
export type InsertReply = z.infer<typeof insertReplySchema>;
