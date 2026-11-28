import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function GET(request: NextRequest) {
  const courseId = request.nextUrl.searchParams.get("courseId");
  if (!courseId) {
    return NextResponse.json({ error: "courseId is required" }, { status: 400 });
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      prices: true,
      sessions: {
        where: { status: "OPEN" },
        include: { _count: { select: { enrollments: true } } },
        orderBy: { startDate: "asc" },
      },
    },
  });
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  const sessions = course.sessions
    .filter((session) => session.mode === "ONSITE")
    .map((session) => ({
      id: session.id,
      mode: session.mode,
      startDate: session.startDate,
      endDate: session.endDate,
      city: session.city,
      address: session.address,
      mapLink: session.mapLink,
      capacity: session.capacity,
      occupied: session._count.enrollments,
    }));
  const price = course.prices[0];
  return NextResponse.json({
    allowedModes: course.allowedModes,
    priceOnline: price?.priceOnline ? Number(price.priceOnline) : null,
    priceOnsite: price?.priceOnsite ? Number(price.priceOnsite) : null,
    sessions,
  });
}
