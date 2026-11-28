import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

test.describe("Phase 1C training quote requests", () => {
  test.beforeAll(async () => {
    await prisma.trainingQuoteRequest.deleteMany({
      where: { email: { endsWith: "@test.local" } },
    });
  });

  test.afterAll(async () => {
    await prisma.trainingQuoteRequest.deleteMany({
      where: { email: { endsWith: "@test.local" } },
    });
    await prisma.$disconnect();
  });

  test("Public API accepts a validated company training quote", async ({ request }) => {
    const course = await prisma.course.findFirst({
      where: { audience: "COMPANY" },
      select: { id: true },
    });
    expect(course).not.toBeNull();

    const email = `training.quote.${Date.now()}@test.local`;
    const response = await request.post("/api/training-quotes", {
      data: {
        courseId: course!.id,
        companyName: "QHSE Test Company",
        ice: "TEST-ICE",
        contactName: "Test Contact",
        email,
        phone: "+212600000000",
        city: "Casablanca",
        participants: 12,
        preferredFormat: "ON_SITE",
        preferredDates: "January test dates",
        message: "Training quote test",
        website: "",
      },
    });

    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.success).toBe(true);
  });

  test("Honeypot request is silently rejected", async ({ request }) => {
    const response = await request.post("/api/training-quotes", {
      data: {
        companyName: "Spam",
        contactName: "Spam",
        email: "spam@test.local",
        phone: "000",
        city: "Spam",
        participants: 1,
        preferredFormat: "ONLINE",
        website: "https://spam.invalid",
      },
    });
    expect(response.status()).toBe(200);
  });

  test("Admin can view, filter and update a training quote", async ({ page }) => {
    const email = `training.admin.${Date.now()}@test.local`;
    await prisma.trainingQuoteRequest.create({
      data: {
        companyName: "Admin Test Company",
        contactName: "Admin Test Contact",
        email,
        phone: "+212611111111",
        city: "Rabat",
        participants: 8,
        preferredFormat: "AT_CENTER",
        preferredDates: "Next month",
        message: "Admin test message",
        status: "NEW",
      },
    });

    await page.goto("/login");
    await page.fill('input[type="email"]', "admin@qhse.local");
    await page.fill('input[type="password"]', "Admin123!");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin**");

    await page.goto("/admin/formations/quotes");
    await expect(page.getByTestId("training-quotes-page")).toBeVisible();
    await page.getByTestId("training-quotes-search").fill(email);
    await page.getByTestId("training-quotes-search-button").click();
    await expect(page.getByText("Admin Test Company")).toBeVisible();

    const quote = await prisma.trainingQuoteRequest.findFirst({ where: { email } });
    expect(quote).not.toBeNull();
    const statusResponse = page.waitForResponse(
      (response) => response.url().includes(`/api/training-quotes/${quote!.id}`) && response.request().method() === "PATCH",
    );
    await page.getByTestId(`training-quote-status-${quote!.id}`).selectOption("QUOTED");
    expect((await statusResponse).ok()).toBe(true);
    await expect(page.getByTestId(`training-quote-status-${quote!.id}`)).toHaveValue("QUOTED");

    await page.getByTestId(`training-quote-notes-${quote!.id}`).fill("Test admin note");
    await page.getByTestId(`training-quote-notes-${quote!.id}`).blur();
  });
});
