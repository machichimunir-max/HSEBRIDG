import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const courseId = request.nextUrl.searchParams.get("courseId");
  const sessions = await prisma.practicalSession.findMany({
    where: courseId ? { courseId } : undefined,
    include: {
      course: { select: { id: true, title: true, slug: true } },
      certificateType: { select: { id: true, nameFr: true, nameAr: true } },
      attendances: { include: { user: { select: { id: true, name: true, email: true } } } },
      _count: { select: { attendances: true } },
    },
    orderBy: [{ date: "asc" }],
  });
  return NextResponse.json(sessions);
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.courseId || !body.certificateTypeId || !body.date || !body.place) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  const capacity = Number(body.capacity);
  if (!Number.isInteger(capacity) || capacity < 1) {
    return NextResponse.json({ error: "Capacity must be at least 1" }, { status: 400 });
  }

  const session = await prisma.practicalSession.create({
    data: {
      courseId: body.courseId,
      certificateTypeId: body.certificateTypeId,
      courseSessionId: body.courseSessionId || null,
      date: new Date(body.date),
      place: body.place,
      capacity,
      status: body.status || "OPEN",
    },
  });
  return NextResponse.json(session, { status: 201 });
}
