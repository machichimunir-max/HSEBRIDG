# 🛍️ Boutique EPI/EPC Catalog Seeding Guide

## Overview

The HSE BRIDGE boutique catalog contains **1,500+ EPI/EPC products** organized into **12 categories**. The seeding process extracts product data from the Word catalog, processes images, and populates the database.

## 📋 Process Workflow

### Phase 1: Catalog Extraction (✅ Complete)
- **Script**: `scripts/extract-catalogue-with-images.ts`
- **Input**: `Catalogue_EPI_HSE_Bridge_2026.docx`
- **Output**: `scripts/catalogue-extracted-with-images.json` + `/public/images/produits/`
- **Status**: 1,559 products extracted with images

### Phase 2: Category Seeding (Ready)
- **Script**: `prisma/seed-boutique-2026.ts`
- **Creates**: 12 categories with FR/AR translations
- **Command**: `npm run boutique:seed-2026`
- **Data**: Categories with icons and descriptions

### Phase 3: Product Seeding (Ready)
- **Script**: `scripts/seed-catalog-products.ts`
- **Processes**: Extracted catalog JSON
- **Auto-categorizes**: Products based on keywords
- **Command**: `npm run boutique:seed-catalog`
- **Features**:
  - SKU deduplication
  - Image association
  - i18n support (FR/AR)
  - Batch processing

## 🗂️ Category Structure

| # | Slug | Français | العربية | Products |
|---|------|----------|---------|----------|
| 0 | `chaussures-securite` | Chaussures de sécurité | أحذية الأمان | 60+ |
| 1 | `protection-oculaire` | Protection oculaire | حماية العين | 25+ |
| 2 | `protection-tete` | Protection de la tête | حماية الرأس | 30+ |
| 3 | `protection-auditive` | Protection auditive | حماية السمع | 15+ |
| 4 | `protection-respiratoire` | Protection respiratoire | حماية الجهاز التنفسي | 50+ |
| 5 | `vetements-protection` | Vêtements de protection | ملابس الحماية | 100+ |
| 6 | `protection-mains` | Protection des mains | حماية اليدين | 150+ |
| 7 | `antichute-hauteur` | Antichute et travail en hauteur | مكافحة السقوط | 50+ |
| 8 | `douches-lave-yeux` | Douches et lave-yeux | الدشات وغسيل العين | 5+ |
| 9 | `detection-controle` | Détection et contrôle | الكشف والتحكم | 20+ |
| 10 | `equipement-sauvetage` | Équipement de sauvetage | معدات الإنقاذ | 15+ |
| 11 | `signalisation-balisage` | Signalisation et balisage | الإشارات والتحديد | 10+ |

## 🚀 Quick Start

### 1. Run Categories Seed
```bash
npm run boutique:seed-2026
```
Output:
```
✅ Created 12 categories
```

### 2. Run Products Seed
```bash
npm run boutique:seed-catalog
```
Output:
```
📦 Début du seed du catalogue EPI/EPC complet...
✅ Catalogue chargé: 1559 produits
✅ 12 catégories trouvées
📝 Seed des produits...
  ✓ 100/1559 | Créés: 98, Mis à jour: 2
  ✓ 200/1559 | Créés: 195, Mis à jour: 5
  ...
✅ Seed terminé:
  - 1500+ produits créés
  - 50+ produits mis à jour
  - 10 produits ignorés
```

### 3. Verify Results
```bash
npx tsx check-seed.ts
```

## 📊 Data Structure

### Extracted Catalog JSON
```json
[
  {
    "name": "FENIX",
    "sku": "P5300",
    "colors": "caoutchouc HRO, résistante à la chaleur jusqu'à 300°C...",
    "description": "Bottines de sécurité en cuir pleine fleur...",
    "imagePath": "/images/produits/product-1796343093636-t0qhdq.jpeg"
  },
  ...
]
```

### Database Product Schema
```prisma
model Product {
  id              String    @id @default(cuid())
  categoryId      String
  slug            String    @unique
  sku             String?   @unique
  titleFr         String
  titleAr         String
  descriptionFr   String?
  descriptionAr   String?
  shortDescFr     String?
  shortDescAr     String?
  images          String[]  @default([])
  price           Decimal?  @db.Decimal(10, 2)
  salesMode       ProductSalesMode @default(QUOTE)
  isVisible       Boolean   @default(true)
  order           Int       @default(0)
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  category        ProductCategory @relation(...)
}
```

## 🔄 Auto-Categorization Keywords

### Chaussures de Sécurité
`chaussure`, `botte`, `sabot`, `fenix`, `rigger`, `stelvio`, `wheels`, `snake`, `mustang`

