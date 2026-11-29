import { test, expect } from "@playwright/test";
import { prisma } from "../src/lib/db";
import { promises as fs } from "fs";
import path from "path";
import { imageStorage } from "../src/lib/image-storage";

test.describe("Category Cover Image Upload", () => {
  let adminSessionCookie: string;
  let studentSessionCookie: string;
  let testCategoryId: string;
  let originalCover: { coverImage: string | null; coverUpdatedAt: Date | null } | null = null;
  let originalCoverFile: Buffer | null = null;

  test.beforeAll(async ({ request }) => {
    // Admin login
    const adminLogin = await request.post("/api/auth/login", {
      form: {
        email: "admin@qhse.local",
        password: "Admin123!",
      },
      maxRedirects: 0,
    });
    expect(adminLogin.status()).toBe(303);
    const adminCookies = adminLogin.headers()["set-cookie"];
    adminSessionCookie = adminCookies?.split(";")[0] || "";

    // Student login
    const studentLogin = await request.post("/api/auth/login", {
      form: {
        email: "student@qhse.local",
        password: "Student123!",
      },
      maxRedirects: 0,
    });
    expect(studentLogin.status()).toBe(303);
    const studentCookies = studentLogin.headers()["set-cookie"];
    studentSessionCookie = studentCookies?.split(";")[0] || "";

    // Get a test category
    const category = await prisma.productCategory.findFirst({
      where: { slug: "protection-tete" },
    });
    if (!category) {
      throw new Error("Test category not found");
    }
    testCategoryId = category.id;
    originalCover = {
      coverImage: category.coverImage,
      coverUpdatedAt: category.coverUpdatedAt,
    };
    if (category.coverImage) {
      originalCoverFile = await fs.readFile(
        path.join(process.cwd(), "uploads", "covers", category.coverImage)
      );
    }
  });

  test.afterAll(async () => {
    if (!testCategoryId || !originalCover) {
      return;
    }

    const category = await prisma.productCategory.findUnique({
      where: { id: testCategoryId },
      select: { coverImage: true },
    });
    if (category?.coverImage && category.coverImage !== originalCover.coverImage) {
      await imageStorage.deleteImage(category.coverImage, "covers");
    }
    if (originalCover.coverImage && originalCoverFile) {
      const coverPath = path.join(
        process.cwd(),
        "uploads",
        "covers",
        originalCover.coverImage
      );
      await fs.mkdir(path.dirname(coverPath), { recursive: true });
      await fs.writeFile(coverPath, originalCoverFile);
    }
    await prisma.productCategory.update({
      where: { id: testCategoryId },
      data: originalCover,
    });
  });

  test("admin uploads category cover → public catalogue shows new image", async ({
    page,
  }) => {
    // Set admin cookie
    await page.context().addCookies([
      {
        name: "session",
        value: adminSessionCookie.replace("session=", ""),
        domain: "localhost",
        path: "/",
      },
    ]);

    // Navigate to admin categories page
    await page.goto("/admin/boutique/categories");
    await expect(page.getByTestId("category-card-protection-tete")).toBeVisible({
      timeout: 30000,
    });
    const closeSidebar = page.getByRole("button", { name: "Close sidebar" });
    if (await closeSidebar.isVisible()) {
      await closeSidebar.click();
    }

    // Open cover manager
    await page.getByTestId("toggle-cover-protection-tete").click();
    await expect(page.getByTestId("cover-manager-protection-tete")).toBeVisible();

    // Create a test image (1x1 PNG)
    const pngBuffer = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
      "base64"
    );
    // Upload image
    const fileInput = page.getByTestId("file-input");
    await fileInput.setInputFiles({
      name: "test-cover.png",
      mimeType: "image/png",
      buffer: pngBuffer,
    });

    // Wait for upload to complete
    await expect(page.getByTestId("change-image-btn")).not.toBeDisabled();
    await page.waitForTimeout(1000);

    // Verify category was updated in DB
    const updatedCategory = await prisma.productCategory.findUnique({
      where: { id: testCategoryId },
      select: { coverImage: true, coverUpdatedAt: true },
    });
    expect(updatedCategory?.coverImage).toBeTruthy();
    expect(updatedCategory?.coverUpdatedAt).toBeTruthy();

    // Navigate to public catalogue
    await page.goto("/boutique");
    const categoryCard = page.getByTestId("category-card-protection-tete");
    await expect(categoryCard).toBeVisible({ timeout: 30000 });

    // Verify image src contains the uploaded filename
    const img = categoryCard.locator("img").first();
    const src = await img.getAttribute("src");
    expect(src).toContain("/api/images/covers/");
    expect(src).toContain(updatedCategory!.coverImage!);
    expect(src).toContain("?v="); // Cache busting
  });

  test("admin resets cover → default image shown", async ({ page }) => {
    // Set admin cookie
    await page.context().addCookies([
      {
        name: "session",
        value: adminSessionCookie.replace("session=", ""),
        domain: "localhost",
        path: "/",
      },
    ]);

    await page.goto("/admin/boutique/categories");
    await expect(page.getByTestId("category-card-protection-tete")).toBeVisible({
      timeout: 30000,
    });
    const closeSidebar = page.getByRole("button", { name: "Close sidebar" });
    if (await closeSidebar.isVisible()) {
      await closeSidebar.click();
    }
    await page.getByTestId("toggle-cover-protection-tete").click();

    // Click reset button
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByTestId("reset-image-btn").click();

    // Wait for reset to complete
    await page.waitForTimeout(1000);

    // Verify DB reset
    const category = await prisma.productCategory.findUnique({
      where: { id: testCategoryId },
      select: { coverImage: true, coverUpdatedAt: true },
    });
    expect(category?.coverImage).toBeNull();
    expect(category?.coverUpdatedAt).toBeNull();

    // Verify default image shown on public page
    await page.goto("/boutique");
    const categoryCard = page.getByTestId("category-card-protection-tete");
    const img = categoryCard.locator("img").first();
    const src = await img.getAttribute("src");
    expect(src).toContain("/images/boutique/categories/protection-tete.svg");
  });

  test("non-admin gets 401/403", async ({ request }) => {
    // Try with student session
    const uploadResponse = await request.post(
      `/api/admin/boutique/categories/${testCategoryId}/cover`,
      {
        headers: { Cookie: studentSessionCookie },
        multipart: {
          file: {
            name: "test.png",
            mimeType: "image/png",
            buffer: Buffer.from("fake"),
          },
        },
      }
    );
    expect([401, 403]).toContain(uploadResponse.status());

    // Try anonymous
    const anonResponse = await request.post(
      `/api/admin/boutique/categories/${testCategoryId}/cover`,
      {
        multipart: {
          file: {
            name: "test.png",
            mimeType: "image/png",
            buffer: Buffer.from("fake"),
          },
        },
      }
    );
    expect([401, 403]).toContain(anonResponse.status());
  });

  test("wrong file type rejected", async ({ request }) => {
    // Try uploading SVG (not allowed)
    const svgBuffer = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100"/></svg>'
    );

    const response = await request.post(
      `/api/admin/boutique/categories/${testCategoryId}/cover`,
      {
        headers: { Cookie: adminSessionCookie },
        multipart: {
          file: {
            name: "test.svg",
            mimeType: "image/svg+xml",
            buffer: svgBuffer,
          },
        },
      }
    );
    expect(response.status()).toBe(500);
    const data = await response.json();
    expect(data.error).toContain("Invalid image type");
  });

  test("oversize file rejected", async ({ request }) => {
    // Create 3MB file (over 2MB limit)
    const largeBuffer = Buffer.alloc(3 * 1024 * 1024, 0xff);
    // Add PNG header
    largeBuffer[0] = 0x89;
    largeBuffer[1] = 0x50;
    largeBuffer[2] = 0x4e;
    largeBuffer[3] = 0x47;

    const response = await request.post(
      `/api/admin/boutique/categories/${testCategoryId}/cover`,
      {
        headers: { Cookie: adminSessionCookie },
        multipart: {
          file: {
            name: "large.png",
            mimeType: "image/png",
            buffer: largeBuffer,
          },
        },
      }
    );
    expect(response.status()).toBe(500);
    const data = await response.json();
    expect(data.error).toContain("too large");
  });

  test("fake extension file rejected (magic byte validation)", async ({
    request,
  }) => {
    // File named .png but actually a text file
    const fakeBuffer = Buffer.from("This is not a PNG file");

    const response = await request.post(
      `/api/admin/boutique/categories/${testCategoryId}/cover`,
      {
        headers: { Cookie: adminSessionCookie },
        multipart: {
          file: {
            name: "fake.png",
            mimeType: "image/png",
            buffer: fakeBuffer,
          },
        },
      }
    );
    expect(response.status()).toBe(500);
    const data = await response.json();
    expect(data.error).toContain("Invalid image type");
  });
});
