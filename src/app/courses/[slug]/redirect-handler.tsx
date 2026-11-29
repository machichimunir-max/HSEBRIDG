import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

// Map old standalone course slugs to the new HSE complète course
const REDIRECT_MAP: Record<string, string> = {
  "animateur-hse-30h": "formation-hse-complete",
  "supervisor-hse-40h": "formation-hse-complete",
  "responsable-hse-60h": "formation-hse-complete",
};

export default async function OldCoursePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  // Check if this is an old course that should redirect
  if (REDIRECT_MAP[slug]) {
    redirect(`/courses/${REDIRECT_MAP[slug]}`);
  }

  // Check if course exists and is not standalone (should redirect to formation-hse-complete)
  const course = await prisma.course.findUnique({
    where: { slug },
    select: { isListedStandalone: true },
  });

  if (course && !course.isListedStandalone) {
    redirect("/courses/formation-hse-complete");
  }

  // Course not found or other case - let the normal 404 handle it
  redirect("/formations");
}
