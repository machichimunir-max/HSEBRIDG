/**
 * Image storage interface — abstraction layer for local/object storage.
 * Keeps UI/API code unchanged when migrating to S3/R2.
 */

import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

export interface ImageStorage {
  saveImage(file: File, folder: string): Promise<{ filename: string; url: string }>;
  deleteImage(filename: string, folder: string): Promise<void>;
  getPublicUrl(filename: string, folder: string): string;
}

/**
 * Local filesystem storage (uploads/ directory, served via API route)
 */
class LocalImageStorage implements ImageStorage {
  private baseDir = path.join(process.cwd(), "uploads");

  async saveImage(file: File, folder: string): Promise<{ filename: string; url: string }> {
    const buffer = Buffer.from(await file.arrayBuffer());

    // Validate file type via magic bytes
    if (!this.isValidImage(buffer)) {
      throw new Error("Invalid image type. Only JPG, PNG, WebP allowed.");
    }

    // Validate size (2MB max)
    if (buffer.length > 2 * 1024 * 1024) {
      throw new Error("File too large. Maximum size is 2MB.");
    }

    // Generate random filename with original extension
    const ext = this.getExtensionFromMagicBytes(buffer);
    const filename = `${crypto.randomBytes(16).toString("hex")}.${ext}`;

    // Ensure directory exists
    const folderPath = path.join(this.baseDir, folder);
    await fs.mkdir(folderPath, { recursive: true });

    // Write file
    const filePath = path.join(/*turbopackIgnore: true*/ folderPath, filename);
    await fs.writeFile(filePath, buffer);

    return {
      filename,
      url: this.getPublicUrl(filename, folder),
    };
  }

  async deleteImage(filename: string, folder: string): Promise<void> {
    const filePath = path.join(this.baseDir, folder, filename);
    try {
      await fs.unlink(filePath);
    } catch (error) {
      // Ignore if file doesn't exist
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        throw error;
      }
    }
  }

  getPublicUrl(filename: string, folder: string): string {
    return `/api/images/${folder}/${filename}`;
  }

  /**
   * Validate image type via magic bytes
   */
  private isValidImage(buffer: Buffer): boolean {
    // JPG: FF D8 FF
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
      return true;
    }
    // PNG: 89 50 4E 47
    if (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    ) {
      return true;
    }
    // WebP: RIFF ... WEBP
    if (
      buffer[0] === 0x52 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x46 &&
      buffer[8] === 0x57 &&
      buffer[9] === 0x45 &&
      buffer[10] === 0x42 &&
      buffer[11] === 0x50
    ) {
      return true;
    }
    return false;
  }

  /**
   * Get file extension from magic bytes
   */
  private getExtensionFromMagicBytes(buffer: Buffer): string {
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
      return "jpg";
    }
    if (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    ) {
      return "png";
    }
    if (
      buffer[0] === 0x52 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x46 &&
      buffer[8] === 0x57 &&
      buffer[9] === 0x45 &&
      buffer[10] === 0x42 &&
      buffer[11] === 0x50
    ) {
      return "webp";
    }
    throw new Error("Unknown image format");
  }
}

// Export singleton instance
export const imageStorage: ImageStorage = new LocalImageStorage();
