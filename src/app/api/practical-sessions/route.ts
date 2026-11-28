import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const courseId = request.nextUrl.searchParams.get("courseId");
  if (!courseId) {
    return NextResponse.json({ error: "courseId is required" }, { status: 400 });
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: user.userId, courseId } },
  });
  if (!enrollment) {
    return NextResponse.json({ error: "Enrollment required" }, { status: 403 });
  }

  const sessions = await prisma.practicalSession.findMany({
    where: { courseId, status: "OPEN" },
    include: {
      certificateType: { select: { id: true, nameFr: true, nameAr: true } },
      _count: { select: { attendances: true } },
      attendances: { where: { userId: user.userId } },
    },
    orderBy: { date: "asc" },
  });

  return NextResponse.json(sessions.map((session) => ({
    id: session.id,
    date: session.date,
    place: session.place,
    capacity: session.capacity,
    occupied: session._count.attendances,
    certificateType: session.certificateType,
    booked: session.attendances.length > 0,
  })));
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.sessionId) {
    return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
  }

  const session = await prisma.practicalSession.findUnique({
    where: { id: body.sessionId },
    include: { _count: { select: { attendances: true } } },
  });
  if (!session || session.status !== "OPEN") {
    return NextResponse.json({ error: "Session is not available" }, { status: 409 });
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: user.userId, courseId: session.courseId } },
  });
  if (!enrollment) {
    return NextResponse.json({ error: "Enrollment required" }, { status: 403 });
  }
  if (session._count.attendances >= session.capacity) {
    return NextResponse.json({ error: "Session is full" }, { status: 409 });
  }

  const attendance = await prisma.practicalAttendance.upsert({
    where: { userId_practicalSessionId: { userId: user.userId, practicalSessionId: session.id } },
    create: { userId: user.userId, practicalSessionId: session.id },
    update: {},
  });
  return NextResponse.json({ success: true, attendance });
}
