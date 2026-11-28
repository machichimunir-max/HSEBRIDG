import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

async function requireAdmin() {
  const user = await getCurrentUser();
  return user?.role === "ADMIN" ? user : null;
}

export async function GET() {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const sections = await prisma.homepageSection.findMany({
    orderBy: [{ sortOrder: "asc" }, { slug: "asc" }],
  });
  return NextResponse.json(sections);
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  if (!body.slug || !body.titleFr || !body.titleAr || !body.titleEn || !body.href) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  const section = await prisma.homepageSection.upsert({
    where: { slug: body.slug },
    create: {
      slug: body.slug,
      titleFr: body.titleFr,
      titleAr: body.titleAr,
      titleEn: body.titleEn,
      descriptionFr: body.descriptionFr || null,
      descriptionAr: body.descriptionAr || null,
      descriptionEn: body.descriptionEn || null,
      href: body.href,
      icon: body.icon || null,
      audience: body.audience || "BOTH",
      sortOrder: Number(body.sortOrder || 0),
      isPublished: body.isPublished === true,
    },
    update: {
      titleFr: body.titleFr,
      titleAr: body.titleAr,
      titleEn: body.titleEn,
      descriptionFr: body.descriptionFr || null,
      descriptionAr: body.descriptionAr || null,
      descriptionEn: body.descriptionEn || null,
      href: body.href,
      icon: body.icon || null,
      audience: body.audience || "BOTH",
      sortOrder: Number(body.sortOrder || 0),
      isPublished: body.isPublished === true,
    },
  });
  return NextResponse.json(section);
}
