import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { requireRole } from "@/lib/authorization";
import { revalidateSiteSettings } from "@/lib/settings-cache";

// Zod schema with normalization
const siteSettingsSchema = z.object({
  whatsappNumber: z
    .string()
    .min(1, "WhatsApp number required")
    .transform((val) => {
      // Remove all non-digit characters
      const digits = val.replace(/\D/g, "");
      // If starts with 0, prepend 212 (Morocco country code)
      if (digits.startsWith("0")) {
        return "212" + digits.slice(1);
      }
      // If starts with 212, keep as is
      if (digits.startsWith("212")) {
        return digits;
      }
      // Otherwise prepend 212
      return "212" + digits;
    })
    .refine((val) => val.length >= 12 && val.length <= 15, "Invalid phone number length"),

  phoneDisplay: z.string().min(1, "Phone display required"),

  contactEmail: z.string().email("Invalid email format"),

  websiteUrl: z
    .string()
    .url("Invalid website URL")
    .refine((val) => val.startsWith("https://"), "Website URL must use HTTPS"),

  instagramUrl: z
    .string()
    .optional()
    .transform((val) => {
      if (!val || val.trim() === "") return null;
      const trimmed = val.trim();

      // If it's just a handle (no protocol/domain)
      if (!trimmed.includes("/") && !trimmed.includes(".")) {
        return `https://instagram.com/${trimmed.replace("@", "")}`;
      }

      // If it's a full URL, validate domain
      try {
        const url = new URL(trimmed);
        if (!url.hostname.includes("instagram.com")) {
          throw new Error("Invalid Instagram URL");
        }
        return url.toString();
      } catch {
        throw new Error("Invalid Instagram URL");
      }
    }),

  tiktokUrl: z
    .string()
    .optional()
    .transform((val) => {
      if (!val || val.trim() === "") return null;
      const trimmed = val.trim();

      if (!trimmed.includes("/") && !trimmed.includes(".")) {
        return `https://tiktok.com/@${trimmed.replace("@", "")}`;
      }

      try {
        const url = new URL(trimmed);
        if (!url.hostname.includes("tiktok.com")) {
          throw new Error("Invalid TikTok URL");
        }
        return url.toString();
      } catch {
        throw new Error("Invalid TikTok URL");
      }
    }),

  facebookUrl: z
    .string()
    .optional()
    .transform((val) => {
      if (!val || val.trim() === "") return null;
      const trimmed = val.trim();

      if (!trimmed.includes("/") && !trimmed.includes(".")) {
        return `https://facebook.com/${trimmed}`;
      }

      try {
        const url = new URL(trimmed);
        if (!url.hostname.includes("facebook.com")) {
          throw new Error("Invalid Facebook URL");
        }
        return url.toString();
      } catch {
        throw new Error("Invalid Facebook URL");
      }
    }),

  whatsappMessageFr: z.string().min(1, "French WhatsApp message required"),
  whatsappMessageAr: z.string().min(1, "Arabic WhatsApp message required"),
});

/**
 * GET /api/admin/settings
 * Get current site settings (ADMIN only)
 */
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!(await requireRole("ADMIN", user))) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    let settings = await prisma.siteSettings.findUnique({
      where: { id: "singleton" },
    });

    if (!settings) {
      // Create default settings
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

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * PUT /api/admin/settings
 * Update site settings (ADMIN only)
 */
export async function PUT(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!(await requireRole("ADMIN", user))) {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }
    const body = await request.json();

    // Check for javascript: or other dangerous schemes
    const dangerousSchemes = ["javascript:", "data:", "vbscript:", "file:"];
    const urlFields = [body.websiteUrl, body.instagramUrl, body.tiktokUrl, body.facebookUrl];

    for (const url of urlFields) {
      if (url && typeof url === "string") {
        const lower = url.toLowerCase().trim();
        for (const scheme of dangerousSchemes) {
          if (lower.startsWith(scheme)) {
            return NextResponse.json(
              { error: `Dangerous URL scheme detected: ${scheme}` },
              { status: 400 }
            );
          }
        }
      }
    }

    // Validate and normalize
    const validated = siteSettingsSchema.parse(body);

    // Update settings
    const settings = await prisma.siteSettings.upsert({
      where: { id: "singleton" },
      update: {
        ...validated,
        updatedBy: user.userId,
        updatedAt: new Date(),
      },
      create: {
        id: "singleton",
        ...validated,
        updatedBy: user.userId,
      },
    });

    // Revalidate cache
    revalidateSiteSettings();

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error updating settings:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }

    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
