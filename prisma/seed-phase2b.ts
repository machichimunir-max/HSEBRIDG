import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const dryRun = process.argv.includes("--dry-run");

async function main() {
  const products = await prisma.product.findMany({
    select: { id: true, titleFr: true, price: true, salesMode: true, priceIndividual: true, stockStatus: true, stock: true },
  });
  console.log(dryRun ? "DRY RUN: no database changes" : "APPLY: updating Phase 2B defaults");
  console.log(`Products to normalize: ${products.length}`);

  if (dryRun) {
    console.log("Payment methods: cash_on_delivery, bank_transfer");
    console.log("Shipping: default zone (all cities), configurable in DB");
    await prisma.$disconnect();
    return;
  }

  for (const product of products) {
    const fallbackPrice = product.priceIndividual ?? product.price;
    await prisma.product.update({
      where: { id: product.id },
      data: {
        salesMode: product.salesMode === "QUOTE" ? "CART" : product.salesMode,
        priceIndividual: fallbackPrice,
        stock: product.stock ?? (product.stockStatus === "out_of_stock" ? 0 : null),
      },
    });
  }

  await prisma.paymentMethodSetting.upsert({
    where: { code: "cash_on_delivery" },
    create: { code: "cash_on_delivery", nameFr: "Paiement à la livraison", nameAr: "الدفع عند التسليم", isActive: true, sortOrder: 1 },
    update: { nameFr: "Paiement à la livraison", nameAr: "الدفع عند التسليم", isActive: true, sortOrder: 1 },
  });
  await prisma.paymentMethodSetting.upsert({
    where: { code: "bank_transfer" },
    create: { code: "bank_transfer", nameFr: "Virement bancaire", nameAr: "تحويل بنكي", isActive: true, sortOrder: 2 },
    update: { nameFr: "Virement bancaire", nameAr: "تحويل بنكي", isActive: true, sortOrder: 2 },
  });

  const zones = await prisma.shippingZone.count();
  if (zones === 0) {
    await prisma.shippingZone.create({
      data: {
        nameFr: "Livraison Maroc",
        nameAr: "التوصيل بالمغرب",
        cities: [],
        fee: 0,
        freeThreshold: null,
        isActive: true,
        sortOrder: 1,
      },
    });
  }

  console.log("Phase 2B defaults complete.");
  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
