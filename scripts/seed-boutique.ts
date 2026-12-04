import { PrismaClient } from '@prisma/client';
import fs from 'fs/promises';
import path from 'path';

interface CatalogProduct {
  name: string;
  sku?: string;
  colors?: string;
  description?: string;
  imagePath?: string;
}

interface CategoryMap {
  [key: string]: {
    titleFr: string;
    titleAr: string;
    slug: string;
    icon: string;
  };
}

const prisma = new PrismaClient();

// Category mapping based on product analysis
const categories: CategoryMap = {
  footwear: {
    titleFr: 'Chaussures de Sécurité',
    titleAr: 'أحذية السلامة',
    slug: 'chaussures-securite',
    icon: 'footprints',
  },
  eyewear: {
    titleFr: 'Protection Oculaire',
    titleAr: 'الحماية من الأشعة فوق البنفسجية',
    slug: 'protection-oculaire',
    icon: 'eye',
  },
  headwear: {
    titleFr: 'Protection de la Tête',
    titleAr: 'حماية الرأس',
    slug: 'protection-tete',
    icon: 'shield',
  },
  hearing: {
    titleFr: 'Protection Auditive',
    titleAr: 'الحماية السمعية',
    slug: 'protection-auditive',
    icon: 'ear',
  },
  respiratory: {
    titleFr: 'Protection Respiratoire',
    titleAr: 'الحماية التنفسية',
    slug: 'protection-respiratoire',
    icon: 'wind',
  },
  protective_clothing: {
    titleFr: 'Vêtements de Protection',
    titleAr: 'الملابس الواقية',
    slug: 'vetements-protection',
    icon: 'shirt',
  },
  gloves: {
    titleFr: 'Gants de Protection',
    titleAr: 'قفازات الحماية',
    slug: 'gants-protection',
    icon: 'hand',
  },
  safety_equipment: {
    titleFr: 'Équipement de Sécurité',
    titleAr: 'معدات السلامة',
    slug: 'equipement-securite',
    icon: 'shield-check',
  },
  electrical_safety: {
    titleFr: 'Sécurité Électrique',
    titleAr: 'السلامة الكهربائية',
    slug: 'securite-electrique',
    icon: 'zap',
  },
  rescue_emergency: {
    titleFr: 'Secours et Urgence',
    titleAr: 'الإنقاذ والطوارئ',
    slug: 'secours-urgence',
    icon: 'alert-circle',
  },
  signaling: {
    titleFr: 'Signalisation et Balisage',
    titleAr: 'الإشارات والعلامات',
    slug: 'signalisation-balisage',
    icon: 'traffic-cone',
  },
};

// Function to categorize products based on name and description
function categorizeProduct(product: CatalogProduct): string {
  const name = (product.name || '').toLowerCase();
  const desc = (product.description || '').toLowerCase();
  const colors = (product.colors || '').toLowerCase();
  const combined = `${name} ${desc} ${colors}`;

  // Footwear
  if (combined.includes('chaussure') || combined.includes('botte') ||
      combined.includes('sabot') || combined.includes('sur-chauss') ||
      combined.includes('wader') || combined.includes('cuissard')) {
    return 'footwear';
  }

  // Eyewear
  if (combined.includes('lunette') || combined.includes('visière') ||
      combined.includes('masque oculaire') || combined.includes('écran')) {
    return 'eyewear';
  }

  // Headwear
  if (combined.includes('casque') || combined.includes('casquette') ||
      combined.includes('cagoule') || combined.includes('coiffe')) {
    return 'headwear';
  }

  // Hearing protection
  if (combined.includes('antibruit') || combined.includes('bouchon') ||
      combined.includes('auricle') || combined.includes('arceau')) {
    return 'hearing';
  }

  // Respiratory
  if (combined.includes('masque') || combined.includes('respiratoire') ||
      combined.includes('filtre') || combined.includes('cartouche')) {
    return 'respiratory';
  }

  // Protective clothing
  if (combined.includes('veste') || combined.includes('pantalon') ||
      combined.includes('combinaison') || combined.includes('blouse') ||
      combined.includes('tablier') || combined.includes('gilet') ||
      combined.includes('parka') || combined.includes('salopette')) {
    return 'protective_clothing';
  }

  // Gloves
  if (combined.includes('gant')) {
    return 'gloves';
  }

  // Electrical safety
  if (combined.includes('électrique') || combined.includes('isolation') ||
      combined.includes('haute tension') || combined.includes('kv')) {
    return 'electrical_safety';
  }

  // Rescue and emergency
  if (combined.includes('harnais') || combined.includes('longe') ||
      combined.includes('mouqueton') || combined.includes('corde') ||
      combined.includes('antichute') || combined.includes('brancard') ||
      combined.includes('gilet gonflable')) {
    return 'rescue_emergency';
  }

  // Signaling
  if (combined.includes('cône') || combined.includes('potelet') ||
      combined.includes('ruban') || combined.includes('signalisation') ||
      combined.includes('filet')) {
    return 'signaling';
  }

  // Safety equipment (default fallback)
  return 'safety_equipment';
}

