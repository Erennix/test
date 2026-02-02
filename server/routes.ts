import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import multer from "multer";
import express from "express";
import config from "./config";
import session from "express-session";
import { z } from "zod";
import { sanitizeUserText } from "./security/sanitize";
import helmet from "helmet";
import cloudinary from "cloudinary";
import fs from "fs";

// Cloudinary configuration
const { v2 } = cloudinary;

v2.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
});

import {
  confessionLimiter,
  replyLimiter,
  authLimiter,
} from "./security/rateLimit";


// Multer configuration
// Multer configuration (Cloudinary)
const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = [
      "video/mp4",
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
    ];

    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type"));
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

  app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'", "blob:", "data:"],

        scriptSrc: [
          "'self'",
          "'unsafe-inline'", // React/Vite bootstrap
          "'unsafe-eval'",   // Vite HMR
          "blob:",
        ],

        styleSrc: [
          "'self'",
          "'unsafe-inline'", // Tailwind / inline styles
          "blob:",
        ],

        imgSrc: ["'self'", "data:", "blob:"],
        mediaSrc: ["'self'", "blob:"],

        connectSrc: [
          "'self'",
          "ws:",             // Vite HMR
          "http:",
          "https:",
        ],

        fontSrc: ["'self'", "data:"],

        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        frameAncestors: ["'none'"],
      },
    },
  })
);


  // Middleware to check admin status
  const isAdmin = (req: Request, res: Response, next: NextFunction) => {
    req.session.regenerate(() => {
  (req.session as any).isAdmin = true;
  res.json({ success: true });
});
  };

  // Auth Routes
  app.post(
  api.auth.login.path,
  authLimiter,
  (req, res) => {
    const { password } = req.body;

    if (password === config.adminPassword) {
      (req.session as any).isAdmin = true;
      res.json({ success: true });
    } else {
      res.status(401).json({ message: "Invalid password" });
    }
  }
);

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

      const uploadResult = await v2.uploader.upload(req.file.path, {
        resource_type: "video",
        folder: "videos",
      });

      fs.unlinkSync(req.file.path);

      const video = await storage.createVideo({
        title,
        url: uploadResult.secure_url,
        publicId: uploadResult.public_id,
      });

      res.status(201).json(video);
    } catch (err) {
      console.error(err);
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

  app.post(
  api.confessions.create.path,
  confessionLimiter,
  async (req, res) => {
try {
  const input = api.confessions.create.input.parse(req.body);

  // 1️⃣ Sanitize FIRST
  const cleanContent = sanitizeUserText(input.content);

  if (!cleanContent) {
    return res.status(400).json({
      message: "Dont try to it BITCH.",
      field: "content",
    });
  }

  if (cleanContent.length > 150) {
    return res.status(400).json({
      message: "Confession too long.",
      field: "content",
    });
  }

  // 2️⃣ Filter words AFTER sanitization
  const filterWords = (config as any).filterWords || [];
  const containsFilterWord = filterWords.some((word: string) =>
    cleanContent.toLowerCase().includes(word.toLowerCase())
  );

  if (containsFilterWord) {
    return res.status(400).json({
      message: "Your confession contains forbidden words.",
      field: "content",
    });
  }

  // 3️⃣ Store clean content only
  const confession = await storage.createConfession({
    ...input,
    content: cleanContent,
  });

  res.status(201).json(confession);
} catch (err) {
  if (err instanceof z.ZodError) {
    const firstError = err.errors[0];
    res.status(400).json({
      message: firstError.message,
      field: firstError.path.join("."),
    });
  } else {
    res.status(500).json({ message: "Internal server error" });
  }
}
  });

  app.post(
  "/api/confessions/:id/replies",
  replyLimiter,
  async (req, res) => {
  try {
    const id = req.params.id as string;
    const { content } = req.body;

    if (!content || typeof content !== "string") {
      return res.status(400).json({ message: "Content is required" });
    }

    // 1️⃣ Sanitize FIRST
    const cleanContent = sanitizeUserText(content);

    if (!cleanContent) {
      return res.status(400).json({
        message: "Reply is empty after sanitization.",
      });
    }

    if (cleanContent.length > 300) {
      return res.status(400).json({
        message: "Reply too long.",
      });
    }

    // 2️⃣ Filter words AFTER sanitization
    const filterWords = (config as any).filterWords || [];
    const containsFilterWord = filterWords.some((word: string) =>
      cleanContent.toLowerCase().includes(word.toLowerCase())
    );

    if (containsFilterWord) {
      return res.status(400).json({
        message: "Your reply contains forbidden words.",
      });
    }

    // 3️⃣ Store only clean content
    const confession = await storage.createReply(id, cleanContent);

    res.status(201).json(confession);
  } catch (err: any) {
    res
      .status(err.message === "Confession not found" ? 404 : 500)
      .json({ message: err.message });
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
