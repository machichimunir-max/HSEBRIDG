import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const dryRun = process.argv.includes("--dry-run");

const sections = [
  { slug: "particuliers-formations-hse", titleFr: "Formation HSE complète", titleAr: "تكوين HSE الكامل", titleEn: "Complete HSE Training", href: "/formations/hse-complete", audience: "INDIVIDUAL" as const, sortOrder: 1, isPublished: true },
  { slug: "particuliers-energie-solaire", titleFr: "Énergie solaire", titleAr: "الطاقة الشمسية", titleEn: "Solar Energy", href: "/formations", audience: "INDIVIDUAL" as const, sortOrder: 2, isPublished: false },
  { slug: "particuliers-langues", titleFr: "Langues", titleAr: "اللغات", titleEn: "Languages", href: "/formations", audience: "INDIVIDUAL" as const, sortOrder: 3, isPublished: false },
  { slug: "particuliers-boutique", titleFr: "Boutique EPI/EPC", titleAr: "متجر EPI/EPC", titleEn: "EPI/EPC Store", href: "/boutique", audience: "INDIVIDUAL" as const, sortOrder: 4, isPublished: true },
  { slug: "entreprises-formations", titleFr: "Formations entreprises", titleAr: "تكوينات الشركات", titleEn: "Corporate Training", href: "/formations", audience: "COMPANY" as const, sortOrder: 5, isPublished: true },
  { slug: "entreprises-devis", titleFr: "Demander un devis", titleAr: "طلب عرض أسعار", titleEn: "Request a Quote", href: "/formations", audience: "COMPANY" as const, sortOrder: 6, isPublished: true },
  { slug: "entreprises-recrutement", titleFr: "Recrutement", titleAr: "التوظيف", titleEn: "Recruitment", href: "/recrutement", audience: "COMPANY" as const, sortOrder: 7, isPublished: true },
];

async function main() {
  console.log(dryRun ? "DRY RUN: no database changes" : "APPLY: seeding HomepageSection");
  console.log(`Homepage sections: ${sections.length}`);
  if (dryRun) {
    await prisma.$disconnect();
    return;
  }
  for (const section of sections) {
    await prisma.homepageSection.upsert({
      where: { slug: section.slug },
      create: section,
      update: section,
    });
  }
  console.log("Phase 4 homepage seed complete.");
  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
