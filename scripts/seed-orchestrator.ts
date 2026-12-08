/**
 * 🛍️ SEED EXECUTION ORCHESTRATOR
 * Exécute les 4 phases du seed complet de la boutique
 */

import { execSync } from 'child_process';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface PhaseResult {
  name: string;
  status: 'success' | 'failed' | 'skipped';
  duration: number;
  message: string;
}

const results: PhaseResult[] = [];

function log(message: string, type: 'info' | 'success' | 'error' | 'warning' = 'info') {
  const icons = {
    info: '📋',
    success: '✅',
    error: '❌',
    warning: '⚠️ ',
  };
  console.log(`${icons[type]} ${message}`);
}

function logSection(title: string) {
  console.log('\n' + '='.repeat(70));
  console.log(`${title}`);
  console.log('='.repeat(70) + '\n');
}

async function executePhase(
  name: string,
  command: string,
  skipCondition?: () => Promise<boolean>
): Promise<PhaseResult> {
  const startTime = Date.now();

  try {
    // Check skip condition
    if (skipCondition) {
      const shouldSkip = await skipCondition();
      if (shouldSkip) {
        const duration = Date.now() - startTime;
        log(`${name} - IGNORÉE (déjà exécutée)`, 'warning');
        return {
          name,
          status: 'skipped',
          duration,
          message: 'Condition de skip remplie',
        };
      }
    }

    log(`${name} - Exécution...`, 'info');

    execSync(command, {
      stdio: 'inherit',
      cwd: process.cwd(),
    });

    const duration = Date.now() - startTime;
    log(`${name} - Réussie (${(duration / 1000).toFixed(1)}s)`, 'success');

    return {
      name,
      status: 'success',
      duration,
      message: 'Exécutée avec succès',
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    log(`${name} - Échouée`, 'error');
    return {
      name,
      status: 'failed',
      duration,
      message: error instanceof Error ? error.message : 'Erreur inconnue',
    };
  }
}

async function main() {
  logSection('🛍️  ORCHESTRATEUR DE SEED - BOUTIQUE EPI/EPC 2026');

  // Pre-flight checks
  logSection('Phase 0: Pré-vérifications');

  try {
    log('Vérification de la connexion BD...', 'info');
    await prisma.$queryRaw`SELECT 1`;
    log('Connexion à la base de données réussie', 'success');

    const categoryCount = await prisma.productCategory.count();
    const productCount = await prisma.product.count();

    log(`État actuel: ${categoryCount} catégories, ${productCount} produits`, 'info');

    if (categoryCount === 0) {
      log('Les catégories doivent être créées en Phase 2', 'warning');
    }
  } catch (error) {
    log('Erreur de connexion à la base de données', 'error');
    process.exit(1);
  }

  // Phase 1: Generate Prisma Client
  logSection('Phase 1: Génération du Client Prisma');
  results.push(
    await executePhase(
      'Génération Prisma Client',
      'npm run db:generate'
    )
  );

  // Phase 2: Seed Categories
  logSection('Phase 2: Création des 12 Catégories');
  results.push(
    await executePhase(
      'Seed des Catégories',
      'npm run boutique:seed-2026',
      async () => {
        // Skip if categories already exist
        const count = await prisma.productCategory.count();
        return count >= 12;
      }
    )
  );

  // Phase 3: Seed Products with Pricing and Inventory
  logSection('Phase 3: SEED COMPLET - Produits (1500+) avec Pricing et Stocks');
  results.push(
    await executePhase(
      'Seed Complet des Produits',
      'npm run boutique:seed-complete'
    )
  );

  // Phase 4: Post-seed verification
  logSection('Phase 4: Vérification Post-Seed');

  try {
    log('Récupération des statistiques finales...', 'info');

    const finalCategoryCount = await prisma.productCategory.count();
    const finalProductCount = await prisma.product.count();

    const categoryStats = await prisma.productCategory.findMany({
      select: {
        titleFr: true,
        _count: { select: { products: true } },
      },
      orderBy: { order: 'asc' }
    });

    const productStats = await prisma.product.aggregate({
      _avg: { price: true, stock: true },
      _sum: { stock: true, price: true },
      _count: true,
    });

    log(`Catégories: ${finalCategoryCount}`, 'success');
    log(`Produits: ${finalProductCount}`, 'success');

    console.log('\n📊 Statistiques des produits:');
    console.log(`   • Nombre total: ${productStats._count}`);
    console.log(`   • Prix moyen: ${productStats._avg.price?.toFixed(2)} DH`);
    console.log(`   • Stock moyen: ${Math.round(productStats._avg.stock || 0)} unités`);
    console.log(`   • Stock total: ${productStats._sum.stock || 0} unités`);
    console.log(`   • Valeur totale: ${(Number(productStats._sum.price || 0) * Number(productStats._sum.stock || 0)).toFixed(0)} DH`);

    console.log('\n📦 Distribution par catégorie:');
    for (const cat of categoryStats) {
      const percent = ((cat._count.products / finalProductCount) * 100).toFixed(1);
      console.log(`   • ${cat.titleFr.padEnd(35)} ${cat._count.products} produits (${percent}%)`);
    }

    results.push({
      name: 'Vérification Post-Seed',
      status: 'success',
      duration: 0,
      message: `${finalProductCount} produits créés avec succès`,
    });
  } catch (error) {
    log('Erreur lors de la vérification', 'error');
    results.push({
      name: 'Vérification Post-Seed',
      status: 'failed',
      duration: 0,
      message: error instanceof Error ? error.message : 'Erreur',
    });
  }

  // Final Summary
  logSection('📊 RÉSUMÉ D\'EXÉCUTION');

  const totalDuration = results.reduce((sum, r) => sum + r.duration, 0);
  const successCount = results.filter(r => r.status === 'success').length;
  const failedCount = results.filter(r => r.status === 'failed').length;
  const skippedCount = results.filter(r => r.status === 'skipped').length;

  console.log('Phase'.padEnd(35) + ' Status'.padEnd(15) + ' Durée');
  console.log('-'.repeat(70));

  for (const result of results) {
    const statusIcon = {
      success: '✅',
      failed: '❌',
      skipped: '⏭️ ',
    }[result.status];

    const duration = `${(result.duration / 1000).toFixed(1)}s`;
    console.log(
      `${result.name.padEnd(35)} ${statusIcon} ${result.status.padEnd(10)} ${duration}`
    );
  }

  console.log('-'.repeat(70));
  console.log(`Durée totale: ${(totalDuration / 1000).toFixed(1)}s`);
  console.log();

  if (failedCount === 0) {
    logSection('🎉 SEED COMPLET RÉUSSI!');

    console.log('✅ Résumé:');
    console.log(`   • Phases réussies: ${successCount}`);
    console.log(`   • Phases ignorées: ${skippedCount}`);
    console.log(`   • Phases échouées: ${failedCount}`);
    console.log();

    console.log('🚀 Prochaines étapes:');
    console.log('   1. npm run dev              # Démarrer le serveur');
    console.log('   2. http://localhost:3000/admin/boutique/products');
    console.log('   3. Vérifier les produits avec pricing');
    console.log();

    console.log('📚 Documentation:');
    console.log('   • DOCS/CATALOG_SEEDING.md');
    console.log('   • SEED_EXECUTION_GUIDE.md');
    console.log();

  } else {
    logSection('❌ SEED ÉCHOUÉ');
    console.log(`${failedCount} phases ont échoué:`);
    for (const result of results.filter(r => r.status === 'failed')) {
      console.log(`   • ${result.name}: ${result.message}`);
    }
    process.exit(1);
  }
}

main()
  .finally(() => {
    prisma.$disconnect();
  });
