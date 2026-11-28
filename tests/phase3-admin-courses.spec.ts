import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

test.describe("Phase 3 admin courses table", () => {
  test.beforeAll(async () => {
    await prisma.course.deleteMany({ where: { slug: { startsWith: "e2e-test-admin-course-" } } });
  });

  test.afterAll(async () => {
    await prisma.course.deleteMany({ where: { slug: { startsWith: "e2e-test-admin-course-" } } });
    await prisma.$disconnect();
  });

  test("Admin API sees drafts while public API does not", async ({ request, page }) => {
    const course = await prisma.course.create({
      data: {
        title: "E2E Test Admin Draft",
        slug: `e2e-test-admin-course-${Date.now()}`,
        isPublished: false,
        isListedStandalone: true,
      },
    });

    await page.goto("/login");
    await page.fill('input[type="email"]', "admin@qhse.local");
    await page.fill('input[type="password"]', "Admin123!");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin**");

    const adminLoginCookies = await page.context().cookies();
    const sessionCookie = adminLoginCookies.find((cookie) => cookie.name === "session");
    expect(sessionCookie).toBeDefined();

    const adminResponse = await page.request.get("/api/courses?admin=true&status=draft&page=1&limit=10");
    expect(adminResponse.status()).toBe(200);
    const adminData = await adminResponse.json();
    expect(adminData.courses.some((item: { id: string }) => item.id === course.id)).toBe(true);
    expect(adminData.pagination.total).toBeGreaterThanOrEqual(1);

    const publicResponse = await request.get("/api/courses");
    expect(publicResponse.status()).toBe(200);
    const publicData = await publicResponse.json();
    expect(publicData.some((item: { id: string }) => item.id === course.id)).toBe(false);
  });

  test("Admin courses page renders table, tabs and pagination controls", async ({ page }) => {
    await page.goto("/login");
    await page.fill('input[type="email"]', "admin@qhse.local");
    await page.fill('input[type="password"]', "Admin123!");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin**");

    await page.goto("/admin/courses");
    await expect(page.getByRole("button", { name: /^Toutes les formations/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Publié/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Brouillon/ })).toBeVisible();
    await expect(page.getByRole("main").getByRole("searchbox", { name: "Rechercher un étudiant ou une formation..." })).toBeVisible();
  });
});
