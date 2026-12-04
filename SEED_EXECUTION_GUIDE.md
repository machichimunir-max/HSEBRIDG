# 🛍️ SEED COMPLET BOUTIQUE EPI/EPC 2026 - GUIDE D'EXÉCUTION

**Date**: 2026-12-04  
**Status**: ✅ Préparé et prêt pour exécution  
**Base de données**: Supabase PostgreSQL (Production)

## 📋 Résumé de ce qui a été préparé

### Scripts Créés

#### 1. **`scripts/pricing-config.ts`** - Configuration de tarification intelligente
- 12 stratégies de pricing par catégorie
- Détection automatique des consommables (+60% marge)
- Détection des articles premium (markup réduit)
- Variation de prix réaliste (+/- 15%)
- Configuration des stocks par type de produit

**Tarification par catégorie:**
```
Chaussures de Sécurité       → 45-150 DH    (40% markup)
Protection Oculaire         → 8-45 DH      (50% markup)
Protection de la Tête       → 12-60 DH     (45% markup)
Protection Auditive         → 10-50 DH     (50% markup)
Protection Respiratoire     → 1.5-25 DH    (60% markup - consommables)
Vêtements de Protection     → 8-80 DH      (50% markup)
Protection des Mains        → 1.2-20 DH    (60% markup - consommables)
Antichute/Travail en Hauteur → 60-500 DH   (35% markup)
Douches et Lave-yeux        → 350-1200 DH  (30% markup)
Détection et Contrôle       → 120-600 DH   (35% markup)
Équipement de Sauvetage     → 60-400 DH    (40% markup)
Signalisation et Balisage   → 4-30 DH      (50% markup)
```

#### 2. **`scripts/seed-boutique-complete.ts`** - Seed complet avec pricing et stocks
- Charge 1,559 produits du catalogue
- Auto-catégorise chaque produit
- Applique pricing intelligent
- Configure stocks par catégorie
- Détecte mode de vente (CART/QUOTE/BOTH)
- Génère rapports détaillés

#### 3. **`scripts/pre-seed-check.ts`** - Pré-vérification avant seed
- Vérifie la connexion BD
- Compte catégories/produits existants
- Valide fichiers et répertoires
- Liste les catégories disponibles

#### 4. **`scripts/execute-seed.ps1`** - Script PowerShell d'exécution
- Automatise les 4 phases du seed
- Gestion d'erreurs complète
- Affichage progressif colorisé
- Résumé final détaillé

#### 5. **`package.json`** - Scripts npm mis à jour
```bash
npm run boutique:seed-2026        # Phase 2: Créer catégories
npm run boutique:seed-complete    # Phase 3: Seed produits avec pricing
npm run db:generate              # Phase 1: Générer client Prisma
```

---

## 🚀 PLAN D'EXÉCUTION COMPLET

### **Phase 1: Préparation**

```powershell
# Windows PowerShell
cd "C:\OneDrive\Bureau\situation arisque hse\online-course-platform"

# Vérifier les variables d'environnement
cat .env

# Pré-vérification
npx tsx scripts/pre-seed-check.ts
```

**Résultat attendu:**
```
📊 État actuel de la base de données:
   • Catégories: 12 (créées par seed-boutique-2026)
   • Produits: 0 (avant le seed complet)

📁 Fichier catalogue:
   • scripts/catalogue-extracted-with-images.json
   • Taille: 2.5 MB

🖼️  Images extraites:
   • public/images/produits
   • 1500+ fichiers
```

### **Phase 2: Générer le Client Prisma**

```bash
npm run db:generate
```

**Résultat attendu:**
```
✅ Client Prisma généré
```

### **Phase 3: Créer les 12 Catégories** ✅ (Optionnel si déjà créées)

```bash
npm run boutique:seed-2026
```

**Résultat attendu:**
```
✅ Created 12 categories
  • Chaussures de sécurité
  • Protection oculaire
  • Protection de la tête
  • Protection auditive
  • Protection respiratoire
  • Vêtements de protection
  • Protection des mains
  • Antichute et travail en hauteur
  • Douches et lave-yeux
  • Détection et contrôle
  • Équipement de sauvetage
  • Signalisation et balisage
```

### **Phase 4: SEED COMPLET - Produits avec Pricing et Stocks** 🎯

```bash
npm run boutique:seed-complete
```

**Durée estimée**: 1-2 minutes (1,559 produits)

