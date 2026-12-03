import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const dryRun = process.argv.includes("--dry-run");

/**
 * Slice C: Seed content blocks with current marketing content from i18n
 * This preserves the current look of the site while moving content to DB
 */

const contentBlocks = [
  {
    key: "home-hero",
    type: "hero",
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
  {
    key: "home-stats",
    type: "stats",
    titleFr: null,
    titleAr: null,
    bodyFr: null,
    bodyAr: null,
    metadata: {
      // Computed from DB - DO NOT set these:
      // formationsCount, productsCount

      // Marketing stats - admin fills these:
      candidatesCount: null, // e.g. "500+"
      satisfactionRate: null, // e.g. "98%"

      // Labels
      formationsLabelFr: "Formations certifiantes",
      formationsLabelAr: "تدريبات معتمدة",
      productsLabelFr: "Catégories EPI / EPC",
      productsLabelAr: "فئات معدات الحماية",
      candidatesLabelFr: "Talents HSE qualifiés",
      candidatesLabelAr: "مواهب HSE مؤهلة",
      satisfactionLabelFr: "Taux de satisfaction",
      satisfactionLabelAr: "معدل الرضا",
    },
    isVisible: true,
    sortOrder: 2,
  },
  {
    key: "home-pillars-intro",
    type: "section-intro",
    titleFr: "3 Pôles d'Expertise Dédiés à Votre Sécurité",
    titleAr: "3 أقطاب خبرة مكرسة لسلامتكم",
    bodyFr: "HSE BRIDGE rassemble la formation certifiante, l'équipement professionnel et le recrutement de spécialistes sur une plateforme unique.",
    bodyAr: "يجمع HSE BRIDGE التدريب المعتمد والمعدات المهنية وتوظيف المتخصصين في منصة واحدة.",
    metadata: {
      badgeFr: "Nos 3 Métiers",
      badgeAr: "أعمالنا الثلاثة",
    },
    isVisible: true,
    sortOrder: 3,
  },
  {
    key: "pillar-formation-benefits",
    type: "benefits",
    titleFr: "Avantages clés",
    titleAr: "المزايا الرئيسية",
    bodyFr: null,
    bodyAr: null,
    items: {
      fr: [
        "Formateurs certifiés avec solide expérience de terrain",
        "Attestations officielles reconnues par les entreprises marocaines",
        "Méthodes pédagogiques interactives et mises en situation réelles",
        "Sessions en présentiel, en ligne ou directement sur vos sites",
      ],
      ar: [
        "مدربون معتمدون مع خبرة ميدانية قوية",
        "شهادات رسمية معترف بها من قبل الشركات المغربية",
        "طرق تدريس تفاعلية ومحاكاة واقعية",
        "دورات حضورية أو عبر الإنترنت أو مباشرة في مواقعكم",
      ],
    },
    isVisible: true,
    sortOrder: 4,
  },
  {
    key: "pillar-boutique-benefits",
    type: "benefits",
    titleFr: "Avantages clés",
    titleAr: "المزايا الرئيسية",
    bodyFr: null,
    bodyAr: null,
    items: {
      fr: [
        "Catalogue complet de 10 catégories d'EPI et EPC certifiés",
        "Conformité aux normes européennes (CE, EN) et internationales",
        "Devis sous 24h avec remises dégressives selon les quantités",
        "Livraison rapide partout au Maroc avec suivi de commande",
      ],
      ar: [
        "كتالوج شامل لـ 10 فئات من معدات الحماية الشخصية والجماعية المعتمدة",
        "الامتثال للمعايير الأوروبية (CE، EN) والدولية",
        "عروض أسعار خلال 24 ساعة مع خصومات تنازلية حسب الكميات",
        "توصيل سريع في جميع أنحاء المغرب مع تتبع الطلب",
      ],
    },
    isVisible: true,
    sortOrder: 5,
  },
  {
    key: "pillar-recrutement-benefits",
    type: "benefits",
    titleFr: "Avantages clés",
    titleAr: "المزايا الرئيسية",
    bodyFr: null,
    bodyAr: null,
    items: {
      fr: [
        "Base de données qualifiée de responsables, superviseurs et animateurs HSE",
        "Profils vérifiés avec attestations, expériences et disponibilités",
        "Mise en relation directe entre employeurs et candidats",
        "Service de pré-sélection et accompagnement au recrutement",
      ],
      ar: [
        "قاعدة بيانات مؤهلة من المسؤولين والمشرفين والمنسقين HSE",
        "ملفات شخصية محققة مع الشهادات والخبرات والتوافر",
        "ربط مباشر بين أصحاب العمل والمرشحين",
        "خدمة الاختيار المسبق والدعم في التوظيف",
      ],
    },
    isVisible: true,
    sortOrder: 6,
  },
  {
    key: "home-cta-final",
    type: "cta",
    titleFr: "Prêt à Renforcer la Sécurité de Votre Entreprise ?",
    titleAr: "مستعد لتعزيز سلامة شركتك؟",
    bodyFr: "Nos experts HSE sont à votre disposition pour vous conseiller et construire une solution sur-mesure adaptée à vos besoins spécifiques.",
    bodyAr: "خبراؤنا في HSE في خدمتكم لتقديم المشورة وبناء حل مخصص يتناسب مع احتياجاتكم الخاصة.",
    metadata: {
      buttonTextFr: "Contactez-nous maintenant",
      buttonTextAr: "اتصل بنا الآن",
      buttonUrl: "/contact",
    },
    isVisible: true,
    sortOrder: 7,
  },
];

async function seedContentBlocks() {
  console.log(dryRun ? "=== DRY RUN MODE ===" : "=== SEEDING CONTENT BLOCKS ===");
  console.log("\nSlice C: Dynamic content blocks\n");

  for (const block of contentBlocks) {
    console.log(`- ${block.key}: ${block.type}`);

    if (!dryRun) {
      await prisma.contentBlock.upsert({
        where: { key: block.key },
        create: block,
        update: {
          type: block.type,
          titleFr: block.titleFr,
          titleAr: block.titleAr,
          bodyFr: block.bodyFr,
          bodyAr: block.bodyAr,
          items: block.items,
          metadata: block.metadata,
          isVisible: block.isVisible,
          sortOrder: block.sortOrder,
        },
      });
    }
  }

  console.log(dryRun ? "\n=== DRY RUN COMPLETE ===" : "\n=== SEEDING COMPLETE ===");
  console.log(`\nSeeded ${contentBlocks.length} content blocks`);
  console.log("\nNote: Marketing stats (candidatesCount, satisfactionRate) are NULL.");
  console.log("Admin must fill them from the admin panel to show on the site.");
}

seedContentBlocks()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
