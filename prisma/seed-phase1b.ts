import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const dryRun = process.argv.includes("--dry-run");

const sections = [
  {
    slug: "formation-hse",
    nameFr: "Formation HSE",
    nameAr: "تكوين HSE",
    nameEn: "HSE Training",
    audience: "INDIVIDUAL" as const,
    sortOrder: 1,
  },
  {
    slug: "formations-entreprises",
    nameFr: "Formations entreprises",
    nameAr: "تكوينات الشركات",
    nameEn: "Corporate Training",
    audience: "COMPANY" as const,
    sortOrder: 2,
  },
  {
    slug: "energie-solaire",
    nameFr: "Énergie solaire",
    nameAr: "الطاقة الشمسية",
    nameEn: "Solar Energy",
    audience: "INDIVIDUAL" as const,
    sortOrder: 3,
  },
  {
    slug: "langues",
    nameFr: "Langues",
    nameAr: "اللغات",
    nameEn: "Languages",
    audience: "BOTH" as const,
    sortOrder: 4,
  },
];

const hseModules = [
  {
    code: "M1",
    titleFr: "Fondamentaux HSE",
    titleAr: "أساسيات HSE",
    titleEn: "HSE Fundamentals",
    weekFrom: 1,
    weekTo: 2,
    hours: 12,
    topics: [
      "Rôle de l'HSE & inspections",
      "Danger, risque, accident",
      "Code du travail (loi 65-99)",
      "Matrice d'évaluation des risques",
    ],
  },
  {
    code: "M2",
    titleFr: "Risques critiques",
    titleAr: "المخاطر الكبرى",
    titleEn: "Critical Risks",
    weekFrom: 3,
    weekTo: 6,
    hours: 24,
    topics: ["Travail en hauteur", "Électricité & consignation", "Levage, engins, excavation", "Espaces confinés, travail à chaud"],
  },
  {
    code: "M3",
    titleFr: "Documentation HSE",
    titleAr: "الوثائق ديال HSE",
    titleEn: "HSE Documentation",
    weekFrom: 7,
    weekTo: 8,
    hours: 12,
    topics: ["Permis de travail, JSA", "Rapport d'incident, arbre des causes", "Toolbox (quart d'heure sécurité)", "Plan HSE, registres, reporting"],
  },
  {
    code: "M4",
    titleFr: "SST – Secourisme",
    titleAr: "الإسعافات الأولية",
    titleEn: "First Aid",
    weekFrom: 9,
    weekTo: 9,
    hours: 6,
    topics: ["Protéger, examiner, alerter", "PLS, hémorragies, brûlures", "Massage cardiaque (RCP)", "Mises en situation"],
  },
  {
    code: "M5",
    titleFr: "Lutte contre l'incendie",
    titleAr: "مكافحة الحرائق",
    titleEn: "Fire Fighting",
    weekFrom: 10,
    weekTo: 10,
    hours: 6,
    topics: ["Triangle du feu, classes de feux", "Types d'extincteurs", "Plan d'évacuation", "Exercice d'extinction réel"],
  },
  {
    code: "M6",
    titleFr: "Environnement",
    titleAr: "البيئة والتسيير",
    titleEn: "Environment",
    weekFrom: 11,
    weekTo: 11,
    hours: 6,
    topics: ["Gestion des déchets, pollution", "ISO 14001 / ISO 45001", "Indicateurs (TF, TG)", "Inspections et audit"],
  },
  {
    code: "Final",
    titleFr: "Projet & examens",
    titleAr: "المشروع والامتحانات",
    titleEn: "Project & Exams",
    weekFrom: 12,
    weekTo: 12,
    hours: 6,
    topics: ["Projet : plan HSE d'un chantier", "Examen écrit HSE", "Évaluations SST & incendie", "Remise des 3 certificats"],
  },
];

