import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { OrderStatus } from "@prisma/client";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const status = request.nextUrl.searchParams.get("status");
  const orders = await prisma.order.findMany({
    where: status && ["PENDING","CONFIRMED","PREPARING","SHIPPED","DELIVERED","CANCELLED"].includes(status)
      ? { status: status as OrderStatus }
      : undefined,
    include: { items: true, user: { select: { id: true, email: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(orders);
}

export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: "Order ID required" }, { status: 400 });
  if (body.status && !["PENDING","CONFIRMED","PREPARING","SHIPPED","DELIVERED","CANCELLED"].includes(body.status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  const order = await prisma.order.update({
    where: { id: body.id },
    data: {
      ...(body.status ? { status: body.status as OrderStatus } : {}),
      ...("adminNotes" in body ? { adminNotes: typeof body.adminNotes === "string" ? body.adminNotes : null } : {}),
    },
  });
  return NextResponse.json(order);
}
