/**
 * 🖼️ CORRECTION DES CHEMINS D'IMAGES
 * Corrige les chemins des images en base de données
 *
 * Problème: Les images pointent vers "/images/produits/..."
 * Solution: Changer vers "/public/images/produits/..." ou créer un service de délivrance statique
 */

import { PrismaClient } from '@prisma/client';
import fs from 'fs/promises';
import path from 'path';

const prisma = new PrismaClient();

async function fixImagePaths() {
  try {
    console.log('\n' + '='.repeat(70));
    console.log('🖼️  CORRECTION DES CHEMINS D\'IMAGES');
    console.log('='.repeat(70) + '\n');

    // Get all products with images
    console.log('📥 Récupération des produits avec images...');
    const products = await prisma.product.findMany({
      where: {
        NOT: {
          images: {
            equals: [],
          },
        },
      },
      select: {
        id: true,
        slug: true,
        titleFr: true,
        images: true,
      },
    });

    console.log(`✅ ${products.length} produits avec images trouvés\n`);

    // Check which image files actually exist
    console.log('🔍 Vérification des fichiers d\'images...');
    const imagesDir = path.join(process.cwd(), 'public/images/produits');

    let existingFiles = new Set<string>();
    try {
      const files = await fs.readdir(imagesDir);
      existingFiles = new Set(files);
      console.log(`✅ ${files.length} fichiers image trouvés en /public/images/produits/\n`);
    } catch (error) {
      console.error('❌ Impossible de lire le répertoire des images');
      process.exit(1);
    }

    // Fix image paths
    console.log('🔧 Correction des chemins d\'images...');
    console.log('-'.repeat(70));

    let updated = 0;
    let skipped = 0;
    const issues: string[] = [];

    for (const product of products) {
      const fixedImages: string[] = [];
      let changed = false;

      for (const imagePath of product.images) {
        // Extract filename from path
        let filename = imagePath.split('/').pop();

        if (!filename) {
          skipped++;
          issues.push(`${product.slug}: Impossible d'extraire le nom du fichier de "${imagePath}"`);
          continue;
        }

        // Check if file exists
        if (!existingFiles.has(filename)) {
          skipped++;
          issues.push(`${product.slug}: Fichier "${filename}" non trouvé`);
          continue;
        }

        // Create correct path: /images/produits/filename.ext
        const correctPath = `/images/produits/${filename}`;

        if (imagePath !== correctPath) {
          changed = true;
        }

        fixedImages.push(correctPath);
      }

      // Update if paths changed
      if (changed && fixedImages.length > 0) {
        await prisma.product.update({
          where: { id: product.id },
          data: { images: fixedImages },
        });
        updated++;
        console.log(`✓ ${product.slug}: ${fixedImages.length} image(s) corrigée(s)`);
      }
    }

    console.log('-'.repeat(70) + '\n');

    console.log('✅ Résumé:');
    console.log(`   • Produits mis à jour: ${updated}`);
    console.log(`   • Images ignorées: ${skipped}`);
    console.log(`   • Produits sans modification: ${products.length - updated - skipped}\n`);

    if (issues.length > 0) {
      console.log('⚠️  Problèmes trouvés:');
      issues.slice(0, 5).forEach(issue => {
        console.log(`   • ${issue}`);
      });
      if (issues.length > 5) {
        console.log(`   • ... et ${issues.length - 5} autres problèmes\n`);
      }
    }

    // Sample product to verify
    console.log('📊 Vérification d\'un produit:');
    const sample = await prisma.product.findFirst({
      where: {
        NOT: {
          images: {
            equals: [],
          },
        },
      },
      select: {
        titleFr: true,
        images: true,
      },
    });

    if (sample) {
      console.log(`   Produit: ${sample.titleFr}`);
      console.log(`   Images: ${sample.images.join(', ')}\n`);
    }

    console.log('='.repeat(70));
    console.log('✅ CORRECTION TERMINÉE');
    console.log('='.repeat(70) + '\n');

  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

fixImagePaths();
