import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const dryRun = process.argv.includes("--dry-run");

/**
 * Slice D: Formation HSE complète + company trainings
 *
 * Changes:
 * 1. Hide old standalone courses (Animateur/Supervisor/Responsable): isListedStandalone=false
 * 2. Mark company trainings (Levage/Inspecteur/Hauteur/SST/Espaces confinés): audience=COMPANY
 * 3. Keep HSE complète course as is (already DRAFT, 72h, 7 modules)
 */

async function migrateSliceD() {
  console.log(dryRun ? "=== DRY RUN MODE ===" : "=== EXECUTING MIGRATION ===");
  console.log("\nSlice D: Formation HSE complète + company trainings\n");

  // Check if HSE complète course exists
  const hseComplete = await prisma.course.findUnique({
    where: { slug: "formation-hse-complete" },
    include: { _count: { select: { modules: true } } },
  });

  if (hseComplete) {
    console.log(`✓ Formation HSE complète exists (${hseComplete._count.modules} modules, ${hseComplete.totalHours || 0}h)`);
  } else {
    console.log("⚠️  Formation HSE complète NOT FOUND - run seed-phase1b.ts first");
    process.exit(1);
  }

  // Check for old standalone courses that should be hidden
  const coursesToHide = [
    "animateur-hse-30h",
    "supervisor-hse-40h",
    "responsable-hse-60h"
  ];

  console.log("\n1. Hiding old standalone courses (Animateur/Supervisor/Responsable):");
  for (const slug of coursesToHide) {
    const course = await prisma.course.findUnique({
      where: { slug },
      select: { id: true, slug: true, title: true, isListedStandalone: true },
    });

    if (course) {
      if (course.isListedStandalone) {
        console.log(`  - ${slug}: setting isListedStandalone=false`);
        if (!dryRun) {
          await prisma.course.update({
            where: { id: course.id },
            data: { isListedStandalone: false },
          });
        }
      } else {
        console.log(`  - ${slug}: already hidden`);
      }
    } else {
      console.log(`  - ${slug}: not found (OK if not seeded)`);
    }
  }

  // Company training slugs (these should be COMPANY audience)
  const companyTrainingSlugs = [
    "supervisor-levage-35h",
    "inspecteur-hse-40h",
    "travail-hauteur-20h",
    "sst-secourisme-25h",
    "espaces-confines-30h"
  ];

  console.log("\n2. Setting company trainings to audience=COMPANY:");

  // Get the formations-entreprises section
  const companySection = await prisma.courseSection.findUnique({
    where: { slug: "formations-entreprises" },
    select: { id: true },
  });

  if (!companySection) {
    console.log("⚠️  Section 'formations-entreprises' not found - will be created");
  }

  for (const slug of companyTrainingSlugs) {
    const course = await prisma.course.findUnique({
      where: { slug },
      select: { id: true, slug: true, title: true, audience: true, sectionId: true },
    });

    if (course) {
      const needsUpdate = course.audience !== "COMPANY" || (companySection && course.sectionId !== companySection.id);
      if (needsUpdate) {
        console.log(`  - ${slug}: setting audience=COMPANY, section=formations-entreprises`);
        if (!dryRun) {
          await prisma.course.update({
            where: { id: course.id },
            data: {
              audience: "COMPANY",
              sectionId: companySection?.id,
            },
          });
        }
      } else {
        console.log(`  - ${slug}: already COMPANY`);
      }
    } else {
      console.log(`  - ${slug}: not found (needs to be created separately)`);
    }
  }

  console.log("\n3. Formation HSE complète status:");
  console.log(`  - Slug: ${hseComplete.slug}`);
  console.log(`  - Published: ${hseComplete.isPublished}`);
  console.log(`  - Standalone: ${hseComplete.isListedStandalone}`);
  console.log(`  - Audience: ${hseComplete.audience}`);
  console.log(`  - Modules: ${hseComplete._count.modules}`);

  // Publish the HSE complète course if not already published
  if (!hseComplete.isPublished) {
    console.log("\n4. Publishing Formation HSE complète:");
    if (!dryRun) {
      await prisma.course.update({
        where: { id: hseComplete.id },
        data: { isPublished: true },
      });
      console.log("  ✓ Course published");
    } else {
      console.log("  - Would publish the course");
    }
  }

  console.log(dryRun ? "\n=== DRY RUN COMPLETE ===" : "\n=== MIGRATION COMPLETE ===");
}

migrateSliceD()
  .catch((e) => {
    console.error("Migration failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

