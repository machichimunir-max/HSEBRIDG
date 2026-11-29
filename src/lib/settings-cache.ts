import { prisma } from "./db";
import { unstable_cache, revalidateTag } from "next/cache";

export interface SiteSettings {
  id: string;
  whatsappNumber: string;
  phoneDisplay: string;
  contactEmail: string;
  websiteUrl: string;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  facebookUrl: string | null;
  whatsappMessageFr: string;
  whatsappMessageAr: string;
  updatedAt: Date;
  updatedBy: string | null;
}

const SETTINGS_CACHE_TAG = "site-settings";

/**
 * Get site settings with caching
 */
export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSettings> => {
    let settings = await prisma.siteSettings.findUnique({
      where: { id: "singleton" },
    });

    // Create default settings if not exists
    if (!settings) {
      settings = await prisma.siteSettings.create({
        data: {
          id: "singleton",
          whatsappNumber: "212708787488",
          phoneDisplay: "+212 (0)7 08 78 74 88",
          contactEmail: "hsebridge0@gmail.com",
          websiteUrl: "https://qhsebridge.com",
          instagramUrl: "https://instagram.com/hse_bridge0",
          whatsappMessageFr: "Bonjour HSE BRIDGE, j'ai une question.",
          whatsappMessageAr: "مرحباً HSE BRIDGE، لدي سؤال.",
        },
      });
    }

    return settings;
  },
  ["site-settings"],
  {
    tags: [SETTINGS_CACHE_TAG],
    revalidate: 3600, // 1 hour fallback
  }
);

/**
 * Revalidate settings cache after update
 */
export function revalidateSiteSettings() {
  revalidateTag(SETTINGS_CACHE_TAG, { expire: 0 });
}

/**
 * Get WhatsApp link with message
 */
export function getWhatsAppLink(settings: SiteSettings, locale: "fr" | "ar", customMessage?: string): string {
  const message = customMessage || (locale === "ar" ? settings.whatsappMessageAr : settings.whatsappMessageFr);
  return `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
