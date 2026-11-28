import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  if (!Array.isArray(body.attendances)) {
    return NextResponse.json({ error: "Attendances are required" }, { status: 400 });
  }

  const session = await prisma.practicalSession.findUnique({ where: { id } });
  if (!session) {
    return NextResponse.json({ error: "Practical session not found" }, { status: 404 });
  }

  const result = await prisma.$transaction(async (tx) => {
    const updated = [];
    for (const entry of body.attendances) {
      if (!entry.userId) continue;
      const attendance = await tx.practicalAttendance.upsert({
        where: {
          userId_practicalSessionId: {
            userId: entry.userId,
            practicalSessionId: id,
          },
        },
        create: {
          userId: entry.userId,
          practicalSessionId: id,
          attended: entry.attended === true,
          validated: entry.validated === true && entry.attended === true,
          validatedBy: entry.validated === true ? user.userId : null,
          validatedAt: entry.validated === true ? new Date() : null,
          notes: entry.notes || null,
        },
        update: {
          attended: entry.attended === true,
          validated: entry.validated === true && entry.attended === true,
          validatedBy: entry.validated === true ? user.userId : null,
          validatedAt: entry.validated === true ? new Date() : null,
          notes: entry.notes || null,
        },
      });
      if (attendance.validated) {
        await tx.practicalValidation.upsert({
          where: {
            userId_courseId_certificateTypeId: {
              userId: entry.userId,
              courseId: session.courseId,
              certificateTypeId: session.certificateTypeId,
            },
          },
          create: {
            userId: entry.userId,
            courseId: session.courseId,
            certificateTypeId: session.certificateTypeId,
            validatedBy: user.userId,
            validatedAt: new Date(),
            notes: entry.notes || null,
          },
          update: {
            validatedBy: user.userId,
            validatedAt: new Date(),
            notes: entry.notes || null,
          },
        });
      }
      updated.push(attendance);
    }
    return updated;
  });

  return NextResponse.json({ success: true, updated: result.length });
}
