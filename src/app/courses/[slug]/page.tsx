import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import CourseDetailClient from "./CourseDetailClient";

export default async function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const currentUser = await getCurrentUser();

  // Redirect old standalone courses to Formation HSE complète
  const OLD_COURSE_REDIRECTS: Record<string, string> = {
    "animateur-hse-30h": "formation-hse-complete",
    "supervisor-hse-40h": "formation-hse-complete",
    "responsable-hse-60h": "formation-hse-complete",
    "hse-fondamentaux-chantier": "formation-hse-complete",
    "prevention-risques-incendie": "formation-hse-complete",
  };

  if (OLD_COURSE_REDIRECTS[slug]) {
    redirect(`/courses/${OLD_COURSE_REDIRECTS[slug]}`);
  }

  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      modules: {
        orderBy: [{ order: "asc" }],
        include: {
          lessons: { orderBy: [{ order: "asc" }], include: { videoMetadata: true } },
        },
      },
      enrollments: true,
      prices: true,
      sessions: {
        where: { status: "OPEN" },
        include: { _count: { select: { enrollments: true } } },
        orderBy: { startDate: "asc" },
      },
    },
  });

  if (!course || !course.isPublished) {
    return (
      <main className="min-h-screen bg-slate-950 px-6 py-16 text-slate-50">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">Cours</p>
          <h1 className="mt-4 text-4xl font-bold">Cette formation n'est pas disponible</h1>
          <Link href="/courses" className="mt-6 inline-block rounded-full bg-cyan-500 px-5 py-3 font-medium text-slate-950">
            Parcourir le catalogue
          </Link>
        </div>
      </main>
    );
  }

  const isEnrolled = currentUser
    ? await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: currentUser.userId, courseId: course.id } },
      })
    : null;

  return <CourseDetailClient course={JSON.parse(JSON.stringify(course))} isEnrolled={!!isEnrolled} currentUser={currentUser ? JSON.parse(JSON.stringify(currentUser)) : null} />;
}
