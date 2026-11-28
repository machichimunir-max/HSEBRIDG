import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json();
  if (body.status && !["NEW", "CONTACTED", "QUOTED", "WON", "LOST"].includes(body.status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  if ("adminNotes" in body && typeof body.adminNotes !== "string") {
    return NextResponse.json({ error: "Invalid admin notes" }, { status: 400 });
  }

  const quote = await prisma.trainingQuoteRequest.update({
    where: { id },
    data: {
      ...(body.status ? { status: body.status } : {}),
      ...("adminNotes" in body ? { adminNotes: body.adminNotes } : {}),
    },
  });
  return NextResponse.json(quote);
}
