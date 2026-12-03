import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function cleanBoutiqueData() {
  console.log("🧹 Nettoyage des données boutique...\n");

  try {
    // Count before deletion
    const countsBefore = {
      cartItems: await prisma.cartItem.count(),
      orders: await prisma.order.count(),
      quotes: await prisma.quoteRequest.count(),
      products: await prisma.product.count(),
      categories: await prisma.productCategory.count(),
    };

    console.log("📊 Avant suppression:");
    console.log("   CartItems:", countsBefore.cartItems);
    console.log("   Orders:", countsBefore.orders);
    console.log("   QuoteRequests:", countsBefore.quotes);
    console.log("   Products:", countsBefore.products);
    console.log("   Categories:", countsBefore.categories);
    console.log("");

    // Delete in correct order (foreign keys)
    console.log("🗑️  Suppression en cours...");

    // 1. CartItems (depends on Product)
    const deletedCartItems = await prisma.cartItem.deleteMany({});
    console.log("   ✅ CartItems supprimés:", deletedCartItems.count);

    // 2. OrderItems (depends on Order and Product)
    const deletedOrderItems = await prisma.orderItem.deleteMany({});
    console.log("   ✅ OrderItems supprimés:", deletedOrderItems.count);

    // 3. Orders
    const deletedOrders = await prisma.order.deleteMany({});
    console.log("   ✅ Orders supprimés:", deletedOrders.count);

    // 4. QuoteRequests
    const deletedQuotes = await prisma.quoteRequest.deleteMany({});
    console.log("   ✅ QuoteRequests supprimés:", deletedQuotes.count);

    // 5. Products
    const deletedProducts = await prisma.product.deleteMany({});
    console.log("   ✅ Products supprimés:", deletedProducts.count);

    // 6. ProductCategory
    const deletedCategories = await prisma.productCategory.deleteMany({});
    console.log("   ✅ ProductCategories supprimées:", deletedCategories.count);

    console.log("\n✅ Nettoyage terminé!");
    console.log("🎯 Base de données boutique prête pour les nouveaux produits");
  } catch (error) {
    console.error("❌ Erreur lors du nettoyage:", error);
    throw error;
  }
}

cleanBoutiqueData()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
