import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import multer from "multer";
import path from "path";
import fs from "fs";
import express from "express";
import config from "./config";
import session from "express-session";
import { z } from "zod";

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Multer configuration
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDir,
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    },
  }),
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = ["video/mp4", "image/jpeg", "image/png", "image/gif", "image/webp"];
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only MP4, JPEG, PNG, GIF, and WEBP files are allowed"));
    }
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Session setup
  app.use(
    session({
      secret: config.sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: { secure: false }, // Set to true if using HTTPS
    })
  );

  // Serve uploaded files
  app.use("/uploads", express.static(uploadsDir));

  // Middleware to check admin status
  const isAdmin = (req: Request, res: Response, next: NextFunction) => {
    if ((req.session as any).isAdmin) {
      next();
    } else {
      res.status(401).json({ message: "Unauthorized" });
    }
  };

  // Auth Routes
  app.post(api.auth.login.path, (req, res) => {
    const { password } = req.body;
    if (password === config.adminPassword) {
      (req.session as any).isAdmin = true;
      res.json({ success: true });
    } else {
      res.status(401).json({ message: "Invalid password" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    (req.session as any).isAdmin = false;
    res.json({});
  });

  app.get(api.auth.check.path, (req, res) => {
    res.json({ isAdmin: !!(req.session as any).isAdmin });
  });

  // Video Routes
  app.get(api.videos.list.path, async (req, res) => {
    const videos = await storage.getVideos();
    res.json(videos);
  });

  app.post(
    api.videos.create.path,
    isAdmin,
    upload.single("file"),
    async (req, res) => {
      try {
        if (!req.file) {
          return res.status(400).json({ message: "No file uploaded" });
        }
        const title = req.body.title;
        if (!title) {
          return res.status(400).json({ message: "Title is required" });
        }

        const video = await storage.createVideo({
          title,
          filename: req.file.filename,
        });
        res.status(201).json(video);
      } catch (err) {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  );

  app.delete(api.videos.delete.path, isAdmin, async (req, res) => {
    const id = req.params.id as string;
    await storage.deleteVideo(id);
    res.status(204).send();
  });

  // Confession Routes
  app.get(api.confessions.list.path, async (req, res) => {
    const confessions = await storage.getConfessions();
    res.json(confessions);
  });

  app.post(api.confessions.create.path, async (req, res) => {
    try {
      const input = api.confessions.create.input.parse(req.body);

      // Filter words check
      const filterWords = (config as any).filterWords || [];
      const containsFilterWord = filterWords.some((word: string) => 
        input.content.toLowerCase().includes(word.toLowerCase())
      );
      
      if (containsFilterWord) {
        return res.status(400).json({
          message: "Your confession contains forbidden words.",
          field: "content"
        });
      }

      const confession = await storage.createConfession(input);
      res.status(201).json(confession);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
    }
  });

  app.post("/api/confessions/:id/replies", async (req, res) => {
    try {
      const id = req.params.id as string;
      const { content } = req.body;
      if (!content || typeof content !== "string") {
        return res.status(400).json({ message: "Content is required" });
      }

      // Filter words check
      const filterWords = (config as any).filterWords || [];
      const containsFilterWord = filterWords.some((word: string) => 
        content.toLowerCase().includes(word.toLowerCase())
      );

      if (containsFilterWord) {
        return res.status(400).json({ message: "Your reply contains forbidden words." });
      }

      const confession = await storage.createReply(id, content);
      res.status(201).json(confession);
    } catch (err: any) {
      res.status(err.message === "Confession not found" ? 404 : 500).json({ message: err.message });
    }
  });

  app.delete(api.confessions.delete.path, isAdmin, async (req, res) => {
    const id = req.params.id as string;
    await storage.deleteConfession(id);
    res.status(204).send();
  });

  // Settings Routes
  app.get(api.settings.get.path, async (req, res) => {
    const settings = await storage.getSettings();
    res.json(settings);
  });

  app.post(api.settings.update.path, isAdmin, async (req, res) => {
    try {
      const input = api.settings.update.input.parse(req.body);
      const settings = await storage.updateSettings(input);
      res.json(settings);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
    }
  });

  return httpServer;
}