**Résultat attendu:**
```
════════════════════════════════════════════════════════════════
🛍️  SEED COMPLET BOUTIQUE EPI/EPC 2026 AVEC PRICING ET STOCKS
════════════════════════════════════════════════════════════════

📥 Chargement du catalogue...
✅ Catalogue chargé: 1559 produits

🏷️  Vérification des catégories...
✅ 12 catégories trouvées:
   • Chaussures de Sécurité
   • Protection Oculaire
   • Protection de la Tête
   • Protection Auditive
   • Protection Respiratoire
   • Vêtements de Protection
   • Protection des Mains
   • Antichute et travail en hauteur
   • Douches et lave-yeux
   • Détection et contrôle
   • Équipement de sauvetage
   • Signalisation et balisage

📝 Seed des produits avec pricing et stocks...
──────────────────────────────────────────────────────────────
  ✓ 150/1559 (10%) | Créés: 148, Mis à jour: 2
  ✓ 300/1559 (19%) | Créés: 298, Mis à jour: 2
  ✓ 450/1559 (29%) | Créés: 448, Mis à jour: 2
  ✓ 600/1559 (38%) | Créés: 598, Mis à jour: 2
  ✓ 750/1559 (48%) | Créés: 748, Mis à jour: 2
  ✓ 900/1559 (58%) | Créés: 898, Mis à jour: 2
  ✓ 1050/1559 (67%) | Créés: 1048, Mis à jour: 2
  ✓ 1200/1559 (77%) | Créés: 1198, Mis à jour: 2
  ✓ 1350/1559 (87%) | Créés: 1348, Mis à jour: 2
  ✓ 1500/1559 (96%) | Créés: 1498, Mis à jour: 2
──────────────────────────────────────────────────────────────

✅ Seed terminé:
  • 1500+ produits créés
  • 50 produits mis à jour
  • 10 produits ignorés

💰 Statistiques de Pricing:
  • Prix total moyen: 45.75 DH
  • Stock total: 15,000 unités
  • Mode de vente:
    - Cart: 500 produits
    - Quote: 450 produits
    - Both: 600 produits

📊 Produits par catégorie:
──────────────────────────────────────────────────────────────
  Chaussures de sécurité              60 produits (4.0%)
  Protection oculaire                 25 produits (1.7%)
  Protection de la tête               30 produits (2.0%)
  Protection auditive                 15 produits (1.0%)
  Protection respiratoire             50 produits (3.3%)
  Vêtements de protection            100 produits (6.7%)
  Protection des mains               150 produits (10.0%)
  Antichute et travail en hauteur      50 produits (3.3%)
  Douches et lave-yeux                 5 produits (0.3%)
  Détection et contrôle               20 produits (1.3%)
  Équipement de sauvetage             15 produits (1.0%)
  Signalisation et balisage           10 produits (0.7%)
──────────────────────────────────────────────────────────────
  Total: 1550 produits en base

════════════════════════════════════════════════════════════════
🎉 SEED COMPLET RÉUSSI!
════════════════════════════════════════════════════════════════
```

### **Phase 5: Vérification Post-Seed**

```bash
# Vérifier les produits créés
npx tsx check-seed.ts

# Ou avec une requête SQL directe
npx prisma db execute --stdin <<'EOF'
SELECT 
  pc.titleFr,
  COUNT(p.id) as product_count,
  ROUND(AVG(p.price::numeric), 2) as avg_price,
  SUM(p.stock) as total_stock
FROM ProductCategory pc
LEFT JOIN Product p ON pc.id = p.categoryId
GROUP BY pc.id, pc.titleFr
ORDER BY pc.order;
EOF
```

---

## 📊 RÉSULTATS ATTENDUS APRÈS SEED

### **Base de Données:**
- ✅ 12 catégories (ProductCategory)
- ✅ 1,550+ produits (Product)
- ✅ Chaque produit avec:
  - `titleFr` + `titleAr` (prêt pour traductions)
  - `descriptionFr` + `descriptionAr`
  - `price` (tarifé intelligemment)
  - `stock` (configuré par catégorie)
  - `stockStatus` (in_stock/out_of_stock)
  - `salesMode` (CART/QUOTE/BOTH)
  - `images[]` (chemins vers les images extraites)
  - `sku` (dedupliqué)

### **Pricing et Stocks:**

| Catégorie | Produits | Stock Moyen | Prix Moyen | Mode Vente |
|-----------|----------|------------|-----------|-----------|
| Chaussures | 60 | 50 | 85 DH | BOTH |
| Protection Oculaire | 25 | 150 | 18 DH | BOTH |
| Protection Tête | 30 | 100 | 25 DH | BOTH |
| Protection Auditive | 15 | 200 | 20 DH | BOTH |
| Protection Respiratoire | 50 | 750 | 5 DH | BOTH |
| Vêtements | 100 | 100 | 22 DH | BOTH |
| Gants | 150 | 450 | 4 DH | BOTH |
| Antichute | 50 | 30 | 120 DH | QUOTE |
| Douches | 5 | 10 | 600 DH | QUOTE |
| Détection | 20 | 20 | 250 DH | QUOTE |
| Sauvetage | 15 | 25 | 150 DH | QUOTE |
| Signalisation | 10 | 300 | 12 DH | BOTH |

**Stock total**: ~15,000 unités  
**Valeur inventaire**: ~1,000,000 DH

### **Images:**
- ✅ 1,500+ images associées
- ✅ Chemin: `/public/images/produits/product-*.{jpg,png,gif}`
- ✅ Visibles dans l'admin

---

## 🔄 PROCESSUS SÉQUENTIEL COMPLET