async function main() {
  console.log(dryRun ? "DRY RUN: no database changes" : "APPLY: updating Phase 1B seed");

  for (const section of sections) {
    const existing = await prisma.courseSection.findUnique({ where: { slug: section.slug } });
    console.log(`${existing ? "UPDATE" : "CREATE"} section ${section.slug}`);
  }

  const existingHse = await prisma.course.findUnique({ where: { slug: "formation-hse-complete" } });
  console.log(`${existingHse ? "UPDATE" : "CREATE"} course formation-hse-complete (DRAFT)`);

  if (dryRun) {
    console.log(`Modules: ${hseModules.length}; total hours: ${hseModules.reduce((sum, module) => sum + module.hours, 0)}`);
    return;
  }

  for (const section of sections) {
    await prisma.courseSection.upsert({
      where: { slug: section.slug },
      create: section,
      update: section,
    });
  }

  const formationSection = await prisma.courseSection.findUniqueOrThrow({ where: { slug: "formation-hse" } });
  const hseCourse = await prisma.course.upsert({
    where: { slug: "formation-hse-complete" },
    create: {
      title: "Formation HSE complète",
      slug: "formation-hse-complete",
      shortDescription: "3 mois, 72 heures, 3 certificats",
      description: "Programme complet HSE pour les particuliers.",
      category: "HSE",
      level: "Tous niveaux",
      duration: 4320,
      price: null,
      isFree: false,
      isPublished: false,
      sectionId: formationSection.id,
      audience: "INDIVIDUAL",
      salesMode: "ENROLL",
      contentLanguage: "fr",
      isListedStandalone: true,
      totalHours: 72,
      durationWeeks: 12,
      sessionsPerWeek: 3,
      hoursPerSession: 2,
      allowedModes: ["ONLINE", "ONSITE"],
    },
    update: {
      title: "Formation HSE complète",
      sectionId: formationSection.id,
      audience: "INDIVIDUAL",
      salesMode: "ENROLL",
      contentLanguage: "fr",
      isListedStandalone: true,
      totalHours: 72,
      durationWeeks: 12,
      sessionsPerWeek: 3,
      hoursPerSession: 2,
      allowedModes: ["ONLINE", "ONSITE"],
    },
  });

  for (const [index, moduleSeed] of hseModules.entries()) {
    await prisma.module.upsert({
      where: { courseId_order: { courseId: hseCourse.id, order: index + 1 } },
      create: {
        courseId: hseCourse.id,
        title: moduleSeed.titleFr,
        titleFr: moduleSeed.titleFr,
        titleAr: moduleSeed.titleAr,
        titleEn: moduleSeed.titleEn,
        description: moduleSeed.topics.join("; "),
        order: index + 1,
        code: moduleSeed.code,
        weekFrom: moduleSeed.weekFrom,
        weekTo: moduleSeed.weekTo,
        hours: moduleSeed.hours,
        topics: moduleSeed.topics,
      },
      update: {
        title: moduleSeed.titleFr,
        titleFr: moduleSeed.titleFr,
        titleAr: moduleSeed.titleAr,
        titleEn: moduleSeed.titleEn,
        description: moduleSeed.topics.join("; "),
        code: moduleSeed.code,
        weekFrom: moduleSeed.weekFrom,
        weekTo: moduleSeed.weekTo,
        hours: moduleSeed.hours,
        topics: moduleSeed.topics,
      },
    });
  }

  // Copy existing lesson content into the new program. Never move or delete source lessons.
  const sourceHse = await prisma.course.findUnique({
    where: { slug: "hse-fondamentaux-chantier" },
    include: { modules: { orderBy: { order: "asc" }, include: { lessons: { orderBy: { order: "asc" }, include: { videoMetadata: true } } } } },
  });
  const sourceFire = await prisma.course.findUnique({
    where: { slug: "prevention-risques-incendie" },
    include: { modules: { orderBy: { order: "asc" }, include: { lessons: { orderBy: { order: "asc" }, include: { videoMetadata: true } } } } },
  });

  const copyLessons = async (targetCode: string, sourceLessons: Array<{ title: string; description: string | null; content: string | null; durationSeconds: number | null; status: "DRAFT" | "PUBLISHED" | "ARCHIVED"; isPreview: boolean; videoMetadata: { videoProvider: "LOCAL" | "VDOCIPHER" | "BUNNY"; providerVideoId: string; duration: number | null; thumbnail: string | null } | null }>) => {
    const targetModule = await prisma.module.findFirst({ where: { courseId: hseCourse.id, code: targetCode } });
    if (!targetModule) return;
    for (const [lessonIndex, sourceLesson] of sourceLessons.entries()) {
      const existing = await prisma.lesson.findFirst({
        where: { moduleId: targetModule.id, title: sourceLesson.title },
      });
      if (existing) continue;
      await prisma.lesson.create({
        data: {
          moduleId: targetModule.id,
          title: sourceLesson.title,
          description: sourceLesson.description,
          content: sourceLesson.content,
          durationSeconds: sourceLesson.durationSeconds,
          order: lessonIndex + 1,
          status: sourceLesson.status,
          isPreview: sourceLesson.isPreview,
          ...(sourceLesson.videoMetadata
            ? {
                videoMetadata: {
                  create: {
                    videoProvider: sourceLesson.videoMetadata.videoProvider,
                    providerVideoId: sourceLesson.videoMetadata.providerVideoId,
                    duration: sourceLesson.videoMetadata.duration,
                    thumbnail: sourceLesson.videoMetadata.thumbnail,
                  },
                },
              }
            : {}),
        },
      });
    }
  };

  if (sourceHse) {
    await copyLessons("M1", sourceHse.modules[0]?.lessons ?? []);
    await copyLessons("M2", sourceHse.modules[1]?.lessons ?? []);
  }
  if (sourceFire) {
    await copyLessons("M5", sourceFire.modules.flatMap((module) => module.lessons));
  }

  await prisma.courseInfoItem.deleteMany({ where: { courseId: hseCourse.id } });
  await prisma.courseInfoItem.createMany({
    data: [
      ...[
        ["Débutants qui veulent entrer dans l'HSE", "المبتدئون الراغبون في دخول مجال HSE", "Beginners who want to enter HSE"],
        ["Techniciens, ouvriers, chefs d'équipe", "تقنيون وعمال ورؤساء فرق", "Technicians, workers and team leaders"],
        ["Diplômés à la recherche d'un emploi", "الخريجون الباحثون عن عمل", "Graduates looking for a job"],
        ["Aucun prérequis", "لا يشترط أي متطلب مسبق", "No prerequisites"],
      ].map(([labelFr, labelAr, labelEn], sortOrder) => ({
        courseId: hseCourse.id,
        kind: "AUDIENCE" as const,
        labelFr,
        labelAr,
        labelEn,
        sortOrder,
      })),
      ...[
        ["3 certificats de fin de formation", "3 شهادات في نهاية التكوين", "3 end-of-training certificates"],
        ["Modèles de documents HSE", "نماذج وثائق HSE", "HSE document templates"],
        ["Accompagnement vers l'emploi", "مواكبة نحو الإدماج المهني", "Employment support"],
      ].map(([labelFr, labelAr, labelEn], sortOrder) => ({
        courseId: hseCourse.id,
        kind: "OUTCOME" as const,
        labelFr,
        labelAr,
        labelEn,
        sortOrder,
      })),
    ],
  });

  const certificateSeeds = [
    {
      slug: "formation-hse",
      nameFr: "Formation HSE",
      nameAr: "تكوين HSE",
      nameEn: "HSE Training",
      subtitleFr: "Risques, prévention, management",
      subtitleAr: "المخاطر والوقاية والتسيير",
      subtitleEn: "Risks, prevention, management",
      requiresWrittenExam: true,
      requiresPracticalValidation: false,
      moduleCodes: ["M1", "M2", "M3", "M6"],
    },
    {
      slug: "sst-secourisme",
      nameFr: "SST – Secourisme",
      nameAr: "الإسعافات الأولية",
      nameEn: "First Aid",
      subtitleFr: "Protéger, alerter, secourir",
      subtitleAr: "حماية وتنبيه وإسعاف",
      subtitleEn: "Protect, alert, rescue",
      requiresWrittenExam: false,
      requiresPracticalValidation: true,
      moduleCodes: ["M4"],
    },
    {
      slug: "lutte-incendie",
      nameFr: "Lutte contre l'incendie",
      nameAr: "مكافحة الحرائق",
      nameEn: "Fire Fighting",
      subtitleFr: "Extincteurs, évacuation",
      subtitleAr: "المطفآت والإخلاء",
      subtitleEn: "Extinguishers, evacuation",
      requiresWrittenExam: false,
      requiresPracticalValidation: true,
      moduleCodes: ["M5"],
    },
  ];

  for (const [sortOrder, certificate] of certificateSeeds.entries()) {
    const created = await prisma.certificateType.upsert({
      where: { courseId_slug: { courseId: hseCourse.id, slug: certificate.slug } },
      create: {
        courseId: hseCourse.id,
        slug: certificate.slug,
        nameFr: certificate.nameFr,
        nameAr: certificate.nameAr,
        nameEn: certificate.nameEn,
        subtitleFr: certificate.subtitleFr,
        subtitleAr: certificate.subtitleAr,
        subtitleEn: certificate.subtitleEn,
        requiresWrittenExam: certificate.requiresWrittenExam,
        requiresPracticalValidation: certificate.requiresPracticalValidation,
        sortOrder,
      },
      update: {
        nameFr: certificate.nameFr,
        nameAr: certificate.nameAr,
        nameEn: certificate.nameEn,
        subtitleFr: certificate.subtitleFr,
        subtitleAr: certificate.subtitleAr,
        subtitleEn: certificate.subtitleEn,
        requiresWrittenExam: certificate.requiresWrittenExam,
        requiresPracticalValidation: certificate.requiresPracticalValidation,
        sortOrder,
      },
    });
    await prisma.certificateTypeModule.deleteMany({ where: { certificateTypeId: created.id } });
    for (const code of certificate.moduleCodes) {
      const module = await prisma.module.findFirst({ where: { courseId: hseCourse.id, code } });
      if (module) {
        await prisma.certificateTypeModule.create({
          data: { certificateTypeId: created.id, moduleId: module.id },
        });
      }
    }
  }

  const solarSection = await prisma.courseSection.findUniqueOrThrow({ where: { slug: "energie-solaire" } });
  const solarCourse = await prisma.course.upsert({
    where: { slug: "energie-solaire" },
    create: {
      title: "Énergie solaire",
      slug: "energie-solaire",
      shortDescription: "Créer une entreprise dans le solaire",
      description: "Contenu à compléter par l'administrateur.",
      isPublished: false,
      sectionId: solarSection.id,
      audience: "INDIVIDUAL",
      salesMode: "ENROLL",
      contentLanguage: "fr",
      allowedModes: ["ONLINE"],
    },
    update: { sectionId: solarSection.id, audience: "INDIVIDUAL", salesMode: "ENROLL", contentLanguage: "fr", allowedModes: ["ONLINE"] },
  });
  const solarModules = [
    ["Marché et opportunités", "الخطة والسوق والطاقة الشمسية", "Market and opportunities"],
    ["Bases techniques photovoltaïques", "أساسيات تقنيات الطاقة الشمسية", "PV technical basics"],
    ["Sécurité chantier solaire", "السلامة في مواقع الطاقة الشمسية", "Solar site safety"],
    ["Cadre réglementaire marocain", "الإطار التنظيمي المغربي (À valider)", "Moroccan regulatory framework (placeholder)"],
    ["Créer une entreprise", "إنشاء الشركة", "Creating the company"],
    ["Vente et suivi de projet", "بيع ومتابعة المشروع", "Selling and following a project"],
  ];
  for (const [index, names] of solarModules.entries()) {
    await prisma.module.upsert({
      where: { courseId_order: { courseId: solarCourse.id, order: index + 1 } },
      create: { courseId: solarCourse.id, title: names[0], titleFr: names[0], titleAr: names[1], titleEn: names[2], order: index + 1 },
      update: { title: names[0], titleFr: names[0], titleAr: names[1], titleEn: names[2] },
    });
  }

  const languageSection = await prisma.courseSection.findUniqueOrThrow({ where: { slug: "langues" } });
  const englishCourse = await prisma.course.upsert({
    where: { slug: "anglais" },
    create: {
      title: "Anglais",
      slug: "anglais",
      shortDescription: "Niveaux débutant, intermédiaire et avancé",
      description: "Contenu à compléter par l'administrateur.",
      isPublished: false,
      sectionId: languageSection.id,
      audience: "BOTH",
      salesMode: "ENROLL",
      contentLanguage: "en",
      allowedModes: ["ONLINE"],
    },
    update: { sectionId: languageSection.id, audience: "BOTH", salesMode: "ENROLL", contentLanguage: "en", allowedModes: ["ONLINE"] },
  });
  for (const [index, level] of ["Débutant", "Intermédiaire", "Avancé"].entries()) {
    await prisma.module.upsert({
      where: { courseId_order: { courseId: englishCourse.id, order: index + 1 } },
      create: { courseId: englishCourse.id, title: level, titleFr: level, titleAr: level === "Débutant" ? "مبتدئ" : level === "Intermédiaire" ? "متوسط" : "متقدم", titleEn: level, order: index + 1 },
      update: { title: level, titleFr: level, titleAr: level === "Débutant" ? "مبتدئ" : level === "Intermédiaire" ? "متوسط" : "متقدم", titleEn: level },
    });
  }

  const companySection = await prisma.courseSection.findUniqueOrThrow({ where: { slug: "formations-entreprises" } });
  await prisma.course.updateMany({
    where: { OR: [{ category: "Incendie" }, { category: "Travail en hauteur" }, { category: "Risque électrique" }, { category: "LOTO" }, { category: { contains: "ISO", mode: "insensitive" } }] },
    data: { sectionId: companySection.id, audience: "COMPANY", salesMode: "QUOTE" },
  });
  await prisma.course.updateMany({
    where: { slug: { in: ["hse-fondamentaux-chantier", "prevention-risques-incendie"] } },
    data: { isListedStandalone: false },
  });
  await prisma.course.updateMany({
    where: { slug: "hse-fondamentaux-chantier" },
    data: { sectionId: formationSection.id },
  });

  console.log("Phase 1B seed complete.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
