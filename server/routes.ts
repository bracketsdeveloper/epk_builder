// server/routes.ts (complete updated file)

import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import session from "express-session";
import connectPg from "connect-pg-simple";
import multer from "multer";
import path from "path";
import fs from "fs";
import { z } from "zod";

import { pool } from "./db"; // IMPORTANT: reuse the existing pg Pool
import { storage } from "./storage";
import {
  insertEPKSchema,
  insertMediaFileSchema,
  insertEPKViewSchema,
  ARTIST_TYPES,
} from "@shared/schema";
import {
  requireAuth,
  getCurrentUser,
  sendOTP,
  verifyOTP,
  logout,
  updateProfile,
} from "./auth";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit for larger media files
  fileFilter: (_req: any, file: any, cb: any) => {
    const allowedTypes = [
      // Images
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "image/svg+xml",
      // Videos
      "video/mp4",
      "video/mpeg",
      "video/quicktime",
      "video/x-msvideo",
      "video/webm",
      // Audio
      "audio/mp3",
      "audio/mpeg",
      "audio/wav",
      "audio/ogg",
      "audio/m4a",
      "audio/webm",
      // Documents
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain"
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Please upload images, videos, audio files, or documents."));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // ---------------------------
  // Sessions (fixed)
  // ---------------------------
  const pgStore = connectPg(session);

  // Use the SAME Pool you already configured in server/db.ts
  const sessionStore = new pgStore({
    pool, // <<— reuse existing pg Pool; avoids malformed/undefined conString bugs
    tableName: "sessions",
    createTableIfMissing: true, // let the store create the table if needed
    ttl: 7 * 24 * 60 * 60, // 7 days
  });

  // Optional: surface store errors clearly (won’t send headers twice)
  sessionStore.on("error", (err: unknown) => {
    console.error("[session-store] error:", err);
  });

  app.use(
    session({
      store: sessionStore,
      secret: process.env.SESSION_SECRET || "change-this-secret-now",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: app.get("env") === "production",
        httpOnly: true,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      },
    })
  );

  // ---------------------------
  // Auth routes
  // ---------------------------
  app.get("/api/auth/user", getCurrentUser);
  app.post("/api/auth/send-otp", sendOTP);
  app.post("/api/auth/verify-otp", verifyOTP);
  app.post("/api/auth/logout", logout);
  app.put("/api/auth/profile", requireAuth as any, updateProfile);
  app.post("/api/auth/complete-onboarding", requireAuth as any, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { artistType, performanceType, stageName, epkManagementType } = req.body;

      if (!artistType || !performanceType || !stageName || !epkManagementType) {
        return res.status(400).json({ message: "All onboarding fields are required" });
      }

      const user = await storage.updateUser(userId, {
        artistType,
        performanceType,
        stageName,
        epkManagementType,
        hasCompletedOnboarding: true,
      });
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({ message: "Onboarding completed successfully", user });
    } catch (error) {
      console.error("Complete onboarding error:", error);
      res.status(500).json({ message: "Failed to complete onboarding" });
    }
  });

  // ---------------------------
  // Config routes
  // ---------------------------
  app.get("/api/artist-types", (_req, res) => {
    res.json(ARTIST_TYPES);
  });

  app.get("/api/artist-forms", (_req, res) => {
    try {
      const artistFormsPath = path.join(process.cwd(), "shared", "artist.json");
      const artistForms = JSON.parse(fs.readFileSync(artistFormsPath, "utf8"));
      res.json(artistForms);
    } catch (error) {
      console.error("Error reading artist forms:", error);
      res.status(500).json({ message: "Failed to load artist forms" });
    }
  });

  // ---------------------------
  // EPK routes (protected + public)
  // ---------------------------
  app.get("/api/epks", requireAuth as any, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const epks = await storage.getUserEPKs(userId);
      res.json(epks);
    } catch (error) {
      console.error("GET /api/epks error:", error);
      res.status(500).json({ message: "Failed to fetch EPKs" });
    }
  });

  app.get("/api/epks/:id", async (req, res) => {
    try {
      const epk = await storage.getEPK(req.params.id);
      if (!epk) {
        return res.status(404).json({ message: "EPK not found" });
      }
      res.json(epk);
    } catch (error) {
      console.error("GET /api/epks/:id error:", error);
      res.status(500).json({ message: "Failed to fetch EPK" });
    }
  });

  app.get("/api/epks/slug/:slug", async (req, res) => {
    try {
      const epk = await storage.getEPKBySlug(req.params.slug);
      if (!epk) {
        return res.status(404).json({ message: "EPK not found" });
      }

      // Record view if EPK is published
      if (epk.isPublished && epk.analyticsEnabled) {
        const clientIP = req.ip || req.socket.remoteAddress || "";
        const userAgent = req.get("User-Agent") || "";
        const referrer = req.get("Referer") || "";

        await storage.recordEPKView({
          epkId: epk.id,
          viewerIP: clientIP,
          userAgent,
          referrer,
        });
      }

      res.json(epk);
    } catch (error) {
      console.error("GET /api/epks/slug/:slug error:", error);
      res.status(500).json({ message: "Failed to fetch EPK" });
    }
  });

  app.post("/api/epks", requireAuth as any, async (req: any, res) => {
    try {
      const validatedData = insertEPKSchema.parse({
        ...req.body,
        userId: req.user.id,
      });
      const epk = await storage.createEPK(validatedData);
      res.status(201).json(epk);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Validation error", errors: error.errors });
      }
      console.error("POST /api/epks error:", error);
      res.status(500).json({ message: "Failed to create EPK" });
    }
  });

  app.put("/api/epks/:id", requireAuth as any, async (req: any, res) => {
    try {
      const existingEPK = await storage.getEPK(req.params.id);
      if (!existingEPK || existingEPK.userId !== req.user.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const validatedData = insertEPKSchema.partial().parse(req.body);
      const epk = await storage.updateEPK(req.params.id, validatedData);
      if (!epk) {
        return res.status(404).json({ message: "EPK not found" });
      }
      res.json(epk);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res
          .status(400)
          .json({ message: "Validation error", errors: error.errors });
      }
      console.error("PUT /api/epks/:id error:", error);
      res.status(500).json({ message: "Failed to update EPK" });
    }
  });

  app.post("/api/epks/:id/publish", requireAuth as any, async (req: any, res) => {
    try {
      const existingEPK = await storage.getEPK(req.params.id);
      if (!existingEPK || existingEPK.userId !== req.user.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const { isPublic, password } = req.body;
      
      // Update EPK with publish settings
      const updateData: any = {
        isPublished: true,
        publishedAt: new Date()
      };

      // Add password if it's a private EPK (but note: schema may need to be updated)
      if (!isPublic && password) {
        // For now, we'll just set isPublished, password handling can be added to schema later
        console.log("Password protection requested but not yet implemented in schema");
      }

      const epk = await storage.updateEPK(req.params.id, updateData);
      if (!epk) {
        return res.status(404).json({ message: "EPK not found" });
      }

      res.json({ 
        message: "EPK published successfully",
        epk,
        publicUrl: `${req.protocol}://${req.get('host')}/epk/${epk.slug}`
      });
    } catch (error) {
      console.error("POST /api/epks/:id/publish error:", error);
      res.status(500).json({ message: "Failed to publish EPK" });
    }
  });

  app.delete("/api/epks/:id", requireAuth as any, async (req: any, res) => {
    try {
      const existingEPK = await storage.getEPK(req.params.id);
      if (!existingEPK || existingEPK.userId !== req.user.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const deleted = await storage.deleteEPK(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "EPK not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("DELETE /api/epks/:id error:", error);
      res.status(500).json({ message: "Failed to delete EPK" });
    }
  });

  // ---------------------------
  // Media upload routes
  // ---------------------------
  app.post("/api/media/upload", requireAuth as any, upload.single("file"), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const { epkId } = req.body;
      const userId = req.user.id;

      const mediaFile = await storage.createMediaFile({
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size.toString(),
        url: `/uploads/${req.file.filename}`,
        epkId: epkId || null,
        userId: userId, // Associate upload with the authenticated user
      });

      res.status(201).json({
        id: mediaFile.id,
        url: mediaFile.url,
        originalName: mediaFile.originalName,
        mimeType: mediaFile.mimeType,
        size: mediaFile.size,
        message: "File uploaded successfully"
      });
    } catch (error) {
      console.error("POST /api/media/upload error:", error);
      res.status(500).json({ message: "Failed to upload file" });
    }
  });

  app.use(
    "/uploads",
    (req, res, next) => {
      res.setHeader("Cache-Control", "public, max-age=31536000");
      next();
    },
    express.static(uploadDir)
  );

  app.get("/api/media/epk/:epkId", async (req, res) => {
    try {
      const mediaFiles = await storage.getEPKMediaFiles(req.params.epkId);
      res.json(mediaFiles);
    } catch (error) {
      console.error("GET /api/media/epk/:epkId error:", error);
      res.status(500).json({ message: "Failed to fetch media files" });
    }
  });

  app.delete("/api/media/:id", async (req, res) => {
    try {
      const mediaFile = await storage.getMediaFile(req.params.id);
      if (!mediaFile) {
        return res.status(404).json({ message: "Media file not found" });
      }

      const filePath = path.join(uploadDir, mediaFile.filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      await storage.deleteMediaFile(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("DELETE /api/media/:id error:", error);
      res.status(500).json({ message: "Failed to delete media file" });
    }
  });

  // ---------------------------
  // Analytics routes (protected)
  // ---------------------------
  app.get("/api/epks/:id/analytics", requireAuth as any, async (req: any, res) => {
    try {
      const existingEPK = await storage.getEPK(req.params.id);
      if (!existingEPK || existingEPK.userId !== req.user.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const analytics = await storage.getEPKAnalytics(req.params.id);
      res.json(analytics);
    } catch (error) {
      console.error("GET /api/epks/:id/analytics error:", error);
      res.status(500).json({ message: "Failed to fetch analytics" });
    }
  });

  // Slug availability
  app.post("/api/epks/check-slug", async (req, res) => {
    try {
      const { slug } = req.body;
      const existingEPK = await storage.getEPKBySlug(slug);
      res.json({ available: !existingEPK });
    } catch (error) {
      console.error("POST /api/epks/check-slug error:", error);
      res.status(500).json({ message: "Failed to check slug availability" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
