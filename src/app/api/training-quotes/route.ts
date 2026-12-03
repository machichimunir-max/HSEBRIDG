import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { sendEmail, trainingQuoteReceivedEmail } from "@/lib/email";

const submissions = new Map<string, number[]>();

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ success: true });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-real-ip")
    || "unknown";
  const now = Date.now();
  const windowStart = now - 10 * 60 * 1000;
  const recent = (submissions.get(ip) || []).filter((timestamp) => timestamp > windowStart);
  if (recent.length >= 5) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }
  recent.push(now);
  submissions.set(ip, recent);

  const companyName = typeof body.companyName === "string" ? body.companyName.trim() : "";
  const contactName = typeof body.contactName === "string" ? body.contactName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const city = typeof body.city === "string" ? body.city.trim() : "";
  const participants = Number(body.participants);
  const preferredFormat = body.preferredFormat;
  const preferredDates = typeof body.preferredDates === "string" ? body.preferredDates.trim() : null;
  const message = typeof body.message === "string" ? body.message.trim() : null;
  const ice = typeof body.ice === "string" && body.ice.trim() ? body.ice.trim() : null;

  if (!companyName || !contactName || !email || !phone || !city || !Number.isInteger(participants) || participants < 1) {
    return NextResponse.json({ error: "Missing or invalid required fields" }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }
  if (!["ON_SITE", "AT_CENTER", "ONLINE"].includes(preferredFormat)) {
    return NextResponse.json({ error: "Invalid preferred format" }, { status: 400 });
  }

  let courseId: string | null = typeof body.courseId === "string" ? body.courseId : null;
  let courseTitle: string | null = null;
  if (courseId) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true, title: true, audience: true },
    });
    if (!course || course.audience !== "COMPANY") {
      return NextResponse.json({ error: "Invalid course" }, { status: 400 });
    }
    courseTitle = course.title;
  }

  const quote = await prisma.trainingQuoteRequest.create({
    data: {
      courseId,
      companyName,
      ice,
      contactName,
      email,
      phone,
      city,
      participants,
      preferredFormat,
      preferredDates,
      message,
      status: "NEW",
    },
  });

  const adminEmail = process.env.ADMIN_EMAIL || "admin@qhsebridge.com";
  void sendEmail(trainingQuoteReceivedEmail(adminEmail, companyName, contactName, courseTitle));

  return NextResponse.json({
    success: true,
    quoteId: quote.id,
  }, { status: 201 });
}

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const status = request.nextUrl.searchParams.get("status");
  const search = request.nextUrl.searchParams.get("search");
  const where: Record<string, unknown> = {};
  if (status && ["NEW", "CONTACTED", "QUOTED", "WON", "LOST"].includes(status)) {
    where.status = status;
  }
  if (search) {
    where.OR = [
      { companyName: { contains: search, mode: "insensitive" } },
      { contactName: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { phone: { contains: search, mode: "insensitive" } },
    ];
  }

  const quotes = await prisma.trainingQuoteRequest.findMany({
    where,
    include: { course: { select: { id: true, title: true, slug: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(quotes);
}
