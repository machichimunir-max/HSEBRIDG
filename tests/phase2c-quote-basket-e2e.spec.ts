import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

test.describe("Phase 2C company quote basket", () => {
  test.beforeAll(async () => {
    await prisma.quoteRequest.deleteMany({ where: { email: { endsWith: "@test.local" } } });
    await prisma.product.deleteMany({ where: { slug: { startsWith: "e2e-test-quote-" } } });
  });

  test.afterAll(async () => {
    await prisma.cartItem.deleteMany({
      where: { product: { slug: { startsWith: "e2e-test-quote-" } } },
    });
    await prisma.product.deleteMany({ where: { slug: { startsWith: "e2e-test-quote-" } } });
    await prisma.quoteRequest.deleteMany({ where: { email: { endsWith: "@test.local" } } });
    await prisma.$disconnect();
  });

  test("Individual mode rejects quote-only product and company mode accepts it", async ({ request }) => {
    const category = await prisma.productCategory.findFirst();
    expect(category).not.toBeNull();
    const quoteProduct = await prisma.product.create({
      data: {
        categoryId: category!.id,
        slug: `e2e-test-quote-only-${Date.now()}`,
        titleFr: "E2E Quote Only",
        titleAr: "منتج عرض أسعار",
        images: [],
        price: 250,
        priceIndividual: null,
        salesMode: "QUOTE",
        isVisible: true,
        minQuoteQty: 2,
      },
    });

    const individual = await request.post("/api/cart", {
      data: { productId: quoteProduct.id, quantity: 1, buyerType: "INDIVIDUAL" },
    });
    expect(individual.status()).toBe(400);

    const company = await request.post("/api/cart", {
      data: { productId: quoteProduct.id, quantity: 2, buyerType: "COMPANY" },
    });
    expect(company.status()).toBe(201);
  });

  test("Company quote basket creates existing QuoteRequest items", async ({ request }) => {
    const category = await prisma.productCategory.findFirst();
    const bothProduct = await prisma.product.create({
      data: {
        categoryId: category!.id,
        slug: `e2e-test-quote-both-${Date.now()}`,
        titleFr: "E2E Both Product",
        titleAr: "منتج متعدد",
        images: [],
        price: 300,
        priceIndividual: 300,
        salesMode: "BOTH",
        isVisible: true,
      },
    });

    const email = `quote-basket-${Date.now()}@test.local`;
    const response = await request.post("/api/boutique/quote", {
      data: {
        fullName: "Test Company Contact",
        company: "Test Company",
        ice: "TEST-ICE",
        phone: "+212600000000",
        email,
        city: "Casablanca",
        deliveryNeeds: "Livraison sur chantier",
        message: "Besoin pour entreprise",
        category: "Boutique / Entreprise",
        website: "",
        items: [{ productId: bothProduct.id, quantity: 3, notes: "Test item" }],
      },
    });
    expect(response.status()).toBe(200);
    const quote = await prisma.quoteRequest.findFirst({
      where: { email },
      include: { items: true },
    });
    expect(quote).not.toBeNull();
    expect(quote!.items.length).toBe(1);
    expect(quote!.items[0].quantity).toBe(3);
  });

  test("Admin sees the company quote in existing quotes module", async ({ page }) => {
    const email = `quote-admin-${Date.now()}@test.local`;
    await prisma.quoteRequest.create({
      data: {
        fullName: "Admin Quote Contact",
        company: "Admin Quote Company",
        phone: "+212611111111",
        email,
        categoryName: "Boutique / Entreprise",
        message: "ICE: ADMIN-ICE\nVille / livraison: Rabat",
        status: "NEW",
      },
    });

    await page.goto("/login");
    await page.fill('input[type="email"]', "admin@qhse.local");
    await page.fill('input[type="password"]', "Admin123!");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin**");
    await page.goto("/admin/boutique/quotes");
    await expect(page.getByText("Admin Quote Company")).toBeVisible();
  });
});
