import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const courseId = request.nextUrl.searchParams.get("courseId");
  const sessions = await prisma.courseSession.findMany({
    where: courseId ? { courseId } : undefined,
    include: {
      course: { select: { id: true, title: true, slug: true } },
      _count: { select: { enrollments: true } },
    },
    orderBy: [{ startDate: "asc" }],
  });
  return NextResponse.json(sessions);
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.courseId || !body.mode || !body.startDate || !body.endDate) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }
  if (!["ONSITE", "ONLINE_LIVE"].includes(body.mode)) {
    return NextResponse.json({ error: "Invalid session mode" }, { status: 400 });
  }
  if (body.mode === "ONSITE" && !body.capacity) {
    return NextResponse.json({ error: "Onsite sessions require capacity" }, { status: 400 });
  }

  const startDate = new Date(body.startDate);
  const endDate = new Date(body.endDate);
  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || endDate <= startDate) {
    return NextResponse.json({ error: "Invalid session dates" }, { status: 400 });
  }

  const session = await prisma.courseSession.create({
    data: {
      courseId: body.courseId,
      mode: body.mode,
      startDate,
      endDate,
      city: body.city || null,
      address: body.address || null,
      mapLink: body.mapLink || null,
      meetingLink: body.meetingLink || null,
      capacity: body.mode === "ONSITE" ? Number(body.capacity) : null,
      instructor: body.instructor || null,
      status: body.status || "OPEN",
    },
  });
  return NextResponse.json(session, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.id) {
    return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
  }
  const data: Record<string, unknown> = {};
  for (const key of ["city", "address", "mapLink", "meetingLink", "instructor", "status"]) {
    if (key in body) data[key] = body[key] || null;
  }
  if ("capacity" in body) data.capacity = body.capacity === null ? null : Number(body.capacity);
  if ("startDate" in body) data.startDate = new Date(body.startDate);
  if ("endDate" in body) data.endDate = new Date(body.endDate);

  const session = await prisma.courseSession.update({ where: { id: body.id }, data });
  return NextResponse.json(session);
}
