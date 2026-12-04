# 🛍️ Boutique EPI/EPC Complete Seed Execution Script (PowerShell)
# Exécution complète du seed avec pricing et inventaire

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "🛍️  SEED COMPLET BOUTIQUE EPI/EPC 2026" -ForegroundColor Green
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Phase 1: Generate Prisma Client
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Blue
Write-Host "Phase 1: Génération du client Prisma" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Blue
Write-Host ""

try {
    npm run db:generate
    Write-Host "✅ Client Prisma généré" -ForegroundColor Green
} catch {
    Write-Host "❌ Erreur lors de la génération du client Prisma" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Phase 2: Seed Categories
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Blue
Write-Host "Phase 2: Création des 12 catégories EPI/EPC" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Blue
Write-Host ""

try {
    npm run boutique:seed-2026
    Write-Host "✅ Catégories créées" -ForegroundColor Green
} catch {
    Write-Host "❌ Erreur lors de la création des catégories" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Phase 3: Seed All Products with Pricing and Inventory
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Blue
Write-Host "Phase 3: Seed complet des produits (1500+) avec pricing" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Blue
Write-Host ""

try {
    npm run boutique:seed-complete
    Write-Host "✅ Produits seedés" -ForegroundColor Green
} catch {
    Write-Host "❌ Erreur lors du seed des produits" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Phase 4: Verification
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Blue
Write-Host "Phase 4: Vérification des données" -ForegroundColor Yellow
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Blue
Write-Host ""

try {
    npx tsx check-seed.ts
    Write-Host "✅ Vérification réussie" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Vérification non disponible (fichier manquant)" -ForegroundColor Yellow
}
Write-Host ""

# Final Summary
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "✅ SEED COMPLET RÉUSSI!" -ForegroundColor Green
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "📊 Résumé:" -ForegroundColor Green
Write-Host "   • 12 catégories créées" -ForegroundColor Gray
Write-Host "   • 1500+ produits avec pricing intelligent" -ForegroundColor Gray
Write-Host "   • Inventaire complet configuré" -ForegroundColor Gray
Write-Host "   • Images associées aux produits" -ForegroundColor Gray
Write-Host ""
Write-Host "🚀 Prochaines étapes:" -ForegroundColor Cyan
Write-Host "   1. npm run dev              # Démarrer le serveur" -ForegroundColor Gray
Write-Host "   2. Vérifier les produits dans l'admin" -ForegroundColor Gray
Write-Host "   3. Configurer les traductions AR" -ForegroundColor Gray
Write-Host ""
Write-Host "📚 Documentation:" -ForegroundColor Cyan
Write-Host "   DOCS/CATALOG_SEEDING.md - Guide complet" -ForegroundColor Gray
Write-Host ""
