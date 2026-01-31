import { z } from "zod";

// We'll use Zod for validation, even though we aren't using Drizzle tables directly
// because we are using Redis.

export const videoSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Title is required"),
  filename: z.string(),
  createdAt: z.string().or(z.date()).transform(val => new Date(val).toISOString()),
});

export const confessionSchema = z.object({
  id: z.string(),
  content: z.string().min(1, "Content is required").max(500, "Confession is too long"),
  createdAt: z.string().or(z.date()).transform(val => new Date(val).toISOString()),
  expiresAt: z.string().optional(),
});

export const insertVideoSchema = videoSchema.pick({ title: true });
export const insertConfessionSchema = confessionSchema.pick({ content: true });

export type Video = z.infer<typeof videoSchema>;
export type Confession = z.infer<typeof confessionSchema>;
export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type InsertConfession = z.infer<typeof insertConfessionSchema>;
