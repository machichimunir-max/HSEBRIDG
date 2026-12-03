import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function publishEnglishCourse() {
  console.log("🔍 Recherche de la formation Anglais...\n");

  const course = await prisma.course.findUnique({
    where: { slug: "anglais" },
    include: {
      modules: { orderBy: { order: "asc" } },
      section: true,
    },
  });

  if (!course) {
    console.log("❌ Formation Anglais introuvable dans la DB");
    console.log("💡 Run: npx tsx prisma/seed-phase1b.ts");
    return;
  }

  console.log("📚 Formation trouvée:");
  console.log("   Titre:", course.title);
  console.log("   Section:", course.section?.nameFr);
  console.log("   Statut:", course.isPublished ? "✅ PUBLIÉE" : "❌ DRAFT");
  console.log("   Audience:", course.audience);
  console.log("   Modes:", course.allowedModes.join(", "));
  console.log("   Modules:", course.modules.length);
  console.log("");

  course.modules.forEach((m, i) => {
    console.log(`   ${i + 1}. ${m.title}`);
  });

  if (!course.isPublished) {
    console.log("\n🚀 Publication de la formation...");
    await prisma.course.update({
      where: { id: course.id },
      data: { isPublished: true },
    });
    console.log("✅ Formation Anglais publiée!");
  } else {
    console.log("\n✅ La formation est déjà publiée");
  }

  // Check section visibility
  const section = await prisma.courseSection.findUnique({
    where: { slug: "langues" },
  });

  if (section && !section.isPublished) {
    console.log("\n⚠️  Section 'Langues' est en DRAFT");
    console.log("🚀 Publication de la section...");
    await prisma.courseSection.update({
      where: { id: section.id },
      data: { isPublished: true },
    });
    console.log("✅ Section publiée!");
  }

  console.log("\n🎉 Formation Anglais prête!");
  console.log("🌐 Visible sur: https://online-course-platform-topaz.vercel.app/formations");
}

publishEnglishCourse()
  .catch((e) => {
    console.error("❌ Erreur:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
