import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedBoutique2026() {
  console.log('🌱 Seeding 2026 Boutique EPI/EPC catalogue...');

  // Clear existing products and categories (backward compatible - they still exist in schema)
  await prisma.cartItem.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.quoteRequestItem.deleteMany({});
  await prisma.cart.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.quoteRequest.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.productCategory.deleteMany({});

  // 12 EPI/EPC categories matching the 2026 catalogue structure
  const categories = [
    {
      slug: 'chaussures-securite',
      titleFr: 'Chaussures de sécurité',
      titleAr: 'أحذية الأمان',
      descriptionFr: 'Bottines, bottes et chaussures de sécurité certificées EN ISO 20345',
      descriptionAr: 'أحذية وأحذية عالية وأحذية أمان معتمدة',
      order: 0,
    },
    {
      slug: 'protection-oculaire',
      titleFr: 'Protection oculaire',
      titleAr: 'حماية العين',
      descriptionFr: 'Lunettes de protection, visières et masques oculaires',
      descriptionAr: 'نظارات الحماية والدروع البصرية والأقنعة',
      order: 1,
    },
    {
      slug: 'protection-tete',
      titleFr: 'Protection de la tête',
      titleAr: 'حماية الرأس',
      descriptionFr: 'Casques de chantier, casques électriciens et casques pompiers',
      descriptionAr: 'خوذات الموقع وخوذ الكهربائيين وخوذ الإطفائيين',
      order: 2,
    },
    {
      slug: 'protection-auditive',
      titleFr: 'Protection auditive',
      titleAr: 'حماية السمع',
      descriptionFr: 'Casques antibruit, bouchons d\'oreilles et protections auditives',
      descriptionAr: 'خوذات مضادة للضوضاء وسدادات الأذن وحماية السمع',
      order: 3,
    },
    {
      slug: 'protection-respiratoire',
      titleFr: 'Protection respiratoire',
      titleAr: 'حماية الجهاز التنفسي',
      descriptionFr: 'Masques FFP, demi-masques, masques complets et filtres',
      descriptionAr: 'أقنعة FFP وأقنعة نصف الوجه والأقنعة الكاملة والمرشحات',
      order: 4,
    },
    {
      slug: 'vetements-protection',
      titleFr: 'Vêtements de protection',
      titleAr: 'ملابس الحماية',
      descriptionFr: 'Combinaisons, vestes, pantalons et blouses de protection',
      descriptionAr: 'ملابس شاملة وسترات وسراويل وبلوزات حماية',
      order: 5,
    },
    {
      slug: 'protection-mains',
      titleFr: 'Protection des mains',
      titleAr: 'حماية اليدين',
      descriptionFr: 'Gants de protection pour tous les risques et environnements',
      descriptionAr: 'قفازات الحماية لجميع المخاطر والبيئات',
      order: 6,
    },
    {
      slug: 'antichute-hauteur',
      titleFr: 'Antichute et travail en hauteur',
      titleAr: 'مكافحة السقوط والعمل على الارتفاع',
      descriptionFr: 'Harnais, longes, lignes de vie et équipements antichute',
      descriptionAr: 'الأحزمة والحبال وخطوط الحياة ومعدات مكافحة السقوط',
      order: 7,
    },
    {
      slug: 'douches-lave-yeux',
      titleFr: 'Douches et lave-yeux',
      titleAr: 'الدشات وغسيل العين',
      descriptionFr: 'Stations de douche et lave-yeux d\'urgence',
      descriptionAr: 'محطات الاستحمام وغسل العين الطارئة',
      order: 8,
    },
    {
      slug: 'detection-controle',
      titleFr: 'Détection et contrôle',
      titleAr: 'الكشف والتحكم',
      descriptionFr: 'Détecteurs de gaz, multimètres et équipements de test',
      descriptionAr: 'كاشفات الغاز والمقاييس المتعددة ومعدات الاختبار',
      order: 9,
    },
    {
      slug: 'equipement-sauvetage',
      titleFr: 'Équipement de sauvetage',
      titleAr: 'معدات الإنقاذ',
      descriptionFr: 'Gilets de sauvetage, radeaux et brancards',
      descriptionAr: 'سترات النجاة والطوافات والنقالات',
      order: 10,
    },
    {
      slug: 'signalisation-balisage',
      titleFr: 'Signalisation et balisage',
      titleAr: 'الإشارات والتحديد',
      descriptionFr: 'Cônes, chaînes et équipements de signalisation',
      descriptionAr: 'الأقماع والسلاسل ومعدات الإشارات',
      order: 11,
    },
  ];

  // Create categories
  const createdCategories = await Promise.all(
    categories.map(cat =>
      prisma.productCategory.create({
        data: cat,
      })
    )
  );

  console.log(`✅ Created ${createdCategories.length} categories`);

  // Define products - sample from each category
  const products = [
    // Chaussures de sécurité
    {
      categoryId: createdCategories[0].id,
      slug: 'fenix-p5300',
      sku: 'P5300',
      titleFr: 'FENIX - Bottines cuir pleine fleur',
      titleAr: 'FENIX - أحذية جلدية ممتازة',
      descriptionFr: 'Bottines de sécurité en cuir pleine fleur Crazy Horse. Coquille fibre de verre, anti-perforation Kevlar, 100% Metal Free. Semelle PU/caoutchouc HRO résistante à 300°C.',
      descriptionAr: 'أحذية أمان من جلد ممتاز. درع من الألياف الزجاجية ، مضاد للاختراق.',
      order: 0,
      salesMode: 'QUOTE' as const,
      isVisible: true,
    },
    {
      categoryId: createdCategories[0].id,
      slug: 'rigger-p5400',
      sku: 'P5400',
      titleFr: 'RIGGER - Bottes montantes sans lacets',
      titleAr: 'RIGGER - أحذية عالية بدون رباط',
      descriptionFr: 'Bottes de sécurité montantes sans lacets en cuir pleine fleur. Coquille fibre de verre, anti-perforation Kevlar, membrane imperméable.',
      descriptionAr: 'أحذية أمان عالية بدون رباط. درع من الألياف الزجاجية ، مقاومة للماء.',
      order: 1,
      salesMode: 'QUOTE' as const,
      isVisible: true,
    },
    // Protection oculaire
    {
      categoryId: createdCategories[1].id,
      slug: 'retine-t120053c',
      sku: 'T120053C',
      titleFr: 'RETINE - Lunettes monobloc polycarbonate',
      titleAr: 'RETINE - نظارات احادية البولي كربونات',
      descriptionFr: 'Lunettes monobloc en polycarbonate avec protection nasale intégrée. Traitement antibuée et antirayures. Branches souples bi-injection.',
      descriptionAr: 'نظارات احادية البولي كربونات مع حماية الأنف المدمجة. معالجة مضادة للضباب والخدوش.',
      order: 0,
      salesMode: 'QUOTE' as const,
      isVisible: true,
    },
    // Protection de la tête
    {
      categoryId: createdCategories[2].id,
      slug: 'temporal-hv-t1210',
      sku: 'T1210-HV',
      titleFr: 'TEMPORAL HV - Casque ventilé haute visibilité',
      titleAr: 'TEMPORAL HV - خوذة مهواة عالية الرؤية',
      descriptionFr: 'Casque de sécurité ventilé polypropylène haute résistance. Traité anti-UV. Jugulaire et bande argent rétro-réfléchissante.',
      descriptionAr: 'خوذة أمان مهواة عالية المقاومة. معالج مضاد للأشعة فوق البنفسجية. حزام يدوي وشريط فضي عاكس.',
      order: 0,
      salesMode: 'QUOTE' as const,
      isVisible: true,
    },
    // Protection auditive
    {
      categoryId: createdCategories[3].id,
      slug: 'auricle-blue-t3100',
      sku: 'T3100',
      titleFr: 'AURICLE BLUE - Casque antibruit',
      titleAr: 'AURICLE BLUE - خوذة مضادة للضوضاء',
      descriptionFr: 'Casque antibruit avec coquilles ABS. Coussinets rembourrés en mousse synthétique. Arceau métal très confortable. SNR: 27 dB.',
      descriptionAr: 'خوذة مضادة للضوضاء مع أصداف ABS. حشوات رغوة صناعية. إطار معدني مريح جداً. SNR: 27 dB.',
      order: 0,
      salesMode: 'QUOTE' as const,
      isVisible: true,
    },
    // Protection respiratoire
    {
      categoryId: createdCategories[4].id,
      slug: 'oxy-p2v-t2120',
      sku: 'T2120',
      titleFr: 'OXY P2V - Masques FFP2 avec valve',
      titleAr: 'OXY P2V - أقنعة FFP2 مع صمام',
      descriptionFr: 'Boîte de 20 masques FFP2 en fibre synthétique non tissée. Format coque. Barrette nasale de réglage. Valve d\'expiration haute performance.',
      descriptionAr: 'صندوق بـ 20 قناع FFP2. شكل الصدف. شريط الأنف المنظم. صمام الزفير عالي الأداء.',
      order: 0,
      salesMode: 'BOTH' as const,
      isVisible: true,
      stock: 500,
      price: 2.50,
      priceIndividual: 2.50,
    },
    // Vêtements de protection
    {
      categoryId: createdCategories[5].id,
      slug: 'coverlite-35-dis-co01',
      sku: 'DIS-CO01',
      titleFr: 'COVERLITE 35 - Combinaison jetable',
      titleAr: 'COVERLITE 35 - ملابس شاملة قابلة للتجاهل',
      descriptionFr: 'Combinaison jetable non-tissé 35 GSM avec capuche et fermeture zippée. Poignets et chevilles élastiqués. Légère et respirante.',
      descriptionAr: 'ملابس شاملة قابلة للتجاهل غير محبوكة. مع غطاء الرأس والسحاب. معصم وكاحل مرن.',
      order: 0,
      salesMode: 'BOTH' as const,
      isVisible: true,
      stock: 200,
      price: 1.80,
      priceIndividual: 1.80,
    },
    // Protection des mains
    {
      categoryId: createdCategories[6].id,
      slug: 'm7cut-noir-rouge',
      sku: 'M7CUT',
      titleFr: 'M7CUT - Gants anticoupure niveau C',
      titleAr: 'M7CUT - قفازات مقاومة للقطع مستوى C',
      descriptionFr: 'Gant en fibre tricotée synthétique haute performance. Résistance coupure niveau C. Enduction nitrile lisse et mousse. Compatible écrans tactiles.',
      descriptionAr: 'قفاز من الألياف المحبوكة الصناعية. مقاومة القطع مستوى C. طلاء النيتريل والرغوة. متوافق مع شاشات اللمس.',
      order: 0,
      salesMode: 'BOTH' as const,
      isVisible: true,
      stock: 300,
      price: 3.20,
      priceIndividual: 3.20,
    },
    // Antichute
    {
      categoryId: createdCategories[7].id,
      slug: 'w-fbh-12-jaune-noir',
      sku: 'W-FBH 12',
      titleFr: 'W-FBH 12 - Harnais antichute confort',
      titleAr: 'W-FBH 12 - حزام مكافحة السقوط مريح',
      descriptionFr: 'Harnais antichute 2 points d\'accrochage (dorsal/sternal). Boucles en tissu et anneau D. Sangles ajustables.',
      descriptionAr: 'حزام مكافحة السقوط 2 نقطة تثبيت. حلقات نسيجية وحلقة D. أحزمة قابلة للتعديل.',
      order: 0,
      salesMode: 'QUOTE' as const,
      isVisible: true,
    },
    // Douches
    {
      categoryId: createdCategories[8].id,
      slug: 'ss-s150-combiné',
      sku: 'SS-S150',
      titleFr: 'SS-S150 - Combiné lave-yeux/douche inox',
      titleAr: 'SS-S150 - محطة غسل العين/دش',
      descriptionFr: 'Combiné lave-yeux et douche de sécurité triple commande en acier inoxydable 304. Débit douche 60 l/mn.',
      descriptionAr: 'محطة غسل العين والاستحمام الأمني من الفولاذ المقاوم للصدأ. تدفق 60 لتر/دقيقة.',
      order: 0,
      salesMode: 'QUOTE' as const,
      isVisible: true,
    },
    // Détection
    {
      categoryId: createdCategories[9].id,
      slug: 'altair-4xr',
      sku: 'ALTAIR-4XR',
      titleFr: 'ALTAIR 4XR - Détecteur multigaz portable',
      titleAr: 'ALTAIR 4XR - كاشف الغاز المحمول',
      descriptionFr: 'Détecteur multigaz 4 capteurs MSA XCell pour LIE, O2, CO, H2S. Garantie 4 ans. Robuste et fiable.',
      descriptionAr: 'كاشف الغاز المتعدد 4 أجهزة استشعار. ضمان 4 سنوات. قوي وموثوق.',
      order: 0,
      salesMode: 'QUOTE' as const,
      isVisible: true,
    },
    // Sauvetage
    {
      categoryId: createdCategories[10].id,
      slug: 'gilet-gonflable-71094',
      sku: '71094',
      titleFr: 'Gilet gonflable Sigma 170N',
      titleAr: 'سترة نجاة قابلة للنفخ',
      descriptionFr: 'Gilet gonflable 170N CE ISO 12402-3. Avec harnais. Bandes rétro-réfléchissantes. Idéal navigation côtière.',
      descriptionAr: 'سترة نجاة قابلة للنفخ 170N. مع حزام. أشرطة عاكسة. مثالية للملاحة الساحلية.',
      order: 0,
      salesMode: 'QUOTE' as const,
      isVisible: true,
    },
    // Signalisation
    {
      categoryId: createdCategories[11].id,
      slug: 'cone-sig-75',
      sku: 'SIGC-75',
      titleFr: 'Cône de signalisation 75 cm',
      titleAr: 'مخروط الإشارة 75 سم',
      descriptionFr: 'Cône de signalisation PE haute résistance. 2 bandes rétro-réfléchissantes haute visibilité. Hauteur 75 cm.',
      descriptionAr: 'مخروط إشارة عالي المقاومة. شريطان عاكسان. ارتفاع 75 سم.',
      order: 0,
      salesMode: 'BOTH' as const,
      isVisible: true,
      stock: 1000,
      price: 4.50,
      priceIndividual: 4.50,
    },
  ];

  // Create products
  const createdProducts = await Promise.all(
    products.map(prod =>
      prisma.product.create({
        data: {
          ...prod,
          certifications: [],
          images: [],
        },
      })
    )
  );

  console.log(`✅ Created ${createdProducts.length} products`);
  console.log('🎉 2026 Boutique catalogue seeded successfully!');
}

seedBoutique2026()
  .catch(e => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