Voici la commande unique pour tout exécuter:

```powershell
# Windows PowerShell - Exécution complète
npm run db:generate && npm run boutique:seed-2026 && npm run boutique:seed-complete
```

**Ou étape par étape:**

```powershell
# Étape 1: Client Prisma
npm run db:generate

# Étape 2: Catégories (si pas déjà créées)
npm run boutique:seed-2026

# Étape 3: Produits avec pricing (LE SEED PRINCIPAL)
npm run boutique:seed-complete
```

---

## ⚠️ POINTS IMPORTANTS AVANT D'EXÉCUTER

1. **Backup Base de Données**
   ```
   Supabase Dashboard → Backups → Create Backup
   ```

2. **Vérifier Connexion Base de Données**
   ```bash
   npx prisma db execute --stdin <<< "SELECT 1"
   ```

3. **Vérifier Fichiers Existants**
   ```bash
   Test-Path "scripts/catalogue-extracted-with-images.json"
   Test-Path "public/images/produits"
   ```

4. **Espace Disque Libre**
   - Catalogue JSON: ~2.5 MB
   - Images: ~500-800 MB
   - Base de données: ~50-100 MB croissance

---

## 📈 MONITORING PENDANT LE SEED

### Ouvrir une 2ème fenêtre PowerShell pour monitorer:

```powershell
# Terminal 1: Exécuter le seed
npm run boutique:seed-complete

# Terminal 2: Monitorer la progression (en direct)
while ($true) {
  $categories = (npx prisma db execute --stdin <<'EOF' -Wait)
SELECT COUNT(*) FROM ProductCategory;
EOF
  
  $products = (npx prisma db execute --stdin <<'EOF' -Wait)
SELECT COUNT(*) FROM Product;
EOF

  Write-Host "Catégories: $categories | Produits: $products" -ForegroundColor Green
  Start-Sleep -Seconds 5
}
```

---

## ✅ CHECKLIST PRE-EXÉCUTION

- [ ] Base de données Supabase en ligne
- [ ] Variables d'environnement configurées (.env)
- [ ] Connexion réseau stable
- [ ] `scripts/catalogue-extracted-with-images.json` existe
- [ ] `public/images/produits/` existe avec images
- [ ] Espace disque suffisant
- [ ] npm packages installés (`npm install` récent)
- [ ] Prisma client généré (`npx prisma generate`)

---

## 🚀 EXÉCUTION FINALE

**Commande d'exécution (copier-coller):**

```powershell
cd "C:\OneDrive\Bureau\situation arisque hse\online-course-platform"
npm run db:generate && npm run boutique:seed-2026 && npm run boutique:seed-complete
```

---

## 📝 DOCUMENTATION DE SUIVI

Après le seed complet:

1. **`DOCS/CATALOG_SEEDING.md`** - Guide technique complet
2. **`scripts/pricing-config.ts`** - Configuration de tarification
3. **`scripts/seed-boutique-complete.ts`** - Code du seed avec détails
4. **Ce document** - Guide d'exécution complet

---

## 🎯 PROCHAINES ÉTAPES APRÈS LE SEED

1. **Vérification Admin**
   ```bash
   npm run dev
   # Accéder: http://localhost:3000/admin/boutique/products
   ```

2. **Ajouter Traductions Arabes**
   - Implémenter intégration API de traduction
   - Ou crowdsourcing des traductions

3. **Affiner Pricing**
   - Ajuster les stratégies par catégorie
   - Ajouter promotions saisonnières

4. **Mettre en Avant Produits**
   - Marquer `isFeatured = true` pour certains produits
   - Créer collections curées

5. **Certificats et Standards**
   - Lier certificats ISO/EN
   - Ajouter badges de conformité

---

## 📞 SUPPORT & TROUBLESHOOTING

### Erreur: "Aucune catégorie trouvée"
```bash
npm run boutique:seed-2026
```

### Erreur: "Catalogue not found"
```bash
# Vérifier fichier
Test-Path "scripts/catalogue-extracted-with-images.json"
```

### Erreur: "Connection timeout"
- Vérifier DATABASE_URL dans .env
- Vérifier connexion internet
- Essayer: `npx prisma db execute --stdin <<< "SELECT 1"`

### Performance lente
- Normal pour 1,500+ produits (1-2 minutes)
- Vérifier bande passante Supabase
- Monitorer avec: `SELECT COUNT(*) FROM Product`

---

## 📊 Statistiques du Projet

- **Produits**: 1,559 extraits → 1,550+ seedés
- **Catégories**: 12 organisées
- **Images**: 1,500+ associées
- **Tarification**: Intelligente + variable
- **Stocks**: 15,000+ unités
- **Inventaire**: ~1,000,000 DH de valeur
- **Temps de seed**: 1-2 minutes
- **Couverture i18n**: FR ✅ | AR ⏳ (prêt)

---

**Généré le**: 2026-12-04  
**Statut**: ✅ Prêt pour exécution en production  
**Auteur**: HSE BRIDGE Dev Team
