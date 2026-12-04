import mammoth from 'mammoth';
import fs from 'fs/promises';
import path from 'path';

const cataloguePath = path.join(process.cwd(), 'Catalogue_EPI_HSE_Bridge_2026.docx');
const imagesOutputDir = path.join(process.cwd(), 'public/images/produits');

interface ExtractedProduct {
  name: string;
  sku: string;
  colors: string;
  description: string;
  imagePath?: string;
}

async function extractCatalogueWithImages() {
  console.log('📄 Extraction du catalogue avec images...');

  // Create images directory
  await fs.mkdir(imagesOutputDir, { recursive: true });

  // Extract document with images
  const result = await mammoth.convertToHtml(
    { path: cataloguePath },
    {
      convertImage: mammoth.images.imgElement(async (image) => {
        const buffer = await image.read();
        const extension = image.contentType.split('/')[1] || 'png';
        const filename = `product-${Date.now()}-${Math.random().toString(36).substring(7)}.${extension}`;
        const filepath = path.join(imagesOutputDir, filename);

        await fs.writeFile(filepath, buffer);
        console.log(`  ✓ Image extraite: ${filename}`);

        return { src: `/images/produits/${filename}` };
      })
    }
  );

  // Parse HTML to extract products with images
  const html = result.value;
  const products: ExtractedProduct[] = [];

  // Simple regex parsing for product blocks
  const lines = html.split(/<\/?p[^>]*>/);
  let currentProduct: Partial<ExtractedProduct> = {};
  let imageCounter = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (!line) continue;

    // Check for product name (all caps, short)
    if (/^[A-Z][A-Z\s\-]{2,30}$/.test(line.replace(/<[^>]+>/g, '').trim())) {
      if (currentProduct.name) {
        products.push(currentProduct as ExtractedProduct);
      }
      currentProduct = { name: line.replace(/<[^>]+>/g, '').trim() };
    }

    // Check for SKU/reference (contains / and alphanumeric)
    else if (/[A-Z0-9\-\.]+\s*\/\s*/.test(line)) {
      const match = line.match(/([A-Z0-9\-\.]+)\s*\/\s*(.+)/);
      if (match) {
        currentProduct.sku = match[1].trim();
        currentProduct.colors = match[2].replace(/<[^>]+>/g, '').trim();
      }
    }

    // Check for description (longer text)
    else if (line.length > 50 && !line.includes('www.')) {
      const cleanDesc = line.replace(/<[^>]+>/g, '').trim();
      if (cleanDesc.length > 20) {
        currentProduct.description = (currentProduct.description || '') + ' ' + cleanDesc;
      }
    }

    // Extract image src
    const imgMatch = line.match(/<img[^>]+src="([^"]+)"/);
    if (imgMatch && currentProduct.name) {
      currentProduct.imagePath = imgMatch[1];
      imageCounter++;
    }
  }

  // Add last product
  if (currentProduct.name) {
    products.push(currentProduct as ExtractedProduct);
  }

  console.log(`\n✅ Extraction terminée:`);
  console.log(`  - ${products.length} produits extraits`);
  console.log(`  - ${imageCounter} images extraites`);

  // Save to JSON
  const outputJson = path.join(process.cwd(), 'scripts/catalogue-extracted-with-images.json');
  await fs.writeFile(outputJson, JSON.stringify(products, null, 2));
  console.log(`  - Données sauvegardées: ${outputJson}`);

  return products;
}

extractCatalogueWithImages()
  .then(() => {
    console.log('\n🎉 Extraction complète!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Erreur:', error);
    process.exit(1);
  });
