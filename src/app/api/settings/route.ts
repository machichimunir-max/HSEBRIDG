import { NextResponse } from "next/server";
import { getSiteSettings } from "@/lib/settings-cache";

/**
 * GET /api/settings
 * Public endpoint to get site settings (cached)
 */
export async function GET() {
  try {
    const settings = await getSiteSettings();

    // Return only public fields
    return NextResponse.json({
      whatsappNumber: settings.whatsappNumber,
      phoneDisplay: settings.phoneDisplay,
      contactEmail: settings.contactEmail,
      websiteUrl: settings.websiteUrl,
      instagramUrl: settings.instagramUrl,
      tiktokUrl: settings.tiktokUrl,
      facebookUrl: settings.facebookUrl,
      whatsappMessageFr: settings.whatsappMessageFr,
      whatsappMessageAr: settings.whatsappMessageAr,
    });
  } catch (error) {
    console.error("Error fetching public settings:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
