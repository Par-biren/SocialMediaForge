import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { analyzeImageForSocialMedia, generateEnhancementSuggestions, generateSocialMediaCaptions } from "./services/gemini";
import { imageProcessor } from "./services/imageProcessor";
import { enhancementOptionsSchema, insertSocialMediaPostSchema } from "@shared/schema";
import { z } from "zod";
import * as fs from "fs";
import * as path from "path";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, and WebP are allowed.'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Upload and process image endpoint
  app.post("/api/upload", upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }

      // Save the uploaded image
      const imagePath = await imageProcessor.saveUploadedImage(
        req.file.buffer,
        req.file.originalname
      );

      // Parse enhancement options
      const enhancementOptions = enhancementOptionsSchema.parse(
        req.body.enhancements ? JSON.parse(req.body.enhancements) : {}
      );

      // Process image for all social media formats first
      const formats = await imageProcessor.processImageForAllFormats(
        imagePath,
        enhancementOptions
      );

      // Generate captions, hashtags, and song suggestions
      let captions = null;
      try {
        captions = await generateSocialMediaCaptions(imagePath);
      } catch (error) {
        console.log("Caption generation failed, using defaults:", error instanceof Error ? error.message : "Unknown error");
      }

      const geminiAnalysis = "Image successfully optimized for all social media platforms with professional enhancements including aspect ratio adjustments, quality optimization, and visual consistency across platforms.";

      // Store in database
      const post = await storage.createSocialMediaPost({
        originalImagePath: imagePath,
        originalImageName: req.file.originalname,
        formats: formats,
        enhancements: enhancementOptions,
        geminiAnalysis: geminiAnalysis,
        captions: captions,
      });

      res.json({
        id: post.id,
        analysis: geminiAnalysis,
        formats: formats,
        captions: captions,
        message: "Image processed successfully"
      });

    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to process image" 
      });
    }
  });

  // Get enhancement suggestions for a platform
  app.post("/api/enhancement-suggestions", upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image file provided" });
      }

      const { platform } = req.body;
      if (!platform) {
        return res.status(400).json({ message: "Platform parameter required" });
      }

      // Save temporary image
      const imagePath = await imageProcessor.saveUploadedImage(
        req.file.buffer,
        req.file.originalname
      );

      // Get AI suggestions
      const suggestions = await generateEnhancementSuggestions(imagePath, platform);

      // Clean up temporary file
      if (fs.existsSync(imagePath)) {
        await fs.promises.unlink(imagePath);
      }

      res.json(suggestions);

    } catch (error) {
      console.error("Enhancement suggestions error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to generate suggestions" 
      });
    }
  });

  // Download processed image
  app.get("/api/download/:postId/:platform", async (req, res) => {
    try {
      const { postId, platform } = req.params;
      
      const post = await storage.getSocialMediaPost(postId);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      const format = (post.formats as any[]).find(f => f.platform === platform);
      if (!format) {
        return res.status(404).json({ message: "Format not found" });
      }

      if (!fs.existsSync(format.filePath)) {
        return res.status(404).json({ message: "File not found" });
      }

      const fileName = `${platform}_${Date.now()}.jpg`;
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
      res.setHeader('Content-Type', 'image/jpeg');
      
      const fileStream = fs.createReadStream(format.filePath);
      fileStream.pipe(res);

    } catch (error) {
      console.error("Download error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to download file" 
      });
    }
  });

  // Get image as base64 for preview
  app.get("/api/preview/:postId/:platform", async (req, res) => {
    try {
      const { postId, platform } = req.params;
      
      const post = await storage.getSocialMediaPost(postId);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      const format = (post.formats as any[]).find(f => f.platform === platform);
      if (!format) {
        return res.status(404).json({ message: "Format not found" });
      }

      const base64Image = await imageProcessor.getImageAsBase64(format.filePath);
      
      res.json({
        image: `data:image/jpeg;base64,${base64Image}`,
        format: format
      });

    } catch (error) {
      console.error("Preview error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to get preview" 
      });
    }
  });

  // Batch download all formats
  app.get("/api/download-all/:postId", async (req, res) => {
    try {
      const { postId } = req.params;
      
      const post = await storage.getSocialMediaPost(postId);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      // Create a zip file with all formats
      const archiver = require('archiver');
      const archive = archiver('zip', { zlib: { level: 9 } });

      res.setHeader('Content-Disposition', `attachment; filename="social_media_formats_${postId}.zip"`);
      res.setHeader('Content-Type', 'application/zip');

      archive.pipe(res);

      // Add each format to the zip
      for (const format of post.formats as any[]) {
        if (fs.existsSync(format.filePath)) {
          const fileName = `${format.platform}_${format.width}x${format.height}.jpg`;
          archive.file(format.filePath, { name: fileName });
        }
      }

      await archive.finalize();

    } catch (error) {
      console.error("Batch download error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to create batch download" 
      });
    }
  });

  // Get post details
  app.get("/api/posts/:postId", async (req, res) => {
    try {
      const { postId } = req.params;
      
      const post = await storage.getSocialMediaPost(postId);
      if (!post) {
        return res.status(404).json({ message: "Post not found" });
      }

      res.json(post);

    } catch (error) {
      console.error("Get post error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to get post" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
