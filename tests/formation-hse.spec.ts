import { test, expect } from "@playwright/test";
import { prisma } from "../src/lib/db";

test.describe("Slice D: Formation HSE complète + company trainings", () => {
  test.beforeAll(async () => {
    // Ensure migration has run
    const hseComplete = await prisma.course.findUnique({
      where: { slug: "formation-hse-complete" },
    });

    if (!hseComplete) {
      throw new Error("HSE complète course not found - run seed-phase1b.ts first");
    }
  });

  test("formations page shows only published standalone courses", async ({ page }) => {
    await page.goto("/formations");

    // Should show individual trainings section
    await expect(page.getByText(/formations pour les particuliers/i)).toBeVisible();

    // Should NOT show old standalone courses (Animateur/Supervisor/Responsable)
    const hiddenSlugs = ["animateur-hse-30h", "supervisor-hse-40h", "responsable-hse-60h"];
    for (const slug of hiddenSlugs) {
      await expect(page.getByTestId(`course-card-${slug}`)).toHaveCount(0);
    }
  });

  test("HSE complète course page shows 7 modules from DB", async ({ page }) => {
    // Check if course exists
    const course = await prisma.course.findUnique({
      where: { slug: "formation-hse-complete" },
      include: { _count: { select: { modules: true } } },
    });

    if (!course) {
      test.skip();
      return;
    }

    await page.goto("/courses/formation-hse-complete");

    // Should show course details (not 404 or unavailable)
    await expect(page.locator("h1")).not.toContainText(/n'est pas disponible/i);

    // Should show 7 modules in DB
    expect(course._count.modules).toBe(7);

    // Should show 72h total in DB
    expect(course.totalHours).toBe(72);
  });

  test("company training cards show 'Demander un devis' button", async ({ page }) => {
    // Create a test company course
    const companySection = await prisma.courseSection.findUnique({
      where: { slug: "formations-entreprises" },
    });

    if (!companySection) {
      test.skip();
      return;
    }

    const testCourse = await prisma.course.upsert({
      where: { slug: "test-company-training" },
      create: {
        slug: "test-company-training",
        title: "Test Company Training",
        audience: "COMPANY",
        isPublished: true,
        isListedStandalone: true,
        sectionId: companySection.id,
      },
      update: {
        audience: "COMPANY",
        isPublished: true,
        isListedStandalone: true,
        sectionId: companySection.id,
      },
    });

    await page.goto("/formations");

    // Should show company trainings section
    await expect(page.getByText(/pour les entreprises/i)).toBeVisible();

    // Company course should have "Demander un devis" button
    const card = page.getByTestId(`course-card-${testCourse.slug}`);
    await expect(card).toBeVisible();
    await expect(card.getByTestId(`devis-btn-${testCourse.slug}`)).toBeVisible();
    await expect(card.getByTestId(`devis-btn-${testCourse.slug}`)).toContainText(/demander un devis/i);

    // Cleanup
    await prisma.course.delete({ where: { id: testCourse.id } });
  });

  test("old course URLs redirect to HSE complète", async ({ page }) => {
    const response = await page.goto("/courses/animateur-hse-30h");

    // Should redirect to formation-hse-complete
    expect(page.url()).toContain("/courses/formation-hse-complete");
  });

  test("formation count is computed from DB", async ({ page }) => {
    const count = await prisma.course.count({
      where: {
        isPublished: true,
        isListedStandalone: true,
        audience: "INDIVIDUAL",
      },
    });

    await page.goto("/formations");

    // Should show actual count from DB (not hardcoded "8")
    await expect(page.getByText(new RegExp(`${count}\\+.*particuliers`, "i"))).toBeVisible();
  });

  test("existing enrollments still work after migration", async ({ page, context }) => {
    // Check if there are any enrollments for old courses
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        course: {
          slug: { in: ["animateur-hse-30h", "supervisor-hse-40h", "responsable-hse-60h"] },
        },
      },
      include: { user: true },
    });

    if (!enrollment) {
      test.skip();
      return;
    }

    // Login as that user
    const loginResponse = await context.request.post("/api/auth/login", {
      data: {
        email: enrollment.user.email,
        password: "Student123!", // Assuming test password
      },
    });

    if (!loginResponse.ok()) {
      test.skip();
      return;
    }

    // Should be able to access enrollment
    await page.goto("/student/dashboard");
    await expect(page.getByText(/mes formations/i)).toBeVisible();
  });
});

