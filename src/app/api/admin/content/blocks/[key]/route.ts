import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/authorization";
import { getCurrentUser } from "@/lib/session";
import { revalidateTag } from "next/cache";

/**
 * GET /api/admin/content/blocks/[key]
 * Get single content block (ADMIN only)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!(await requireRole("ADMIN", user))) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    const { key } = await params;

    const block = await prisma.contentBlock.findUnique({
      where: { key },
    });

    if (!block) {
      return NextResponse.json({ error: "Block not found" }, { status: 404 });
    }

    return NextResponse.json(block);
  } catch (error) {
    console.error("Error fetching content block:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * PUT /api/admin/content/blocks/[key]
 * Update content block (ADMIN only)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ key: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!(await requireRole("ADMIN", user))) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    const { key } = await params;
    const body = await request.json();

    const { titleFr, titleAr, bodyFr, bodyAr, items, metadata, isVisible, sortOrder } = body;

    const block = await prisma.contentBlock.update({
      where: { key },
      data: {
        titleFr,
        titleAr,
        bodyFr,
        bodyAr,
        items: items || null,
        metadata: metadata || null,
        isVisible: isVisible ?? true,
        sortOrder: sortOrder ?? 0,
      },
    });

    // Revalidate content cache
    revalidateTag("content-blocks", { expire: 0 });

    return NextResponse.json(block);
  } catch (error) {
    console.error("Error updating content block:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
