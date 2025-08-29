import sharp from "sharp";
import * as fs from "fs";
import * as path from "path";
import { EnhancementOptions, SocialMediaFormat } from "@shared/schema";

export const SOCIAL_MEDIA_FORMATS = {
  "instagram-post": { width: 1080, height: 1080, aspectRatio: "1:1" },
  "instagram-story": { width: 1080, height: 1920, aspectRatio: "9:16" },
  "facebook-post": { width: 1200, height: 628, aspectRatio: "1200:628" },
  "linkedin-post": { width: 1200, height: 627, aspectRatio: "1200:627" },
  "twitter-post": { width: 1200, height: 675, aspectRatio: "1200:675" },
  "whatsapp-story": { width: 1080, height: 1920, aspectRatio: "9:16" },
} as const;

export type PlatformKey = keyof typeof SOCIAL_MEDIA_FORMATS;

export class ImageProcessor {
  private uploadsDir: string;

  constructor() {
    this.uploadsDir = path.join(process.cwd(), "uploads");
    this.ensureUploadsDir();
  }

  private ensureUploadsDir() {
    if (!fs.existsSync(this.uploadsDir)) {
      fs.mkdirSync(this.uploadsDir, { recursive: true });
    }
  }

  async saveUploadedImage(buffer: Buffer, originalName: string): Promise<string> {
    const timestamp = Date.now();
    const extension = path.extname(originalName);
    const fileName = `${timestamp}_${Math.random().toString(36).substring(7)}${extension}`;
    const filePath = path.join(this.uploadsDir, fileName);
    
    await fs.promises.writeFile(filePath, buffer);
    return filePath;
  }

  async processImageForAllFormats(
    imagePath: string,
    enhancements: EnhancementOptions
  ): Promise<SocialMediaFormat[]> {
    const results: SocialMediaFormat[] = [];

    for (const [platform, dimensions] of Object.entries(SOCIAL_MEDIA_FORMATS)) {
      try {
        const processedImagePath = await this.processImageForFormat(
          imagePath,
          platform as PlatformKey,
          dimensions,
          enhancements
        );

        const stats = await fs.promises.stat(processedImagePath);
        
        results.push({
          platform: platform as PlatformKey,
          width: dimensions.width,
          height: dimensions.height,
          aspectRatio: dimensions.aspectRatio,
          filePath: processedImagePath,
          fileSize: stats.size,
        });
      } catch (error) {
        console.error(`Error processing ${platform}:`, error);
      }
    }

    return results;
  }

  private determineFitStrategy(platform: PlatformKey, originalRatio: number, targetRatio: number, userFitMode: string = 'auto'): 'contain' | 'cover' | 'smart' {
    // If user specified a mode, use it (except auto)
    if (userFitMode === 'contain') return 'contain';
    if (userFitMode === 'cover') return 'cover';
    
    // Auto mode logic
    // For stories (vertical formats), use contain to avoid cutting faces/content
    if (platform.includes('story')) {
      return 'contain';
    }
    
    // For posts where the aspect ratio difference is significant, use contain
    const ratioDifference = Math.abs(originalRatio - targetRatio) / targetRatio;
    if (ratioDifference > 0.3) {
      return 'contain';
    }
    
    // For similar aspect ratios, use smart cropping
    return 'smart';
  }

  private async processWithContain(imagePath: string, dimensions: { width: number; height: number }): Promise<Buffer> {
    // Create a smart background color by analyzing the image edges
    const edgeColor = await this.getSmartBackgroundColor(imagePath);
    
    return await sharp(imagePath)
      .flatten({ background: edgeColor })
      .resize(dimensions.width, dimensions.height, {
        fit: 'contain',
        background: edgeColor,
        kernel: sharp.kernel.lanczos3
      })
      .jpeg({ quality: 95 })
      .toBuffer();
  }

  private async processWithCover(imagePath: string, dimensions: { width: number; height: number }): Promise<Buffer> {
    return await sharp(imagePath)
      .flatten({ background: { r: 255, g: 255, b: 255 } })
      .resize(dimensions.width, dimensions.height, {
        fit: 'cover',
        position: 'center',
        kernel: sharp.kernel.lanczos3
      })
      .jpeg({ quality: 95 })
      .toBuffer();
  }

  private async processWithSmartCrop(imagePath: string, dimensions: { width: number; height: number }): Promise<Buffer> {
    // Get image metadata
    const metadata = await sharp(imagePath).metadata();
    const originalWidth = metadata.width || 1;
    const originalHeight = metadata.height || 1;
    const originalRatio = originalWidth / originalHeight;
    const targetRatio = dimensions.width / dimensions.height;

    // Calculate smart crop area focusing on center with slight upward bias
    let cropWidth, cropHeight, left = 0, top = 0;

    if (originalRatio > targetRatio) {
      // Original is wider - crop width
      cropHeight = originalHeight;
      cropWidth = Math.round(originalHeight * targetRatio);
      left = Math.round((originalWidth - cropWidth) / 2);
    } else {
      // Original is taller - crop height with slight upward bias for faces
      cropWidth = originalWidth;
      cropHeight = Math.round(originalWidth / targetRatio);
      top = Math.round((originalHeight - cropHeight) / 3); // 1/3 from top instead of center
    }

    return await sharp(imagePath)
      .flatten({ background: { r: 255, g: 255, b: 255 } })
      .extract({ left, top, width: cropWidth, height: cropHeight })
      .resize(dimensions.width, dimensions.height, {
        fit: 'fill',
        kernel: sharp.kernel.lanczos3
      })
      .jpeg({ quality: 95 })
      .toBuffer();
  }

