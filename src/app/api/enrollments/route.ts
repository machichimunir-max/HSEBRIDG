import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Please sign in to enroll" }, { status: 401 });
    }

    const body = await request.json();
    const { courseId, attendanceMode, sessionId } = body;
    if (!courseId) {
      return NextResponse.json({ error: "Course ID is required" }, { status: 400 });
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: { prices: true },
    });

    if (!course || !course.isPublished) {
      return NextResponse.json({ error: "This course is not available" }, { status: 404 });
    }
    if (attendanceMode !== "ONLINE" && attendanceMode !== "ONSITE") {
      return NextResponse.json({ error: "Invalid attendance mode" }, { status: 400 });
    }
    if (!course.allowedModes.includes(attendanceMode)) {
      return NextResponse.json({ error: "This attendance mode is not available" }, { status: 400 });
    }

    let resolvedSessionId: string | null = null;
    if (attendanceMode === "ONSITE") {
      if (!sessionId) {
        return NextResponse.json({ error: "A session is required" }, { status: 400 });
      }
      const session = await prisma.courseSession.findUnique({ where: { id: sessionId } });
      if (!session || session.courseId !== courseId || session.mode !== "ONSITE") {
        return NextResponse.json({ error: "Invalid session" }, { status: 400 });
      }
      if (session.status !== "OPEN") {
        return NextResponse.json({ error: "This session is not open" }, { status: 409 });
      }
      if (session.capacity !== null) {
        const occupied = await prisma.enrollment.count({
          where: { sessionId: session.id, isActive: true },
        });
        if (occupied >= session.capacity) {
          return NextResponse.json({ error: "This session is full" }, { status: 409 });
        }
      }
      resolvedSessionId = session.id;
    }

    // Check if already enrolled
    const existingEnrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: user.userId, courseId } },
    });

    if (existingEnrollment) {
      return NextResponse.json({ error: "You are already enrolled in this course" }, { status: 400 });
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        userId: user.userId,
        courseId,
        isActive: true,
        attendanceMode,
        sessionId: resolvedSessionId,
      },
    });

    const priceRecord = course.prices[0];
    const price = attendanceMode === "ONLINE"
      ? priceRecord?.priceOnline ?? null
      : priceRecord?.priceOnsite ?? null;

    return NextResponse.json({
      success: true,
      enrollment,
      attendanceMode,
      price: price ? Number(price) : null,
      sessionId: resolvedSessionId,
    }, { status: 201 });
  } catch (error) {
    console.error("Error enrolling in course:", error);
    return NextResponse.json({ error: "Failed to enroll in course" }, { status: 500 });
  }
}
