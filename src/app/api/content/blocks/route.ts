import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { unstable_cache } from "next/cache";

const CONTENT_CACHE_TAG = "content-blocks";

/**
 * GET /api/content/blocks
 * Fetch all visible content blocks with computed stats
 */
export const GET = unstable_cache(
  async () => {
    try {
      // Fetch all visible content blocks
      const blocks = await prisma.contentBlock.findMany({
        where: { isVisible: true },
        orderBy: { sortOrder: "asc" },
      });

      // Compute formation and product counts from DB
      const formationsCount = await prisma.course.count({
        where: { isPublished: true, isListedStandalone: true },
      });

      const productsCount = await prisma.productCategory.count({
        where: { isVisible: true },
      });

      // Transform blocks into a keyed object for easy access
      const blocksMap: Record<string, any> = {};
      blocks.forEach((block) => {
        blocksMap[block.key] = {
          ...block,
          items: block.items,
          metadata: block.metadata,
        };
      });

      // Inject computed counts into stats block metadata
      if (blocksMap["home-stats"]) {
        blocksMap["home-stats"].metadata = {
          ...blocksMap["home-stats"].metadata,
          formationsCount: `${formationsCount}+`,
          productsCount: `${productsCount}+`,
        };
      }

      return NextResponse.json({
        blocks: blocksMap,
        computed: {
          formationsCount,
          productsCount,
        },
      });
    } catch (error) {
      console.error("Error fetching content blocks:", error);
      return NextResponse.json({ error: "Failed to fetch content" }, { status: 500 });
    }
  },
  ["content-blocks"],
  {
    tags: [CONTENT_CACHE_TAG],
    revalidate: 3600, // 1 hour
  }
);
