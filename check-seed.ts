import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkData() {
  try {
    const categoryCount = await prisma.productCategory.count();
    const productCount = await prisma.product.count();
    
    console.log(`\n📊 Données en base:`);
    console.log(`  Catégories: ${categoryCount}`);
    console.log(`  Produits: ${productCount}`);
    
    const categories = await prisma.productCategory.findMany({
      orderBy: { order: 'asc' },
      select: {
        titleFr: true,
        slug: true,
        _count: { select: { products: true } }
      }
    });
    
    console.log(`\n📦 Liste des catégories:`);
    categories.forEach((cat, i) => {
      console.log(`  ${i + 1}. ${cat.titleFr} (${cat._count.products} produits)`);
    });
    
  } catch (error) {
    console.error('Erreur:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkData();
