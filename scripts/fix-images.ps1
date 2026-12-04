# 🖼️ CORRECTION DES IMAGES - Script PowerShell
# Fix image paths in database and verify they load correctly

Write-Host ""
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "🖼️  CORRECTION DES CHEMINS D'IMAGES" -ForegroundColor Green
Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Step 1: Run verification and fix script
Write-Host "🔧 Exécution de la vérification et correction..." -ForegroundColor Yellow
Write-Host ""

try {
    npx tsx scripts/verify-images.ts
    Write-Host ""
    Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host "✅ CORRECTION TERMINÉE" -ForegroundColor Green
    Write-Host "════════════════════════════════════════════════════════════════" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "📋 Prochaines étapes:" -ForegroundColor Green
    Write-Host "   1. npm run dev" -ForegroundColor Gray
    Write-Host "   2. Vérifier les images sur http://localhost:3000/boutique" -ForegroundColor Gray
    Write-Host ""
} catch {
    Write-Host "❌ Erreur lors de la correction" -ForegroundColor Red
    exit 1
}
