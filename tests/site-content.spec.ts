import { test, expect } from "@playwright/test";
import { prisma } from "../src/lib/db";

test.describe("Slice C: Dynamic content blocks", () => {
  test.beforeAll(async () => {
    // Ensure content blocks exist
    const blockCount = await prisma.contentBlock.count();
    if (blockCount === 0) {
      throw new Error("Content blocks not seeded - run seed-content-blocks.ts first");
    }
  });

  test("content blocks API returns computed stats from DB", async ({ request }) => {
    const response = await request.get("/api/content/blocks");
    expect(response.ok()).toBeTruthy();

    const data = await response.json();
    expect(data.blocks).toBeDefined();
    expect(data.computed).toBeDefined();

    // Stats block should have computed counts
    const statsBlock = data.blocks["home-stats"];
    expect(statsBlock).toBeDefined();
    expect(statsBlock.metadata.formationsCount).toMatch(/\d+\+/);
    expect(statsBlock.metadata.productsCount).toMatch(/\d+\+/);
  });

  test("admin can update content block", async ({ request, context }) => {
    // Admin login
    const loginResponse = await request.post("/api/auth/login", {
      data: { email: "admin@qhse.local", password: "Admin123!" },
    });
    expect(loginResponse.ok()).toBeTruthy();
    const cookies = loginResponse.headers()["set-cookie"];
    const sessionCookie = cookies?.split(";")[0] || "";

    // Update hero block
    const updateResponse = await request.put("/api/admin/content/blocks/home-hero", {
      headers: { Cookie: sessionCookie },
      data: {
        titleFr: "Test Hero Title",
        titleAr: "عنوان اختبار البطل",
        bodyFr: "Test body",
        bodyAr: "نص الاختبار",
        metadata: { ctaPrimaryFr: "Test CTA", ctaPrimaryAr: "زر اختبار" },
        isVisible: true,
        sortOrder: 1,
      },
    });
    expect(updateResponse.ok()).toBeTruthy();

    // Restore original
    await request.put("/api/admin/content/blocks/home-hero", {
      headers: { Cookie: sessionCookie },
      data: {
        titleFr: "Votre Partenaire d'Excellence en Santé, Sécurité & Environnement",
        titleAr: "شريككم للتميز في الصحة والسلامة والبيئة",
        bodyFr: "Formation certifiante, équipements de protection professionnels et recrutement de talents HSE qualifiés — tout ce dont votre entreprise a besoin pour garantir la sécurité sur vos sites.",
        bodyAr: "تدريب معتمد، معدات حماية احترافية، وتوظيف مواهب HSE مؤهلة — كل ما تحتاجه شركتك لضمان السلامة في مواقعك.",
        metadata: {
          ctaPrimaryFr: "Découvrir nos formations",
          ctaPrimaryAr: "اكتشف تدريباتنا",
          ctaSecondaryFr: "Demander un devis EPI",
          ctaSecondaryAr: "طلب عرض سعر EPI",
        },
        isVisible: true,
        sortOrder: 1,
      },
    });
  });

  test("non-admin cannot access admin content API", async ({ request }) => {
    // Student login
    const loginResponse = await request.post("/api/auth/login", {
      data: { email: "student@qhse.local", password: "Student123!" },
    });
    expect(loginResponse.ok()).toBeTruthy();
    const cookies = loginResponse.headers()["set-cookie"];
    const sessionCookie = cookies?.split(";")[0] || "";

    const response = await request.get("/api/admin/content/blocks", {
      headers: { Cookie: sessionCookie },
    });
    expect([401, 403]).toContain(response.status());
  });

  test("computed counts reflect DB state", async ({ request }) => {
    // Get actual counts from DB
    const formationsCount = await prisma.course.count({
      where: { isPublished: true, isListedStandalone: true },
    });
    const productsCount = await prisma.productCategory.count({
      where: { isVisible: true },
    });

    // Fetch from API
    const response = await request.get("/api/content/blocks");
    const data = await response.json();

    // Should match
    expect(data.computed.formationsCount).toBe(formationsCount);
    expect(data.computed.productsCount).toBe(productsCount);
  });
});
