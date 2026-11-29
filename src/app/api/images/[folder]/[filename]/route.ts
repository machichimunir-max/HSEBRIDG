import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

/**
 * GET /api/images/[folder]/[filename]
 * Serves images from uploads/ directory with cache headers
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ folder: string; filename: string }> }
) {
  try {
    const { folder, filename } = await params;

    // Validate folder (security: prevent path traversal)
    const allowedFolders = ["covers", "products", "thumbnails"];
    if (!allowedFolders.includes(folder)) {
      return NextResponse.json({ error: "Invalid folder" }, { status: 400 });
    }

    // Validate filename (no path traversal)
    if (filename.includes("..") || filename.includes("/") || filename.includes("\\")) {
      return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
    }

    // Read file
    const filePath = path.join(process.cwd(), "uploads", folder, filename);
    const fileBuffer = await fs.readFile(filePath);

    // Determine content type from extension
    const ext = path.extname(filename).toLowerCase();
    const contentType = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".webp": "image/webp",
    }[ext] || "application/octet-stream";

    // Return with cache headers (1 year for immutable files with random names)
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }
    console.error("Error serving image:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
