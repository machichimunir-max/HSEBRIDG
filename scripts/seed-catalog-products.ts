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

const prisma = new PrismaClient();

// Category keywords for auto-categorization
const categoryMapping = {
  'chaussures-securite': [
    'chaussure', 'botte', 'sabot', 'sur-chauss', 'wader', 'cuissard',
    'fenix', 'rigger', 'stelvio', 'wheels', 'snake', 'mustang', 'bison',
    'buffalo', 'koala', 'speedy', 'griffin', 'dragon', 'ascend', 'beast',
    'azur', 'russ', 'faucon', 'buse', 'rapid', 'executive', 'manager',
    'sigma', 'gamma', 'bird', 'tiret', 'fox', 'amazon', 'brave'
  ],
  'protection-oculaire': [
    'lunette', 'visière', 'masque oculaire', 'écran', 'goggle',
    'retine', 'nerf', 'macula', 'sunreact', 'humeur', 'iris', 'cristallin',
    'fovea', 'pupille', 'cornée', 'orbite', 'lamina', 'uvee', 'choroide'
  ],
  'protection-tete': [
    'casque', 'casquette', 'cagoule', 'coiffe', 'baseball', 'diamond',
    'temporalhv', 'temporal', 'parietal', 'frontal', 'coronal', 'onyx',
    'jugalpha', 'shock', 'granite', 'f1xf', 'f2'
  ],
  'protection-auditive': [
    'antibruit', 'bouchon', 'auricle', 'arceau', 'auditory', 'nerve',
    'distributeur', 'window', 'adaptor', 'interlagos'
  ],
  'protection-respiratoire': [
    'masque', 'respiratoire', 'filtre', 'cartouche', 'oxy', 'fpp',
    'demi-masque', 'ari', 'filtrant', 'miniscape', 'charlotte', 'manchette'
  ],
  'vetements-protection': [
    'veste', 'pantalon', 'combinaison', 'blouse', 'tablier', 'gilet',
    'parka', 'salopette', 'tyvek', 'protecover', 'xpert', 'manchester',
    'aspen', 'stockholm', 'fluo', 'jura', 'alpes', 'rain', 'tasoub'
  ],
  'protection-mains': [
    'gant', 'manchette', 'mitaine'
  ],
  'antichute-hauteur': [
    'harnais', 'longe', 'mousqueton', 'corde', 'antichute', 'kit',
    'olympe', 'point', 'mobile', 'trépied', 'treuil', 'potence'
  ],
  'douches-lave-yeux': [
    'douche', 'lave-yeux', 'oculaire', 'altair'
  ],
  'detection-controle': [
    'détecteur', 'contrôle', 'multimètre', 'testeur', 'camera'
  ],
  'equipement-sauvetage': [
    'brancard', 'gilet', 'gonflable', 'raft', 'bouée'
  ],
  'signalisation-balisage': [
    'cône', 'potelet', 'ruban', 'signalisation', 'filet', 'chaîne'
  ]
};

function categorizeProduct(product: CatalogProduct): string {
  const name = (product.name || '').toLowerCase();
  const desc = (product.description || '').toLowerCase();
  const colors = (product.colors || '').toLowerCase();
  const combined = `${name} ${desc} ${colors}`;

  for (const [category, keywords] of Object.entries(categoryMapping)) {
    for (const keyword of keywords) {
      if (combined.includes(keyword.toLowerCase())) {
        return category;
      }
    }
  }

  // Default fallback
  return 'equipement-sauvetage';
}

function sanitizeSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[àâä]/g, 'a')
    .replace(/[éèêë]/g, 'e')
    .replace(/[ïî]/g, 'i')
    .replace(/[ôö]/g, 'o')
    .replace(/[ûü]/g, 'u')
    .replace(/[ç]/g, 'c')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .substring(0, 80);
}

