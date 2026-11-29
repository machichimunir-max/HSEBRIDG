import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { requireRole } from "@/lib/authorization";
import { imageStorage } from "@/lib/image-storage";

/**
 * POST /api/admin/boutique/categories/[id]/cover
 * Upload category cover image (ADMIN only)
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!(await requireRole("ADMIN", user))) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Verify category exists
    const category = await prisma.productCategory.findUnique({
      where: { id },
      select: { id: true, coverImage: true },
    });

    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    // Delete old cover image if exists
    if (category.coverImage) {
      const oldFilename = category.coverImage.split("/").pop();
      if (oldFilename) {
        await imageStorage.deleteImage(oldFilename, "covers");
      }
    }

    // Save new image
    const { filename, url } = await imageStorage.saveImage(file, "covers");

    // Update category
    const updated = await prisma.productCategory.update({
      where: { id },
      data: {
        coverImage: filename,
        coverUpdatedAt: new Date(),
      },
      select: {
        id: true,
        coverImage: true,
        coverUpdatedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      coverImage: updated.coverImage,
      coverUpdatedAt: updated.coverUpdatedAt,
      url: imageStorage.getPublicUrl(filename, "covers"),
    });
  } catch (error) {
    console.error("Error uploading cover:", error);
    const message = error instanceof Error ? error.message : "Failed to upload cover";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/boutique/categories/[id]/cover
 * Reset category cover to default (ADMIN only)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!(await requireRole("ADMIN", user))) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    // Get category
    const category = await prisma.productCategory.findUnique({
      where: { id },
      select: { id: true, coverImage: true },
    });

    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    // Delete cover image file if exists
    if (category.coverImage) {
      await imageStorage.deleteImage(category.coverImage, "covers");
    }

    // Reset to null
    await prisma.productCategory.update({
      where: { id },
      data: {
        coverImage: null,
        coverUpdatedAt: null,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting cover:", error);
    return NextResponse.json({ error: "Failed to delete cover" }, { status: 500 });
  }
}
