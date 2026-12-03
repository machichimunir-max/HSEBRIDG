import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/authorization";
import { getCurrentUser } from "@/lib/session";
import { revalidateTag } from "next/cache";

/**
 * GET /api/admin/content/blocks
 * List all content blocks (ADMIN only)
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!(await requireRole("ADMIN", user))) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const blocks = await prisma.contentBlock.findMany({
      orderBy: { sortOrder: "asc" },
    });

    return NextResponse.json(blocks);
  } catch (error) {
    console.error("Error fetching content blocks:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * POST /api/admin/content/blocks
 * Create new content block (ADMIN only)
 */
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!(await requireRole("ADMIN", user))) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const { key, type, titleFr, titleAr, bodyFr, bodyAr, items, metadata, isVisible, sortOrder } = body;

    // Validate required fields
    if (!key || !type) {
      return NextResponse.json({ error: "Key and type are required" }, { status: 400 });
    }

    const block = await prisma.contentBlock.create({
      data: {
        key,
        type,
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

    return NextResponse.json(block, { status: 201 });
  } catch (error) {
    console.error("Error creating content block:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
