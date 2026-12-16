import fs from "fs";
import path from "path";
import { PrismaClient, ProductSalesMode } from "@prisma/client";

const prisma = new PrismaClient();

interface CatalogueItem {
  id: string;
  type: string;
  name: string;
  page: number;
  category: string;
  subcategory?: string;
  image?: string;
  reference?: string[];
  characteristics?: string[];
}

const categoryMap: Record<string, { slug: string; titleFr: string; titleAr: string }> = {
  "Protection des pieds": {
    slug: "chaussures-securite",
    titleFr: "Protection des pieds",
    titleAr: "حماية القدمين",
  },
  "Protection de la tête": {
    slug: "protection-tete",
    titleFr: "Protection de la tête",
    titleAr: "حماية الرأس",
  },
  "Protection du corps": {
    slug: "vetements-protection",
    titleFr: "Protection du corps",
    titleAr: "حماية الجسم",
  },
  "Protection des mains": {
    slug: "protection-mains",
    titleFr: "Protection des mains",
    titleAr: "حماية اليدين",
  },
  "Protection antichute": {
    slug: "antichute-hauteur",
    titleFr: "Protection antichute",
    titleAr: "الحماية من السقوط",
  },
  Accessoires: {
    slug: "equipement-sauvetage",
    titleFr: "Accessoires & équipements",
    titleAr: "الإكسسوارات والمعدات",
  },
};

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function main() {
  const cataloguePath = path.join(process.cwd(), "DOCS", "catalogue", "catalogue.json");
  const items = JSON.parse(fs.readFileSync(cataloguePath, "utf8")) as CatalogueItem[];
  const products = items.filter((item) => item.type === "product" && item.name);

  const importedCategoryIds = new Set<string>();
  const importedProductIds = new Set<string>();
  const existingSkuRows = await prisma.product.findMany({
    where: { sku: { not: null } },
    select: { sku: true },
  });
  const usedSkus = new Set(
    existingSkuRows
      .map((row) => row.sku)
      .filter((sku): sku is string => Boolean(sku)),
  );
  let missingImages = 0;
  let imported = 0;

  for (const item of products) {
    const category = categoryMap[item.category];
    if (!category) {
      throw new Error(`Catégorie catalogue inconnue: ${item.category}`);
    }

    const categoryRecord = await prisma.productCategory.upsert({
      where: { slug: category.slug },
      update: {
        titleFr: category.titleFr,
        titleAr: category.titleAr,
        isVisible: true,
      },
      create: {
        slug: category.slug,
        titleFr: category.titleFr,
        titleAr: category.titleAr,
        isVisible: true,
        order: Object.keys(categoryMap).indexOf(item.category),
      },
    });
    importedCategoryIds.add(categoryRecord.id);

    const imageName = item.image ? path.basename(item.image) : "";
    const publicImage = path.join(process.cwd(), "public", "images", "catalogue", imageName);
    if (!imageName || !fs.existsSync(publicImage)) {
      missingImages++;
    }

    const descriptionFr = (item.characteristics || []).join(" ").trim();
    const references = (item.reference || []).map((value) => value.trim()).filter(Boolean);
    const specifications: Record<string, string> = {};
    if (references.length) specifications["Référence"] = references.join(" / ");
    if (item.subcategory) specifications["Gamme"] = item.subcategory;
    specifications["Page du catalogue"] = String(item.page);

    const sourceSku = references[0]?.substring(0, 50) || null;
    let sku = sourceSku;
    if (sku && usedSkus.has(sku)) {
      sku = `${item.id}-${slugify(sku).substring(0, 30)}`.substring(0, 50);
    }
    if (sku) usedSkus.add(sku);

    const slug = `catalogue-${slugify(item.id || item.name)}`;
    const shortDescription = [
      references.length ? `Réf. ${references.join(" / ")}` : "",
      item.subcategory || "",
    ].filter(Boolean).join(" - ");

    const record = await prisma.product.upsert({
      where: { slug },
      update: {
        categoryId: categoryRecord.id,
        sku,
        titleFr: item.name,
        titleAr: item.name,
        descriptionFr: descriptionFr || null,
        descriptionAr: descriptionFr || null,
        shortDescFr: shortDescription || null,
        shortDescAr: shortDescription || null,
        images: imageName ? [`/images/catalogue/${imageName}`] : [],
        certifications: [],
        specifications,
        isVisible: true,
        isFeatured: false,
        order: item.page * 100 + products.indexOf(item),
        salesMode: ProductSalesMode.QUOTE,
        price: null,
        priceIndividual: null,
        stockStatus: "in_stock",
      },
      create: {
        categoryId: categoryRecord.id,
        slug,
        sku,
        titleFr: item.name,
        titleAr: item.name,
        descriptionFr: descriptionFr || null,
        descriptionAr: descriptionFr || null,
        shortDescFr: shortDescription || null,
        shortDescAr: shortDescription || null,
        images: imageName ? [`/images/catalogue/${imageName}`] : [],
        certifications: [],
        specifications,
        isVisible: true,
        isFeatured: false,
        order: item.page * 100 + products.indexOf(item),
        salesMode: ProductSalesMode.QUOTE,
        price: null,
        priceIndividual: null,
        stockStatus: "in_stock",
      },
    });

    importedProductIds.add(record.id);
    imported++;
  }

  await prisma.product.updateMany({
    where: { id: { notIn: Array.from(importedProductIds) } },
    data: { isVisible: false },
  });

  if (missingImages > 0) {
    throw new Error(`${missingImages} images catalogue sont manquantes`);
  }

  console.log(`Import termine: ${imported} produits, ${importedCategoryIds.size} categories`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
