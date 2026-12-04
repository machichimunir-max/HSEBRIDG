import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('\n' + '='.repeat(70));
    console.log('🔍 PRÉ-VÉRIFICATION AVANT SEED');
    console.log('='.repeat(70) + '\n');

    // Check database connection
    console.log('📊 Vérification de la connexion...');
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Connexion réussie\n');

    // Count existing data
    console.log('📈 État actuel de la base de données:');
    const categoryCount = await prisma.productCategory.count();
    const productCount = await prisma.product.count();

    console.log(`   • Catégories: ${categoryCount}`);
    console.log(`   • Produits: ${productCount}\n`);

    if (categoryCount === 0) {
      console.log('⚠️  Aucune catégorie trouvée!');
      console.log('   Vous devez d\'abord exécuter: npm run boutique:seed-2026\n');
      process.exit(1);
    }

    // Check catalog file
    const fs = await import('fs/promises');
    const path = await import('path');
    const catalogPath = path.join(
      process.cwd(),
      'scripts/catalogue-extracted-with-images.json'
    );

    try {
      const stats = await fs.stat(catalogPath);
      const size = (stats.size / 1024 / 1024).toFixed(2);
      console.log(`📁 Fichier catalogue:`);
      console.log(`   • ${catalogPath}`);
      console.log(`   • Taille: ${size} MB\n`);
    } catch (error) {
      console.log('❌ Fichier catalogue non trouvé!\n');
      process.exit(1);
    }

    // Check images directory
    const imagesDir = path.join(process.cwd(), 'public/images/produits');
    try {
      const files = await fs.readdir(imagesDir);
      console.log(`🖼️  Images extraites:`);
      console.log(`   • ${imagesDir}`);
      console.log(`   • ${files.length} fichiers\n`);
    } catch (error) {
      console.log('⚠️  Répertoire images non trouvé\n');
    }

    // List categories
    console.log('🏷️  Catégories disponibles:');
    const categories = await prisma.productCategory.findMany({
      orderBy: { order: 'asc' },
      select: { slug: true, titleFr: true }
    });

    for (const cat of categories) {
      console.log(`   • ${cat.titleFr} (${cat.slug})`);
    }
    console.log();

    console.log('='.repeat(70));
    console.log('✅ PRÉ-VÉRIFICATION RÉUSSIE');
    console.log('='.repeat(70));
    console.log('\n🚀 Prêt pour le seed. Exécutez: npm run boutique:seed-complete\n');

  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
