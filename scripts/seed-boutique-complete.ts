import { PrismaClient } from '@prisma/client';
import fs from 'fs/promises';
import path from 'path';
import { calculatePrice, getCategoryFromSlug } from './pricing-config';

interface CatalogProduct {
  name: string;
  sku?: string;
  colors?: string;
  description?: string;
  imagePath?: string;
}

interface CategoryMap {
  [key: string]: string; // slug -> id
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

async function seedCompleteBoutique() {
  try {
    console.log('=' .repeat(70));
    console.log('🛍️  SEED COMPLET BOUTIQUE EPI/EPC 2026 AVEC PRICING ET STOCKS');
    console.log('=' .repeat(70));
    console.log();

    // Load catalog
    console.log('📥 Chargement du catalogue...');
    const products = await loadCatalog();
    console.log(`✅ Catalogue chargé: ${products.length} produits\n`);

    // Get existing categories
    console.log('🏷️  Vérification des catégories...');
    const categories = await prisma.productCategory.findMany({
      select: { id: true, slug: true, titleFr: true }
    });

    if (categories.length === 0) {
      console.error('❌ Aucune catégorie trouvée. Exécutez d\'abord: npm run boutique:seed-2026');
      process.exit(1);
    }

    const categoryMap: CategoryMap = {};
    for (const cat of categories) {
      categoryMap[cat.slug] = cat.id;
    }

    console.log(`✅ ${categories.length} catégories trouvées:`);
    for (const cat of categories) {
      console.log(`   • ${cat.titleFr}`);
    }
    console.log();

    // Seed products with pricing and inventory
    console.log('📝 Seed des produits avec pricing et stocks...');
    console.log('-'.repeat(70));

    let created = 0;
    let updated = 0;
    let skipped = 0;
    const errors: { product: string; error: string }[] = [];
    const stats = {
      totalPrice: 0,
      totalStock: 0,
      priceDistribution: { cart: 0, quote: 0, both: 0 },
      categoryProducts: {} as Record<string, number>,
    };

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

        // Track category
        if (!stats.categoryProducts[categorySlug]) {
          stats.categoryProducts[categorySlug] = 0;
        }
        stats.categoryProducts[categorySlug]++;

        // Generate unique slug
        const baseSlug = sanitizeSlug(product.name);
        const slug = `${baseSlug}-${i}`;

        // Clean SKU
        const sku = product.sku && product.sku !== '.' ? product.sku : null;

        // Calculate pricing and inventory
        const pricingConfig = calculatePrice(categorySlug, product.name, product.description);

        // Fix image path: convert from extracted path to public-accessible path
        let imagePath = '';
        if (product.imagePath) {
          // Extract filename from path (e.g., "product-1796343093636-t0qhdq.jpeg")
          const filename = product.imagePath.split('/').pop();
          if (filename) {
            imagePath = `/images/produits/${filename}`;
          }
        }

        // Prepare product data
        const productData = {
          categoryId,
          slug,
          sku,
          titleFr: product.name.trim().substring(0, 255),
          titleAr: product.name.trim().substring(0, 255),
          descriptionFr: (product.description || product.colors || '')
            .substring(0, 2000),
          descriptionAr: (product.description || product.colors || '')
            .substring(0, 2000),
          shortDescFr: (product.colors || '')
            .substring(0, 200),
          shortDescAr: (product.colors || '')
            .substring(0, 200),
          images: imagePath ? [imagePath] : [],
          price: pricingConfig.price,
          priceIndividual: pricingConfig.priceIndividual,
          stock: pricingConfig.stock,
          stockStatus: pricingConfig.stock > 0 ? 'in_stock' : 'out_of_stock',
          isVisible: true,
          order: i,
          salesMode: pricingConfig.salesMode,
          minQuoteQty: pricingConfig.salesMode !== 'CART' ? 1 : undefined,
        };

        // Update stats
        stats.totalPrice += pricingConfig.price || 0;
        stats.totalStock += pricingConfig.stock || 0;
        stats.priceDistribution[pricingConfig.salesMode.toLowerCase() as 'cart' | 'quote' | 'both']++;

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

        // Log progress every 150 products
        if ((i + 1) % 150 === 0) {
          const percent = Math.round((i + 1) / products.length * 100);
          console.log(
            `  ✓ ${i + 1}/${products.length} (${percent}%) | Créés: ${created}, Mis à jour: ${updated}, Ignorés: ${skipped}`
          );
        }
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Erreur inconnue';
        errors.push({
          product: product.name,
          error: errorMsg,
        });
        skipped++;

        if (errors.length <= 3) {
          console.error(`  ✗ "${product.name}": ${errorMsg}`);
        }
      }
    }

    console.log('-'.repeat(70));
    console.log();

    console.log('✅ Seed terminé:');
    console.log(`  • ${created} produits créés`);
    console.log(`  • ${updated} produits mis à jour`);
    console.log(`  • ${skipped} produits ignorés`);
    if (errors.length > 3) {
      console.log(`  • ${errors.length} erreurs (premiers 3 affichés)`);
    }
    console.log();

    // Print pricing statistics
    console.log('💰 Statistiques de Pricing:');
    console.log(`  • Prix total moyen: ${(stats.totalPrice / (created + updated)).toFixed(2)} DH`);
    console.log(`  • Stock total: ${stats.totalStock} unités`);
    console.log(`  • Mode de vente:`);
    console.log(`    - Cart: ${stats.priceDistribution.cart} produits`);
    console.log(`    - Quote: ${stats.priceDistribution.quote} produits`);
    console.log(`    - Both: ${stats.priceDistribution.both} produits`);
    console.log();

    // Print category summary
    const categoryStats = await prisma.productCategory.findMany({
      select: {
        titleFr: true,
        slug: true,
        _count: { select: { products: true } },
      },
      orderBy: { order: 'asc' }
    });

    console.log('📊 Produits par catégorie:');
    console.log('-'.repeat(70));
    let totalProducts = 0;
    for (const cat of categoryStats) {
      const count = cat._count.products;
      totalProducts += count;
      if (count > 0) {
        const percentage = ((count / (created + updated)) * 100).toFixed(1);
        console.log(`  ${cat.titleFr.padEnd(35)} ${count.toString().padStart(4)} produits (${percentage}%)`);
      }
    }
    console.log('-'.repeat(70));
    console.log(`  Total: ${totalProducts} produits en base`);
    console.log();

    // Detailed inventory report
    console.log('📦 Rapport d\'Inventaire:');
    const inventoryStats = await prisma.product.groupBy({
      by: ['salesMode'],
      _count: true,
      _sum: {
        stock: true,
        price: true,
      },
    });

    for (const stat of inventoryStats) {
      const avgPrice = stat._sum.price ? (Number(stat._sum.price) / stat._count).toFixed(2) : '0.00';
      const totalInventoryValue = stat._sum.stock ? (Number(stat._sum.stock) * Number(avgPrice)).toFixed(2) : '0.00';
      console.log(`  ${stat.salesMode.padEnd(6)} | Produits: ${stat._count} | Stock: ${stat._sum.stock || 0} | Valeur: ${totalInventoryValue} DH`);
    }
    console.log();

    console.log('=' .repeat(70));
    console.log('🎉 SEED COMPLET RÉUSSI!');
    console.log('=' .repeat(70));

  } catch (error) {
    console.error('❌ Erreur lors du seed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the seed
seedCompleteBoutique()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
  });
