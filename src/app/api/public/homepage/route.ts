import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const [sections, hseCourse] = await Promise.all([
    prisma.homepageSection.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { slug: "asc" }],
    }),
    prisma.course.findUnique({
      where: { slug: "formation-hse-complete" },
      include: { certificateTypes: true },
    }),
  ]);

  return NextResponse.json({
    sections,
    hseHighlight: hseCourse
      ? {
          slug: hseCourse.slug,
          title: hseCourse.title,
          durationWeeks: hseCourse.durationWeeks,
          totalHours: hseCourse.totalHours,
          certificateCount: hseCourse.certificateTypes.length,
        }
      : null,
  });
}
