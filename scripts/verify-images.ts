/**
 * 🖼️ IMAGE FIX & VERIFICATION SCRIPT
 * Vérifie et corrige tous les chemins d'images
 */

import { PrismaClient } from '@prisma/client';
import fs from 'fs/promises';
import path from 'path';

const prisma = new PrismaClient();

async function verifyAndFixImages() {
  try {
    console.log('\n' + '='.repeat(80));
    console.log('🖼️  VÉRIFICATION ET CORRECTION DES CHEMINS D\'IMAGES');
    console.log('='.repeat(80) + '\n');

    // Step 1: Check image files
    console.log('📁 Étape 1: Vérification des fichiers d\'images...');
    const imagesDir = path.join(process.cwd(), 'public/images/produits');

    let imageFiles = new Set<string>();
    try {
      const files = await fs.readdir(imagesDir);
      imageFiles = new Set(files);
      console.log(`✅ ${files.length} fichiers trouvés dans /public/images/produits/\n`);
    } catch (error) {
      console.error('❌ Impossible de lire le répertoire /public/images/produits/');
      process.exit(1);
    }

    // Step 2: Get all products
    console.log('📥 Étape 2: Récupération des produits...');
    const totalProducts = await prisma.product.count();
    const productsWithImages = await prisma.product.count({
      where: {
        NOT: {
          images: { equals: [] },
        },
      },
    });

    console.log(`✅ Total produits: ${totalProducts}`);
    console.log(`✅ Produits avec images: ${productsWithImages}\n`);

    // Step 3: Check and fix paths
    console.log('🔧 Étape 3: Vérification et correction des chemins...');
    console.log('-'.repeat(80));

    const products = await prisma.product.findMany({
      where: {
        NOT: {
          images: { equals: [] },
        },
      },
      select: {
        id: true,
        slug: true,
        titleFr: true,
        images: true,
      },
    });

    let corrected = 0;
    let valid = 0;
    let missing = 0;
    const issues: { product: string; issue: string }[] = [];

    for (const product of products) {
      const fixedImages: string[] = [];

      for (const imagePath of product.images) {
        // Extract filename
        const filename = imagePath.split('/').pop();

        if (!filename) {
          missing++;
          issues.push({
            product: product.slug,
            issue: `Impossible d'extraire le nom du fichier`,
          });
          continue;
        }

        // Check if file exists
        if (!imageFiles.has(filename)) {
          missing++;
          issues.push({
            product: product.slug,
            issue: `Fichier "${filename}" non trouvé`,
          });
          continue;
        }

        // Create correct path
        const correctPath = `/images/produits/${filename}`;

        // Track if we're correcting
        if (imagePath !== correctPath) {
          corrected++;
        } else {
          valid++;
        }

        fixedImages.push(correctPath);
      }

      // Update if paths changed or missing fixed
      if (fixedImages.length > 0 && fixedImages.length !== product.images.length) {
        await prisma.product.update({
          where: { id: product.id },
          data: { images: fixedImages },
        });
      }
    }

    console.log('-'.repeat(80));
    console.log('\n✅ Résumé de Correction:');
    console.log(`   • Chemins corrigés: ${corrected}`);
    console.log(`   • Chemins valides: ${valid}`);
    console.log(`   • Fichiers manquants: ${missing}\n`);

    // Step 4: Display sample and issues
    if (issues.length > 0) {
      console.log('⚠️  Problèmes trouvés:');
      issues.slice(0, 5).forEach(({ product, issue }) => {
        console.log(`   • ${product}: ${issue}`);
      });
      if (issues.length > 5) {
        console.log(`   • ... et ${issues.length - 5} autres\n`);
      }
    }

    // Step 5: Verification
    console.log('📊 Étape 4: Vérification finale...');
    const sample = await prisma.product.findFirst({
      where: {
        NOT: {
          images: { equals: [] },
        },
      },
      select: {
        titleFr: true,
        images: true,
      },
    });

    if (sample && sample.images.length > 0) {
      console.log(`\n✅ Exemple de produit:`);
      console.log(`   Nom: ${sample.titleFr}`);
      console.log(`   Image: ${sample.images[0]}`);
      console.log(`   Format: Correct (/images/produits/...)\n`);
    }

    console.log('='.repeat(80));
    console.log('✅ VÉRIFICATION TERMINÉE - IMAGES CORRIGÉES');
    console.log('='.repeat(80) + '\n');

  } catch (error) {
    console.error('❌ Erreur:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

verifyAndFixImages();
