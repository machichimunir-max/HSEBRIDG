import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const slug = `e2e-test-cart-${Date.now()}`;

test.describe("Phase 2B guest cart", () => {
  test.beforeAll(async () => {
    await prisma.cartItem.deleteMany({
      where: { product: { slug: { startsWith: "e2e-test-cart-" } } },
    });
    await prisma.order.deleteMany({ where: { customerName: { startsWith: "E2E-TEST-" } } });
    await prisma.product.deleteMany({ where: { slug: { startsWith: "e2e-test-cart-" } } });
  });

  test.afterAll(async () => {
    await prisma.cartItem.deleteMany({
      where: { product: { slug: { startsWith: "e2e-test-cart-" } } },
    });
    await prisma.order.deleteMany({ where: { customerName: { startsWith: "E2E-TEST-" } } });
    await prisma.product.deleteMany({ where: { slug: { startsWith: "e2e-test-cart-" } } });
    await prisma.$disconnect();
  });

  test("Guest can add a product, update cart and checkout", async ({ page }) => {
    const category = await prisma.productCategory.findFirst();
    expect(category).not.toBeNull();
    const product = await prisma.product.create({
      data: {
        categoryId: category!.id,
        slug,
        titleFr: "E2E Test Cart Product",
        titleAr: "منتج اختبار السلة",
        shortDescFr: "Test product",
        images: [],
        price: 100,
        priceIndividual: 100,
        stock: 5,
        stockStatus: "in_stock",
        salesMode: "CART",
        isVisible: true,
      },
    });

    await page.goto(`/boutique/produit/${slug}`);
    await expect(page.getByTestId(`add-to-cart-${product.id}`)).toBeVisible();
    const addResponse = page.waitForResponse((response) =>
      response.url().includes("/api/cart") && response.request().method() === "POST",
    );
    await page.getByTestId(`add-to-cart-${product.id}`).click();
    expect((await addResponse).ok()).toBe(true);
    await expect(page.getByTestId(`add-to-cart-${product.id}`)).toContainText(/Ajouté|تمت الإضافة/);

    await page.goto("/panier");
    await expect(page.getByTestId("cart-page")).toBeVisible();
    await expect(page.getByText("E2E Test Cart Product")).toBeVisible();

    await page.goto("/commande");
    await expect(page.getByTestId("checkout-form")).toBeVisible();
    await page.getByTestId("checkout-name").fill("E2E-TEST-Customer");
    await page.getByTestId("checkout-phone").fill("+212600000000");
    await page.getByTestId("checkout-email").fill("e2e-cart@test.local");
    await page.getByTestId("checkout-city").fill("Casablanca");
    await page.getByTestId("checkout-address").fill("E2E-TEST-Address");
    await page.getByTestId("checkout-payment").selectOption("cash_on_delivery");
    const checkoutResponse = page.waitForResponse((response) =>
      response.url().includes("/api/orders") && response.request().method() === "POST",
    );
    await page.getByTestId("checkout-submit").click();
    const checkoutResult = await checkoutResponse;
    expect(checkoutResult.status()).toBe(201);
    await expect(page).toHaveURL(/\/commande\/[a-z0-9-]+$/i);
  });

  test("Checkout rejects invalid payment method", async ({ request }) => {
    const response = await request.post("/api/orders", {
      data: {
        name: "E2E-TEST-Rejected",
        phone: "+212600000001",
        email: "e2e-rejected@test.local",
        city: "Casablanca",
        address: "E2E-TEST-Rejected",
        paymentMethod: "card",
      },
    });
    expect([400, 409]).toContain(response.status());
  });

  test("Cart rejects stock over limit", async ({ request }) => {
    const category = await prisma.productCategory.findFirst();
    const product = await prisma.product.create({
      data: {
        categoryId: category!.id,
        slug: `e2e-test-cart-stock-${Date.now()}`,
        titleFr: "E2E Test Stock Limit",
        titleAr: "اختبار حد المخزون",
        images: [],
        price: 50,
        priceIndividual: 50,
        stock: 1,
        stockStatus: "in_stock",
        salesMode: "CART",
        isVisible: true,
      },
    });
    const response = await request.post("/api/cart", {
      data: { productId: product.id, quantity: 2 },
    });
    expect(response.status()).toBe(409);
  });
});
