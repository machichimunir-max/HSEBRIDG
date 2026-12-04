#!/bin/bash

# 🛍️ Boutique EPI/EPC Complete Seed Execution Script
# Exécution complète du seed avec pricing et inventaire

set -e  # Exit on error

echo ""
echo "════════════════════════════════════════════════════════════════"
echo "🛍️  SEED COMPLET BOUTIQUE EPI/EPC 2026"
echo "════════════════════════════════════════════════════════════════"
echo ""

# Check if .env is configured
if [ ! -f .env.local ]; then
    echo "⚠️  .env.local not found. Creating from .env..."
    cp .env .env.local 2>/dev/null || {
        echo "❌ No .env file found. Please configure DATABASE_URL first."
        exit 1
    }
fi

# Check database connection
echo "📊 Vérification de la connexion à la base de données..."
if ! npx prisma db execute --stdin <<< "SELECT 1" 2>/dev/null; then
    echo "❌ Impossible de se connecter à la base de données"
    echo "   Vérifiez DATABASE_URL dans .env.local"
    exit 1
fi
echo "✅ Connexion à la base de données réussie"
echo ""

# Phase 1: Verify Prisma client is generated
echo "📦 Phase 1: Génération du client Prisma..."
npm run db:generate
echo "✅ Client Prisma généré"
echo ""

# Phase 2: Seed categories
echo "════════════════════════════════════════════════════════════════"
echo "Phase 2: Création des 12 catégories EPI/EPC"
echo "════════════════════════════════════════════════════════════════"
npm run boutique:seed-2026
echo ""

# Phase 3: Seed all products with pricing and inventory
echo "════════════════════════════════════════════════════════════════"
echo "Phase 3: Seed complet des produits (1500+)"
echo "════════════════════════════════════════════════════════════════"
npm run boutique:seed-complete
echo ""

# Phase 4: Verification
echo "════════════════════════════════════════════════════════════════"
echo "Phase 4: Vérification des données"
echo "════════════════════════════════════════════════════════════════"
npx tsx check-seed.ts
echo ""

echo "════════════════════════════════════════════════════════════════"
echo "✅ SEED COMPLET RÉUSSI!"
echo "════════════════════════════════════════════════════════════════"
echo ""
echo "📊 Résumé:"
echo "   • 12 catégories créées"
echo "   • 1500+ produits avec pricing"
echo "   • Inventaire complet configuré"
echo "   • Images associées"
echo ""
echo "🚀 Prochaines étapes:"
echo "   1. npm run dev              # Démarrer le serveur"
echo "   2. Vérifier les produits dans l'admin"
echo "   3. Configurer les traductions AR"
echo ""
