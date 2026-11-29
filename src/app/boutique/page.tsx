import { prisma } from "@/lib/db";
import { BoutiquePageClient } from "./BoutiquePageClient";

export default async function BoutiquePage() {
  const categories = await prisma.productCategory.findMany({
    where: { isVisible: true },
    include: {
      _count: { select: { products: { where: { isVisible: true } } } },
    },
    orderBy: { order: "asc" },
  });

  // Serialize dates for client
  const serializedCategories = categories.map((cat) => ({
    ...cat,
    coverUpdatedAt: cat.coverUpdatedAt ? cat.coverUpdatedAt.toISOString() : null,
    createdAt: cat.createdAt.toISOString(),
    updatedAt: cat.updatedAt.toISOString(),
  }));

  return <BoutiquePageClient categories={serializedCategories} />;
}
