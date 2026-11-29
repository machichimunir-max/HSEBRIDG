import { prisma } from "@/lib/db";
import { FormationsPageClient } from "./FormationsPageClient";

export default async function FormationsPage() {
  // Fetch published, standalone courses from DB
  const courses = await prisma.course.findMany({
    where: {
      isPublished: true,
      isListedStandalone: true,
    },
    include: {
      section: {
        select: {
          slug: true,
          nameFr: true,
          nameAr: true,
        },
      },
      _count: {
        select: {
          modules: true,
        },
      },
    },
    orderBy: [
      { audience: "asc" }, // INDIVIDUAL first, then COMPANY
      { createdAt: "asc" },
    ],
  });

  // Separate by audience
  const individualCourses = courses.filter((c) => c.audience === "INDIVIDUAL");
  const companyCourses = courses.filter((c) => c.audience === "COMPANY");

  return (
    <FormationsPageClient
      individualCourses={individualCourses}
      companyCourses={companyCourses}
    />
  );
}
