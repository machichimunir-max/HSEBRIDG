import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('🖼️ Copying catalogue images to public/images/catalogue/...');
  const srcImagesDir = path.join(process.cwd(), 'DOCS/catalogue/catalogue_site_data/images');
  const publicImagesDir = path.join(process.cwd(), 'public/images/catalogue');

  if (!fs.existsSync(publicImagesDir)) {
    fs.mkdirSync(publicImagesDir, { recursive: true });
  }

  const files = fs.readdirSync(srcImagesDir);
  for (const file of files) {
    const srcPath = path.join(srcImagesDir, file);
    const destPath = path.join(publicImagesDir, file);
    fs.copyFileSync(srcPath, destPath);
  }
  console.log(`✅ Copied ${files.length} images to public/images/catalogue/`);

  console.log('🔄 Updating product image URLs in database...');
  const products = await prisma.product.findMany();
  let updatedCount = 0;

  for (const product of products) {
    if (product.images && product.images.length > 0) {
      const oldImg = product.images[0]; // e.g. "/images/P008_01_FENIX.jpg" or "images/..."
      const filename = path.basename(oldImg);
      const newImgUrl = `/images/catalogue/${filename}`;

      await prisma.product.update({
        where: { id: product.id },
        data: { images: [newImgUrl] },
      });
      updatedCount++;
    }
  }

  console.log(`✅ Successfully updated image paths for ${updatedCount} products!`);
}

main()
  .catch((e) => {
    console.error('❌ Image sync error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
