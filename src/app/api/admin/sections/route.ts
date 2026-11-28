import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sections = await prisma.courseSection.findMany({
    orderBy: [{ sortOrder: "asc" }, { slug: "asc" }],
  });
  return NextResponse.json(sections);
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.slug || !body.nameFr || !body.nameAr || !body.nameEn) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const section = await prisma.courseSection.upsert({
    where: { slug: body.slug },
    create: {
      slug: body.slug,
      nameFr: body.nameFr,
      nameAr: body.nameAr,
      nameEn: body.nameEn,
      descriptionFr: body.descriptionFr || null,
      descriptionAr: body.descriptionAr || null,
      descriptionEn: body.descriptionEn || null,
      icon: body.icon || null,
      audience: body.audience || "BOTH",
      sortOrder: Number(body.sortOrder || 0),
      isActive: body.isActive !== false,
      isPublished: body.isPublished === true,
    },
    update: {
      nameFr: body.nameFr,
      nameAr: body.nameAr,
      nameEn: body.nameEn,
      descriptionFr: body.descriptionFr || null,
      descriptionAr: body.descriptionAr || null,
      descriptionEn: body.descriptionEn || null,
      icon: body.icon || null,
      audience: body.audience || "BOTH",
      sortOrder: Number(body.sortOrder || 0),
      isActive: body.isActive !== false,
      isPublished: body.isPublished === true,
    },
  });

  return NextResponse.json(section);
}