async function loadCatalog(): Promise<CatalogProduct[]> {
  const catalogPath = path.join(
    process.cwd(),
    'scripts/catalogue-extracted-with-images.json'
  );

  try {
    const data = await fs.readFile(catalogPath, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('❌ Impossible de charger le catalogue');
    throw error;
  }
}

async function seedCatalogProducts() {
  try {
    console.log('📦 Début du seed du catalogue EPI/EPC complet...\n');

    // Load catalog
    const products = await loadCatalog();
    console.log(`✅ Catalogue chargé: ${products.length} produits`);

    // Get existing categories
    console.log('\n🏷️  Vérification des catégories...');
    const categories = await prisma.productCategory.findMany({
      select: { id: true, slug: true }
    });

    if (categories.length === 0) {
      console.error('❌ Aucune catégorie trouvée. Exécutez d\'abord le seed des catégories.');
      process.exit(1);
    }

    const categoryMap: { [key: string]: string } = {};
    for (const cat of categories) {
      categoryMap[cat.slug] = cat.id;
    }

    console.log(`✅ ${categories.length} catégories trouvées\n`);

    // Seed products in batches
    console.log('📝 Seed des produits...');
    let created = 0;
    let updated = 0;
    let skipped = 0;
    const errors: string[] = [];

    for (let i = 0; i < products.length; i++) {
      const product = products[i];

      // Skip if no name
      if (!product.name || product.name.trim().length === 0) {
        skipped++;
        continue;
      }

      try {
        const categorySlug = categorizeProduct(product);
        const categoryId = categoryMap[categorySlug];

        if (!categoryId) {
          skipped++;
          continue;
        }

        // Generate unique slug
        const baseSlug = sanitizeSlug(product.name);
        const slug = `${baseSlug}-${i}`;

        // Clean SKU
        const sku = product.sku && product.sku !== '.' ? product.sku : null;

        // Prepare product data
        const productData = {
          categoryId,
          slug,
          sku,
          titleFr: product.name.trim().substring(0, 255),
          titleAr: product.name.trim().substring(0, 255), // Can be translated later
          descriptionFr: (product.description || product.colors || '')
            .substring(0, 2000),
          descriptionAr: (product.description || product.colors || '')
            .substring(0, 2000),
          shortDescFr: (product.colors || '')
            .substring(0, 200),
          shortDescAr: (product.colors || '')
            .substring(0, 200),
          images: product.imagePath ? [product.imagePath] : [],
          price: null,
          stockStatus: 'in_stock',
          isVisible: true,
          order: i,
        };

        // Check if product exists by slug
        const existing = await prisma.product.findUnique({
          where: { slug },
        });

        if (existing) {
          await prisma.product.update({
            where: { id: existing.id },
            data: productData,
          });
          updated++;
        } else {
          await prisma.product.create({
            data: productData as any,
          });
          created++;
        }

        // Log progress every 100 products
        if ((i + 1) % 100 === 0) {
          console.log(
            `  ✓ ${i + 1}/${products.length} | Créés: ${created}, Mis à jour: ${updated}`
          );
        }
      } catch (error) {
        const errorMsg = `Produit ${i}: "${product.name}" - ${error instanceof Error ? error.message : 'Erreur inconnue'}`;
        errors.push(errorMsg);
        skipped++;

        if (errors.length <= 5) {
          console.error(`  ✗ ${errorMsg}`);
        }
      }
    }

    console.log(`\n✅ Seed terminé:`);
    console.log(`  - ${created} produits créés`);
    console.log(`  - ${updated} produits mis à jour`);
    console.log(`  - ${skipped} produits ignorés`);

    if (errors.length > 5) {
      console.log(`  - ${errors.length} erreurs (premiers 5 affichés)`);
    }

    // Print summary statistics
    const stats = await prisma.productCategory.findMany({
      select: {
        titleFr: true,
        slug: true,
        _count: { select: { products: true } },
      },
      orderBy: { order: 'asc' }
    });

    console.log(`\n📊 État de la base de données:`);
    console.log(`  Catégories: ${stats.length}`);
    console.log(`\n📦 Produits par catégorie:`);

    let totalProducts = 0;
    for (const cat of stats) {
      const count = cat._count.products;
      totalProducts += count;
      if (count > 0) {
        console.log(`  • ${cat.titleFr}: ${count} produits`);
      }
    }

    console.log(`\n📈 Total: ${totalProducts} produits en base`);

  } catch (error) {
    console.error('❌ Erreur lors du seed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

seedCatalogProducts()
  .then(() => {
    console.log('\n🎉 Seed du catalogue terminé avec succès!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
  });
