import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function auditCourses() {
  console.log("=== SLICE D AUDIT ===\n");

  // Check all courses
  const courses = await prisma.course.findMany({
    select: {
      id: true,
      slug: true,
      title: true,
      isPublished: true,
      isListedStandalone: true,
      audience: true,
      sectionId: true,
      _count: {
        select: {
          modules: true,
          enrollments: true,
        },
      },
    },
    orderBy: { slug: "asc" },
  });

  console.log(`Found ${courses.length} courses:\n`);
  courses.forEach((c) => {
    console.log(`- ${c.slug}`);
    console.log(`  Title: ${c.title}`);
    console.log(`  Published: ${c.isPublished}, Standalone: ${c.isListedStandalone}, Audience: ${c.audience}`);
    console.log(`  Modules: ${c._count.modules}, Enrollments: ${c._count.enrollments}`);
    console.log();
  });

  // Check certificate types
  const certs = await prisma.certificateType.findMany({
    select: { id: true, nameFr: true, courseId: true },
  });
  console.log(`\nCertificate types: ${certs.length}`);
  certs.forEach((c) => console.log(`- ${c.nameFr} (courseId: ${c.courseId})`));

  await prisma.$disconnect();
}

auditCourses();
