import fs from 'fs';
import path from 'path';

interface ParsedProduct {
  titleFr: string;
  titleAr: string; // Will be filled with FR title for now
  descriptionFr: string;
  descriptionAr: string;
  sku: string;
  categoryName: string;
  colors: string[];
}

interface ParsedCategory {
  titleFr: string;
  titleAr: string;
  products: ParsedProduct[];
}

const cataloguePath = path.join(process.cwd(), 'catalogue-extracted.txt');
const content = fs.readFileSync(cataloguePath, 'utf-8');

// Extract categories and products from the catalogue
const categories: Map<string, ParsedCategory> = new Map();

// Define EPI/EPC categories from the document structure
const categoryMap: Record<string, { fr: string; ar: string }> = {
  'Chaussures de sécurité': { fr: 'Chaussures de sécurité', ar: 'أحذية الأمان' },
  'Protection oculaire': { fr: 'Protection oculaire', ar: 'حماية العين' },
  'Protection de la tête': { fr: 'Protection de la tête', ar: 'حماية الرأس' },
  'Protection auditive': { fr: 'Protection auditive', ar: 'حماية السمع' },
  'Protection respiratoire': { fr: 'Protection respiratoire', ar: 'حماية الجهاز التنفسي' },
  'Vêtements de protection': { fr: 'Vêtements de protection', ar: 'ملابس الحماية' },
  'Protection des mains': { fr: 'Protection des mains', ar: 'حماية اليدين' },
  'Antichute et travail en hauteur': { fr: 'Antichute et travail en hauteur', ar: 'مكافحة السقوط والعمل على الارتفاع' },
  'Douches et lave-yeux': { fr: 'Douches et lave-yeux', ar: 'الدشات وغسيل العين' },
  'Détection et contrôle': { fr: 'Détection et contrôle', ar: 'الكشف والتحكم' },
  'Équipement de sauvetage': { fr: 'Équipement de sauvetage', ar: 'معدات الإنقاذ' },
  'Signalisation et balisage': { fr: 'Signalisation et balisage', ar: 'الإشارات والتحديد' },
};

// Parse products from the text
const lines = content.split('\n');
let currentCategory = 'Chaussures de sécurité';
let currentProduct: Partial<ParsedProduct> | null = null;
let productCount = 0;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i].trim();

  if (!line) continue;

  // Check for category headers (simple heuristic)
  if (line.includes('Protection oculaire') || line.includes('lunettes')) {
    currentCategory = 'Protection oculaire';
  } else if (line.includes('Protection de la tête') || line.includes('casque')) {
    currentCategory = 'Protection de la tête';
  } else if (line.includes('Protection auditive') || line.includes('antibruit')) {
    currentCategory = 'Protection auditive';
  } else if (line.includes('Protection respiratoire') || line.includes('masque') || line.includes('SPR')) {
    currentCategory = 'Protection respiratoire';
  } else if (line.includes('Vêtements') || line.includes('combinaison') || line.includes('blouse')) {
    currentCategory = 'Vêtements de protection';
  } else if (line.includes('Protection des mains') || line.includes('gant')) {
    currentCategory = 'Protection des mains';
  } else if (line.includes('Antichute') || line.includes('harnais') || line.includes('longe')) {
    currentCategory = 'Antichute et travail en hauteur';
  } else if (line.includes('Douche') || line.includes('lave-yeux')) {
    currentCategory = 'Douches et lave-yeux';
  } else if (line.includes('détecteur') || line.includes('Megohmmetre') || line.includes('Controleur')) {
    currentCategory = 'Détection et contrôle';
  } else if (line.includes('sauvetage') || line.includes('gilet') || line.includes('bouée')) {
    currentCategory = 'Équipement de sauvetage';
  } else if (line.includes('signalisation') || line.includes('cône') || line.includes('ruban')) {
    currentCategory = 'Signalisation et balisage';
  }

  // Product name pattern: starts with capital, followed by next line with reference
  if (/^[A-Z][A-Z\s\-]+$/.test(line) && i + 1 < lines.length) {
    const nextLine = lines[i + 1].trim();

    // Check if next line looks like a reference (SKU)
    if (/^[A-Z0-9\-\.\/\s]+\s*\//.test(nextLine) || /^\d+/.test(nextLine)) {
      const skuMatch = nextLine.match(/^([A-Z0-9\-\.\/\s]+?)\s*\//);
      const colorMatch = nextLine.match(/\/\s*(.+)$/);

      if (skuMatch) {
        const sku = skuMatch[1].trim();
        const colors = colorMatch ? colorMatch[1].split(',').map(c => c.trim()) : [];

        // Get description from following lines (until empty line or next product)
        let descriptionLines = [];
        for (let j = i + 2; j < Math.min(i + 15, lines.length); j++) {
          const descLine = lines[j].trim();
          if (!descLine || /^[A-Z][A-Z\s\-]+$/.test(descLine)) break;
          if (!/^www\./.test(descLine) && descLine.length > 10) {
            descriptionLines.push(descLine);
          }
        }

        currentProduct = {
          titleFr: line,
          titleAr: line, // Will be translated by admin later
          descriptionFr: descriptionLines.join(' ').substring(0, 500),
          descriptionAr: descriptionLines.join(' ').substring(0, 500),
          sku,
          categoryName: currentCategory,
          colors,
        };

        // Add to category
        if (!categories.has(currentCategory)) {
          categories.set(currentCategory, {
            titleFr: categoryMap[currentCategory]?.fr || currentCategory,
            titleAr: categoryMap[currentCategory]?.ar || currentCategory,
            products: [],
          });
        }

        const category = categories.get(currentCategory)!;
        category.products.push(currentProduct as ParsedProduct);
        productCount++;
      }
    }
  }
}

console.log(`✓ Parsed ${productCount} products from ${categories.size} categories`);

// Generate seed data structure
const seedData = {
  categories: Array.from(categories.values()).map((cat, idx) => ({
    slug: cat.titleFr.toLowerCase().replace(/\s+/g, '-').replace(/[éè]/g, 'e'),
    titleFr: cat.titleFr,
    titleAr: cat.titleAr,
    order: idx,
    products: cat.products.map((prod, pIdx) => ({
      slug: prod.titleFr.toLowerCase().replace(/\s+/g, '-').replace(/[éè]/g, 'e').substring(0, 50),
      titleFr: prod.titleFr,
      titleAr: prod.titleAr,
      descriptionFr: prod.descriptionFr,
      descriptionAr: prod.descriptionAr,
      sku: prod.sku,
      order: pIdx,
      salesMode: 'QUOTE',
      isVisible: true,
      isFeatured: false,
    })),
  })),
};

fs.writeFileSync(
  path.join(process.cwd(), 'scripts/catalogue-parsed.json'),
  JSON.stringify(seedData, null, 2)
);

console.log('✓ Catalogue parsed and saved to scripts/catalogue-parsed.json');
console.log(`Total: ${seedData.categories.length} categories, ${seedData.categories.reduce((sum, c) => sum + c.products.length, 0)} products`);
