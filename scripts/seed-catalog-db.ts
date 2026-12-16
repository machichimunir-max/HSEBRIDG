import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

const categoryNameMap: Record<string, { fr: string; ar: string }> = {
  'Protection des pieds': { fr: 'Protection des pieds', ar: 'حماية القدمين' },
  'Protection de la tête': { fr: 'Protection de la tête', ar: 'حماية الرأس' },
  'Protection du corps': { fr: 'Protection du corps', ar: 'حماية الجسم' },
  'Protection des mains': { fr: 'Protection des mains', ar: 'حماية اليدين' },
  'Protection antichute': { fr: 'Protection antichute', ar: 'الحماية من السقوط' },
  'Accessoires': { fr: 'Accessoires & Équipements Spéciaux', ar: 'الإكسسوارات والمعدات الخاصة' },
};

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function main() {
  console.log('🧹 Clearing existing boutique categories and products...');
  await prisma.quoteRequestItem.deleteMany({});
  await prisma.quoteRequest.deleteMany({});
  await prisma.cartItem.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.productCategory.deleteMany({});

  console.log('📖 Reading catalogue.json...');
  const jsonPath = path.join(process.cwd(), 'DOCS/catalogue/catalogue.json');
  const rawData = fs.readFileSync(jsonPath, 'utf8');
  const items = JSON.parse(rawData);

  // Extract unique categories
  const catSet = new Set<string>();
  items.forEach((item: any) => {
    if (item.category) {
      catSet.add(item.category);
    }
  });

  const categoryIdMap: Record<string, string> = {};
  let catOrder = 1;

  for (const catName of catSet) {
    const info = categoryNameMap[catName] || { fr: catName, ar: catName };
    const slug = slugify(catName);

    console.log(`📂 Creating category: ${catName} (${slug})`);
    const createdCat = await prisma.productCategory.create({
      data: {
        slug,
        titleFr: info.fr,
        titleAr: info.ar,
        descriptionFr: `Équipements de ${catName} certifiés pour la sécurité industrielle et les chantiers.`,
        descriptionAr: `معدات ${catName} معتمدة للسلامة الصناعية والمواقع.`,
        isVisible: true,
        order: catOrder++,
      },
    });
    categoryIdMap[catName] = createdCat.id;
  }

  console.log('🛍️ Importing products from catalogue.json...');
  let productCount = 0;
  const seenSkus = new Set<string>();

  for (const item of items) {
    if (item.type !== 'product' && item.type !== 'page') continue;

    const catId = categoryIdMap[item.category] || Object.values(categoryIdMap)[0];
    const name = item.name || 'Produit HSE';
    const slug = `${slugify(item.id || name)}-${Math.random().toString(36).substring(2, 6)}`;

    let sku: string | null = item.reference ? item.reference[0] : null;
    if (sku) {
      sku = sku.substring(0, 50);
      if (seenSkus.has(sku)) {
        sku = `${sku}-${Math.random().toString(36).substring(2, 6)}`;
      }
      seenSkus.add(sku);
    }

    const description = item.characteristics ? item.characteristics.join(' ') : (item.name || '');
    const images = item.image ? [`/${item.image}`] : [];

    console.log(`➕ Adding product: ${name} (${item.category})`);

    await prisma.product.create({
      data: {
        categoryId: catId,
        slug,
        sku,
        titleFr: name,
        titleAr: name,
        descriptionFr: description,
        descriptionAr: description,
        shortDescFr: description.substring(0, 160),
        shortDescAr: description.substring(0, 160),
        images,
        price: null, // Sur devis
        stockStatus: 'in_stock',
        isVisible: true,
        salesMode: 'QUOTE',
        order: productCount++,
      },
    });
  }

  console.log(`✅ Successfully seeded ${productCount} products into database!`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
