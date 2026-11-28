import { test, expect } from "@playwright/test";

test.describe("Phase 4 homepage and navigation", () => {
  test("Public homepage exposes DB HSE highlight and entry points", async ({ page, request }) => {
    const response = await request.get("/api/public/homepage");
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.sections.length).toBeGreaterThan(0);
    expect(data.hseHighlight).not.toBeNull();

    await page.goto("/");
    await expect(page.getByTestId("homepage-hse-highlight")).toBeVisible();
    await expect(page.getByTestId("homepage-entry-points")).toBeVisible();
    await expect(page.getByTestId("homepage-individuals")).toBeVisible();
    await expect(page.getByTestId("homepage-companies")).toBeVisible();
    await expect(page.getByTestId("header-cart")).toBeVisible();
  });

  test("Admin homepage builder lists published and draft sections", async ({ page }) => {
    await page.goto("/login");
    await page.fill('input[type="email"]', "admin@qhse.local");
    await page.fill('input[type="password"]', "Admin123!");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin**");

    await page.goto("/admin/homepage");
    await expect(page.getByTestId("homepage-builder-page")).toBeVisible();
    await expect(page.getByTestId("homepage-section-particuliers-formations-hse")).toBeVisible();
  });

  test("Navigation links keep public pillars reachable", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation").first();
    await expect(nav.getByRole("link", { name: /Formations|تكوين/ })).toBeVisible();
    await expect(nav.getByRole("link", { name: /Boutique|متجر/ })).toBeVisible();
    await expect(nav.getByRole("link", { name: /Recrutement|التوظيف/ })).toBeVisible();
  });
});
