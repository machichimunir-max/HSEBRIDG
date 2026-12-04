#!/bin/bash

# 🖼️ CORRECTION DES IMAGES - SCRIPT D'EXÉCUTION
# Fix image paths in database and verify they load correctly

set -e

echo ""
echo "════════════════════════════════════════════════════════════════"
echo "🖼️  CORRECTION DES CHEMINS D'IMAGES"
echo "════════════════════════════════════════════════════════════════"
echo ""

# Step 1: Show current state
echo "📊 État Actuel:"
npx prisma db execute --stdin <<'EOF'
SELECT
  COUNT(*) as total_products,
  COUNT(CASE WHEN images != '[]' THEN 1 END) as with_images,
  COUNT(CASE WHEN images = '[]' THEN 1 END) as without_images
FROM "Product";
EOF

echo ""
echo "════════════════════════════════════════════════════════════════"
echo "🔧 Exécution de la correction..."
echo "════════════════════════════════════════════════════════════════"
echo ""

# Step 2: Run verification and fix script
npx tsx scripts/verify-images.ts

echo ""
echo "════════════════════════════════════════════════════════════════"
echo "✅ CORRECTION TERMINÉE"
echo "════════════════════════════════════════════════════════════════"
echo ""
echo "📋 Prochaines étapes:"
echo "   1. npm run dev"
echo "   2. Vérifier les images sur http://localhost:3000/boutique"
echo ""