  private async getSmartBackgroundColor(imagePath: string): Promise<{ r: number; g: number; b: number }> {
    try {
      // Extract edge pixels to determine a good background color
      const { width, height } = await sharp(imagePath).metadata();
      if (!width || !height) return { r: 255, g: 255, b: 255 };

      // Sample pixels from the edges
      const edgePixels = await sharp(imagePath)
        .resize(Math.min(width, 100), Math.min(height, 100))
        .raw()
        .toBuffer();

      // Calculate average color from edge samples
      let r = 0, g = 0, b = 0, count = 0;
      
      for (let i = 0; i < edgePixels.length; i += 3) {
        r += edgePixels[i];
        g += edgePixels[i + 1];
        b += edgePixels[i + 2];
        count++;
      }

      if (count === 0) return { r: 255, g: 255, b: 255 };

      return {
        r: Math.round(r / count),
        g: Math.round(g / count),
        b: Math.round(b / count)
      };
    } catch (error) {
      // Fallback to white background
      return { r: 255, g: 255, b: 255 };
    }
  }

  private async processImageForFormat(
    imagePath: string,
    platform: PlatformKey,
    dimensions: { width: number; height: number },
    enhancements: EnhancementOptions
  ): Promise<string> {
    const outputDir = path.join(this.uploadsDir, "processed");
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const timestamp = Date.now();
    const outputPath = path.join(outputDir, `${platform}_${timestamp}.jpg`);

    // Get image metadata first
    const metadata = await sharp(imagePath).metadata();
    const originalWidth = metadata.width || 1;
    const originalHeight = metadata.height || 1;
    const originalRatio = originalWidth / originalHeight;
    const targetRatio = dimensions.width / dimensions.height;

    // Determine the best fitting strategy
    const fitStrategy = this.determineFitStrategy(platform, originalRatio, targetRatio, enhancements.fitMode);
    
    let processedImageBuffer: Buffer;
    
    if (fitStrategy === 'contain') {
      // Use 'contain' to show full image with smart background
      processedImageBuffer = await this.processWithContain(imagePath, dimensions);
    } else if (fitStrategy === 'cover') {
      // Use 'cover' for platforms where full coverage is more important
      processedImageBuffer = await this.processWithCover(imagePath, dimensions);
    } else {
      // Use smart crop for platforms where aspect ratio is critical
      processedImageBuffer = await this.processWithSmartCrop(imagePath, dimensions);
    }

    // Create a base canvas with appropriate background
    let finalWidth = dimensions.width;
    let finalHeight = dimensions.height;
    let imageTop = 0;
    let imageLeft = 0;

    // Adjust canvas size for drop shadow
    if (enhancements.dropShadow) {
      finalWidth += 20;
      finalHeight += 20;
      imageTop = 0;
      imageLeft = 0;
    }

    // Adjust canvas size for border frame
    if (enhancements.borderFrame) {
      finalWidth += 40; // 20px on each side
      finalHeight += 40;
      imageTop += 20;
      imageLeft += 20;
    }

    // Create composite layers
    const compositeLayers: any[] = [];

    // Add drop shadow if enabled
    if (enhancements.dropShadow) {
      const shadowBuffer = await sharp({
        create: {
          width: dimensions.width,
          height: dimensions.height,
          channels: 4,
          background: { r: 0, g: 0, b: 0, alpha: 0.3 }
        }
      }).png().toBuffer();

      compositeLayers.push({
        input: shadowBuffer,
        top: imageTop + 10,
        left: imageLeft + 10
      });
    }

    // Add the main image
    compositeLayers.push({
      input: processedImageBuffer,
      top: imageTop,
      left: imageLeft
    });

    // Add gradient overlay if requested
    if (enhancements.gradientOverlay) {
      const gradientSvg = `
        <svg width="${dimensions.width}" height="${dimensions.height}">
          <defs>
            <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:rgba(0,0,0,0.3)" />
              <stop offset="100%" style="stop-color:rgba(0,0,0,0.1)" />
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#grad)" />
        </svg>
      `;

      compositeLayers.push({
        input: Buffer.from(gradientSvg),
        top: imageTop,
        left: imageLeft,
        blend: 'multiply'
      });
    }

    // Add text space overlay if requested
    if (enhancements.textSpaceOverlay) {
      const textOverlaySvg = `
        <svg width="${dimensions.width}" height="${dimensions.height}">
          <rect x="0" y="0" width="${dimensions.width}" height="80" fill="rgba(0,0,0,0.4)" />
          <rect x="0" y="${dimensions.height - 80}" width="${dimensions.width}" height="80" fill="rgba(0,0,0,0.4)" />
        </svg>
      `;

      compositeLayers.push({
        input: Buffer.from(textOverlaySvg),
        top: imageTop,
        left: imageLeft,
        blend: 'over'
      });
    }

    // Create final image with appropriate background
    await sharp({
      create: {
        width: finalWidth,
        height: finalHeight,
        channels: 3, // RGB only, no alpha
        background: { r: 255, g: 255, b: 255 }
      }
    })
    .composite(compositeLayers)
    .flatten({ background: { r: 255, g: 255, b: 255 } })
    .jpeg({ quality: 95 })
    .toFile(outputPath);

    return outputPath;
  }

  async getImageAsBase64(filePath: string): Promise<string> {
    const buffer = await fs.promises.readFile(filePath);
    return buffer.toString('base64');
  }

  async deleteProcessedImages(formats: SocialMediaFormat[]): Promise<void> {
    for (const format of formats) {
      try {
        if (fs.existsSync(format.filePath)) {
          await fs.promises.unlink(format.filePath);
        }
      } catch (error) {
        console.error(`Error deleting ${format.filePath}:`, error);
      }
    }
  }
}

export const imageProcessor = new ImageProcessor();