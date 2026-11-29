import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function seedSiteSettings() {
  console.log("Seeding site settings...");

  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      whatsappNumber: "212708787488", // Normalized: 07 08 78 74 88
      phoneDisplay: "+212 (0)7 08 78 74 88",
      contactEmail: "hsebridge0@gmail.com",
      websiteUrl: "https://qhsebridge.com",
      instagramUrl: "https://instagram.com/hse_bridge0",
      tiktokUrl: null, // Admin will add
      facebookUrl: null, // Admin will add
      whatsappMessageFr: "Bonjour HSE BRIDGE, j'ai une question.",
      whatsappMessageAr: "مرحباً HSE BRIDGE، لدي سؤال.",
    },
  });

  console.log("✅ Site settings seeded");
}

seedSiteSettings()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
