import { test, expect } from "@playwright/test";
import { prisma } from "../src/lib/db";

test.describe("Site Settings", () => {
  let adminSessionCookie: string;
  let studentSessionCookie: string;
  let originalSettings: {
    whatsappNumber: string;
    phoneDisplay: string;
    contactEmail: string;
    websiteUrl: string;
    instagramUrl: string | null;
    tiktokUrl: string | null;
    facebookUrl: string | null;
    whatsappMessageFr: string;
    whatsappMessageAr: string;
  } | null = null;

  test.beforeAll(async ({ request }) => {
    // Admin login
    const adminLogin = await request.post("/api/auth/login", {
      form: { email: "admin@qhse.local", password: "Admin123!" },
      maxRedirects: 0,
    });
    expect(adminLogin.status()).toBe(303);
    const adminCookies = adminLogin.headers()["set-cookie"];
    adminSessionCookie = adminCookies?.split(";")[0] || "";

    // Student login
    const studentLogin = await request.post("/api/auth/login", {
      form: { email: "student@qhse.local", password: "Student123!" },
      maxRedirects: 0,
    });
    expect(studentLogin.status()).toBe(303);
    const studentCookies = studentLogin.headers()["set-cookie"];
    studentSessionCookie = studentCookies?.split(";")[0] || "";

    const settings = await prisma.siteSettings.findUnique({
      where: { id: "singleton" },
    });
    if (!settings) {
      throw new Error("Site settings not found");
    }
    originalSettings = {
      whatsappNumber: settings.whatsappNumber,
      phoneDisplay: settings.phoneDisplay,
      contactEmail: settings.contactEmail,
      websiteUrl: settings.websiteUrl,
      instagramUrl: settings.instagramUrl,
      tiktokUrl: settings.tiktokUrl,
      facebookUrl: settings.facebookUrl,
      whatsappMessageFr: settings.whatsappMessageFr,
      whatsappMessageAr: settings.whatsappMessageAr,
    };
  });

  test.afterAll(async ({ request }) => {
    if (!originalSettings || !adminSessionCookie) {
      return;
    }
    const response = await request.put("/api/admin/settings", {
      headers: { Cookie: adminSessionCookie },
      data: {
        ...originalSettings,
        instagramUrl: originalSettings.instagramUrl || "",
        tiktokUrl: originalSettings.tiktokUrl || "",
        facebookUrl: originalSettings.facebookUrl || "",
      },
    });
    expect(response.ok()).toBeTruthy();
  });

  test("admin saves settings → public pages reflect changes", async ({ page, context, request }) => {
    // Set admin cookie
    await context.addCookies([
      {
        name: "session",
        value: adminSessionCookie.replace("session=", ""),
        domain: "localhost",
        path: "/",
      },
    ]);

    // Navigate to settings page
    await page.goto("/admin/settings");
    await expect(page.getByTestId("site-settings-page")).toBeVisible({
      timeout: 30000,
    });
    const closeSidebar = page.getByRole("button", { name: "Close sidebar" });
    if (await closeSidebar.isVisible()) {
      await closeSidebar.click();
    }

    // Update settings
    await page.getByTestId("whatsapp-number-input").fill("0612345678");
    await page.getByTestId("phone-display-input").fill("+212 (0)6 12 34 56 78");
    await page.getByTestId("email-input").fill("test@example.com");
    await page.getByTestId("instagram-input").fill("test_instagram");
    await page.getByTestId("tiktok-input").fill("test_tiktok");
    await page.getByTestId("facebook-input").fill("test_facebook");

    // Save
    const saveResponsePromise = page.waitForResponse(
      (response) =>
        response.url().includes("/api/admin/settings") &&
        response.request().method() === "PUT"
    );
    await page.getByTestId("save-settings-btn").click();
    const saveResponse = await saveResponsePromise;
    expect(saveResponse.status()).toBe(200);
    expect(await saveResponse.json()).toMatchObject({
      phoneDisplay: "+212 (0)6 12 34 56 78",
      contactEmail: "test@example.com",
    });
    await expect(page.getByTestId("settings-toast")).toBeVisible();

    await expect.poll(async () => {
      const response = await request.get("/api/settings");
      expect(response.ok()).toBeTruthy();
      const settings = await response.json();
      return [settings.phoneDisplay, settings.contactEmail];
    }).toEqual(["+212 (0)6 12 34 56 78", "test@example.com"]);

    // Verify changes on public footer
    await page.goto("/");

    const footer = page.locator("footer");
    await expect(footer).toContainText("+212 (0)6 12 34 56 78", {
      timeout: 30000,
    });
    await expect(footer).toContainText("test@example.com", {
      timeout: 30000,
    });
    await expect(footer.locator('a[href*="tiktok.com"]')).toBeVisible({
      timeout: 30000,
    });
    await expect(footer.locator('a[href*="facebook.com"]')).toBeVisible({
      timeout: 30000,
    });
  });

  test("invalid phone rejected", async ({ request }) => {
    const response = await request.put("/api/admin/settings", {
      headers: { Cookie: adminSessionCookie },
      data: {
        whatsappNumber: "invalid",
        phoneDisplay: "+212 (0)7 08 78 74 88",
        contactEmail: "hsebridge0@gmail.com",
        websiteUrl: "https://qhsebridge.com",
        whatsappMessageFr: "Test",
        whatsappMessageAr: "تست",
      },
    });
    expect(response.status()).toBe(400);
  });

  test("invalid email rejected", async ({ request }) => {
    const response = await request.put("/api/admin/settings", {
      headers: { Cookie: adminSessionCookie },
      data: {
        whatsappNumber: "212708787488",
        phoneDisplay: "+212 (0)7 08 78 74 88",
        contactEmail: "not-an-email",
        websiteUrl: "https://qhsebridge.com",
        whatsappMessageFr: "Test",
        whatsappMessageAr: "تست",
      },
    });
    expect(response.status()).toBe(400);
  });

  test("javascript: URL rejected", async ({ request }) => {
    const response = await request.put("/api/admin/settings", {
      headers: { Cookie: adminSessionCookie },
      data: {
        whatsappNumber: "212708787488",
        phoneDisplay: "+212 (0)7 08 78 74 88",
        contactEmail: "hsebridge0@gmail.com",
        websiteUrl: "javascript:alert('xss')",
        whatsappMessageFr: "Test",
        whatsappMessageAr: "تست",
      },
    });
    expect(response.status()).toBe(400);
    const data = await response.json();
    expect(data.error).toContain("javascript:");
  });

  test("non-admin gets 401/403", async ({ request }) => {
    // Try with student
    const studentResponse = await request.put("/api/admin/settings", {
      headers: { Cookie: studentSessionCookie },
      data: {
        whatsappNumber: "212708787488",
        phoneDisplay: "+212 (0)7 08 78 74 88",
        contactEmail: "hsebridge0@gmail.com",
        websiteUrl: "https://qhsebridge.com",
        whatsappMessageFr: "Bonjour",
        whatsappMessageAr: "مرحبا",
      },
    });
    expect([401, 403]).toContain(studentResponse.status());

    // Try anonymous
    const anonResponse = await request.put("/api/admin/settings", {
      data: {
        whatsappNumber: "212708787488",
        phoneDisplay: "+212 (0)7 08 78 74 88",
        contactEmail: "hsebridge0@gmail.com",
        websiteUrl: "https://qhsebridge.com",
        whatsappMessageFr: "Bonjour",
        whatsappMessageAr: "مرحبا",
      },
    });
    expect([401, 403]).toContain(anonResponse.status());
  });

  test("empty social field hides icon", async ({ page }) => {
    // Clear TikTok and Facebook
    await page.context().addCookies([
      {
        name: "session",
        value: adminSessionCookie.replace("session=", ""),
        domain: "localhost",
        path: "/",
      },
    ]);

    await page.goto("/admin/settings");
    await expect(page.getByTestId("site-settings-page")).toBeVisible({
      timeout: 30000,
    });
    const closeSidebar = page.getByRole("button", { name: "Close sidebar" });
    if (await closeSidebar.isVisible()) {
      await closeSidebar.click();
    }
    await page.getByTestId("tiktok-input").fill("");
    await page.getByTestId("facebook-input").fill("");
    await page.getByTestId("save-settings-btn").click();
    await expect(page.getByTestId("settings-toast")).toBeVisible();
    await expect.poll(async () => {
      const response = await page.request.get("/api/settings");
      expect(response.ok()).toBeTruthy();
      const settings = await response.json();
      return [settings.tiktokUrl, settings.facebookUrl];
    }).toEqual([null, null]);

    // Check footer - TikTok and Facebook icons should not be visible
    await page.goto("/");
    const footer = page.locator("footer");

    // Instagram should still be visible
    const instagramLink = footer.locator('a[href*="instagram.com"]');
    await expect(instagramLink).toBeVisible({ timeout: 30000 });

    // TikTok should not be visible
    const tiktokLink = footer.locator('a[href*="tiktok.com"]');
    await expect(tiktokLink).toHaveCount(0);
  });

  test("WhatsApp link preview works", async ({ page }) => {
    await page.context().addCookies([
      {
        name: "session",
        value: adminSessionCookie.replace("session=", ""),
        domain: "localhost",
        path: "/",
      },
    ]);

    await page.goto("/admin/settings");
    await expect(page.getByTestId("site-settings-page")).toBeVisible({
      timeout: 30000,
    });
    const closeSidebar = page.getByRole("button", { name: "Close sidebar" });
    if (await closeSidebar.isVisible()) {
      await closeSidebar.click();
    }

    // Update WhatsApp message
    await page.getByTestId("whatsapp-message-fr-input").fill("Bonjour, test message");

    // Check preview link
    const previewLink = page.getByTestId("whatsapp-preview-link");
    await expect(previewLink).toBeVisible();
    await expect(previewLink).toHaveAttribute(
      "href",
      expect.stringContaining(encodeURIComponent("Bonjour, test message"))
    );
  });
});