async function loadCatalog(): Promise<CatalogProduct[]> {
  const catalogPath = path.join(
    process.cwd(),
    'scripts/catalogue-extracted-with-images.json'
  );
  const data = await fs.readFile(catalogPath, 'utf-8');
  return JSON.parse(data);
}

async function seedBoutique() {
  try {
    console.log('📦 Début du seed de la boutique EPI/EPC...\n');

    // Load catalog
    const products = await loadCatalog();
    console.log(`✅ Catalogue chargé: ${products.length} produits`);

    // Create categories
    console.log('\n🏷️  Création des catégories...');
    const createdCategories: { [key: string]: string } = {};

    for (const [key, categoryData] of Object.entries(categories)) {
      const existing = await prisma.productCategory.findUnique({
        where: { slug: categoryData.slug },
      });

      if (!existing) {
        const created = await prisma.productCategory.create({
          data: {
            slug: categoryData.slug,
            titleFr: categoryData.titleFr,
            titleAr: categoryData.titleAr,
            icon: categoryData.icon,
            order: Object.keys(categories).indexOf(key),
            isVisible: true,
          },
        });
        createdCategories[key] = created.id;
        console.log(`  ✓ ${categoryData.titleFr}`);
      } else {
        createdCategories[key] = existing.id;
        console.log(`  ℹ️  ${categoryData.titleFr} (déjà existante)`);
      }
    }

    // Seed products in batches
    console.log('\n📝 Seed des produits...');
    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (let i = 0; i < products.length; i++) {
      const product = products[i];

      // Skip if no name
      if (!product.name) {
        skipped++;
        continue;
      }

      try {
        const categoryKey = categorizeProduct(product);
        const categoryId = createdCategories[categoryKey];

        // Generate slug
        const slug = product.name
          .toLowerCase()
          .replace(/[àâä]/g, 'a')
          .replace(/[éèêë]/g, 'e')
          .replace(/[ïî]/g, 'i')
          .replace(/[ôö]/g, 'o')
          .replace(/[ûü]/g, 'u')
          .replace(/[ç]/g, 'c')
          .replace(/\s+/g, '-')
          .replace(/[^a-z0-9-]/g, '')
          .substring(0, 100);

        const sku = product.sku || null;

        // Prepare product data
        const productData = {
          categoryId,
          slug: `${slug}-${i}`, // Ensure uniqueness
          sku: sku === '.' ? null : sku,
          titleFr: product.name,
          titleAr: product.name, // Use same for now, can be translated later
          descriptionFr: product.description || product.colors || '',
          descriptionAr: product.description || product.colors || '', // Use same for now
          shortDescFr: product.colors?.substring(0, 100) || '',
          shortDescAr: product.colors?.substring(0, 100) || '',
          images: product.imagePath ? [product.imagePath] : [],
          price: null,
          stockStatus: 'in_stock',
          isVisible: true,
          order: i,
        };

        // Check if product exists
        const existing = await prisma.product.findUnique({
          where: { slug: productData.slug },
        });

        if (existing) {
          await prisma.product.update({
            where: { id: existing.id },
            data: productData,
          });
          updated++;
        } else {
          await prisma.product.create({
            data: productData,
          });
          created++;
        }

        // Log progress
        if ((i + 1) % 100 === 0) {
          console.log(`  ✓ ${i + 1}/${products.length} produits traités`);
        }
      } catch (error) {
        console.error(`  ✗ Erreur pour le produit "${product.name}":`, error);
        skipped++;
      }
    }

    console.log(`\n✅ Seed terminé:`);
    console.log(`  - ${created} produits créés`);
    console.log(`  - ${updated} produits mis à jour`);
    console.log(`  - ${skipped} produits ignorés`);

    // Print summary
    const categoryCount = await prisma.productCategory.count();
    const productCount = await prisma.product.count();

    console.log(`\n📊 État de la base de données:`);
    console.log(`  - ${categoryCount} catégories`);
    console.log(`  - ${productCount} produits`);

    // List categories with product counts
    const categoriesWithCounts = await prisma.productCategory.findMany({
      orderBy: { order: 'asc' },
      select: {
        titleFr: true,
        slug: true,
        _count: { select: { products: true } },
      },
    });

    console.log(`\n📦 Produits par catégorie:`);
    categoriesWithCounts.forEach((cat) => {
      console.log(
        `  ${cat.titleFr}: ${cat._count.products} produits`
      );
    });
  } catch (error) {
    console.error('❌ Erreur lors du seed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

seedBoutique()
  .then(() => {
    console.log('\n🎉 Boutique seed complète!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
  });