### Protection Oculaire
`lunette`, `visière`, `masque`, `écran`, `retine`, `nerf`, `macula`, `sunreact`

### Protection de la Tête
`casque`, `casquette`, `cagoule`, `temporal`, `parietal`, `coronal`, `diamond`

### Protection Auditive
`antibruit`, `bouchon`, `auricle`, `arceau`, `auditory`, `nerve`

### Protection Respiratoire
`masque`, `filtre`, `cartouche`, `fpp`, `ari`, `respiratoire`, `oxy`

### Vêtements de Protection
`veste`, `pantalon`, `combinaison`, `blouse`, `tablier`, `gilet`, `parka`, `tyvek`

### Protection des Mains
`gant`, `manchette`

### Antichute et Travail en Hauteur
`harnais`, `longe`, `mousqueton`, `corde`, `antichute`, `kit`, `trépied`

### Autres Catégories
- **Douches/Lave-yeux**: `douche`, `lave-yeux`, `altair`
- **Détection/Contrôle**: `détecteur`, `multimètre`, `camera`
- **Sauvetage**: `brancard`, `gonflable`, `raft`
- **Signalisation**: `cône`, `potelet`, `ruban`, `filet`

## 📁 File Structure

```
online-course-platform/
├── public/
│   └── images/
│       └── produits/
│           ├── product-1796343093636-t0qhdq.jpeg
│           ├── product-1796343093649-l1o5sk.jpeg
│           └── ... (1500+ images)
├── scripts/
│   ├── extract-catalogue-with-images.ts (Phase 1)
│   ├── seed-catalog-products.ts (Phase 3)
│   └── catalogue-extracted-with-images.json
├── prisma/
│   ├── schema.prisma
│   └── seed-boutique-2026.ts (Phase 2)
└── package.json
```

## 🛠️ Troubleshooting

### Issue: "Aucune catégorie trouvée"
**Solution**: Run phase 2 first
```bash
npm run boutique:seed-2026
```

### Issue: Images not showing
**Check**:
1. Files exist in `/public/images/produits/`
2. `imagePath` in JSON matches file paths
3. Restart dev server: `npm run dev`

### Issue: Duplicate products
**Root cause**: Products may have same name
**Solution**: Automatic slug deduplication using index: `{slug}-{index}`

### Issue: SKU conflicts
**Root cause**: Multiple products with same SKU
**Solution**: Only SKU with `.` is converted to `null`, others are unique

## 📈 Performance Notes

- **Products per batch**: 1,500+
- **Processing time**: ~30-60 seconds
- **Database queries**: ~1,500-3,000 (create + update)
- **Memory usage**: ~100-200MB

## 🔍 Verification Queries

### Count products by category
```sql
SELECT 
  pc.titleFr,
  COUNT(p.id) as product_count
FROM ProductCategory pc
LEFT JOIN Product p ON pc.id = p.categoryId
GROUP BY pc.id, pc.titleFr
ORDER BY pc.order;
```

### Find products without images
```sql
SELECT slug, titleFr
FROM Product
WHERE images = '{}' OR images IS NULL
LIMIT 10;
```

### Check SKU duplicates
```sql
SELECT sku, COUNT(*) as count
FROM Product
WHERE sku IS NOT NULL
GROUP BY sku
HAVING COUNT(*) > 1;
```

## 📝 Next Steps

After seeding:

1. **Translate Arabic descriptions**
   - Currently copying French to Arabic
   - Implement translation API integration

2. **Add pricing**
   - Current: `price = NULL`
   - Implement pricing rules by category

3. **Set stock levels**
   - Current: `stockStatus = "in_stock"`
   - Implement inventory management

4. **Configure sales modes**
   - Current: `salesMode = "QUOTE"`
   - Adjust per product requirements

5. **Add certifications**
   - Extract from descriptions
   - Link to certification standards

## 📚 Related Documentation

- [Schema Documentation](../DOCS/SCHEMA.md)
- [Database Setup](../DOCS/DATABASE.md)
- [i18n Guide](../DOCS/I18N.md)
- [Image Management](../DOCS/IMAGES.md)

## ✅ Checklist

- [x] Catalog extraction from Word document
- [x] Image extraction and storage
- [x] Category structure design
- [x] Auto-categorization keywords
- [x] Product seed script
- [x] Batch processing
- [ ] Arabic translation
- [ ] Pricing configuration
- [ ] Stock management
- [ ] Certification linking
- [ ] Featured products setup
- [ ] Product search indexing

---

**Last Updated**: 2026-12-04
**Maintainer**: HSE BRIDGE Dev Team
