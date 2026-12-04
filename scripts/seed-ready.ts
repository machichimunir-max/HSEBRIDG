/**
 * 🎯 SEED EXECUTION - PRODUCTION DATABASE
 * Exécution du seed complet sur la base de données Supabase
 *
 * Instructions:
 * 1. npx tsx scripts/seed-orchestrator.ts
 *
 * Ou étape par étape:
 * 1. npm run db:generate
 * 2. npm run boutique:seed-2026
 * 3. npm run boutique:seed-complete
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('\n╔════════════════════════════════════════════════════════════════╗');
  console.log('║   🛍️  SEED EXÉCUTION - BASE DE DONNÉES PRODUCTION              ║');
  console.log('╚════════════════════════════════════════════════════════════════╝\n');

  // Test connection
  console.log('🔗 Test de connexion à la base de données...');
  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log('✅ Connexion réussie\n');
  } catch (error) {
    console.error('❌ Erreur de connexion:', error);
    process.exit(1);
  }

  // Show current state
  console.log('📊 État actuel:');
  const categoryCount = await prisma.productCategory.count();
  const productCount = await prisma.product.count();

  console.log(`   • Catégories: ${categoryCount}`);
  console.log(`   • Produits: ${productCount}\n`);

  if (categoryCount === 0) {
    console.log('⚠️  Les catégories ne sont pas créées');
    console.log('📝 Exécutez d\'abord: npm run boutique:seed-2026\n');
  }

  console.log('════════════════════════════════════════════════════════════════');
  console.log('✨ Seed prêt à s\'exécuter!');
  console.log('════════════════════════════════════════════════════════════════\n');

  console.log('📋 Commandes à exécuter:\n');
  console.log('   1️⃣  npm run db:generate');
  console.log('   2️⃣  npm run boutique:seed-2026');
  console.log('   3️⃣  npm run boutique:seed-complete\n');

  console.log('🚀 Ou tout d\'un coup:\n');
  console.log('   npm run db:generate && npm run boutique:seed-2026 && npm run boutique:seed-complete\n');

  await prisma.$disconnect();
}

main();
