import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { sendEmail } from "@/lib/email";

const COOKIE_NAME = "hse_cart";

export async function GET() {
  const methods = await prisma.paymentMethodSetting.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ methods });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const customerName = typeof body.name === "string" ? body.name.trim() : "";
  const customerPhone = typeof body.phone === "string" ? body.phone.trim() : "";
  const customerEmail = typeof body.email === "string" ? body.email.trim() : null;
  const city = typeof body.city === "string" ? body.city.trim() : "";
  const address = typeof body.address === "string" ? body.address.trim() : "";
  const paymentMethod = typeof body.paymentMethod === "string" ? body.paymentMethod : "";
  if (!customerName || !customerPhone || !city || !address) {
    return NextResponse.json({ error: "Missing required checkout fields" }, { status: 400 });
  }
  if (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const payment = await prisma.paymentMethodSetting.findUnique({ where: { code: paymentMethod } });
  if (!payment || !payment.isActive) {
    return NextResponse.json({ error: "Invalid payment method" }, { status: 400 });
  }

  const user = await getCurrentUser();
  const guestToken = request.cookies.get(COOKIE_NAME)?.value || null;
  const cart = await prisma.cart.findFirst({
    where: user ? { userId: user.userId } : guestToken ? { guestToken } : { id: "__none__" },
    include: { items: { include: { product: true } } },
  });
  if (!cart || cart.items.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  for (const item of cart.items) {
    if (!item.product.isVisible || item.product.salesMode === "QUOTE") {
      return NextResponse.json({ error: "Cart contains an unavailable product" }, { status: 409 });
    }
    if (item.product.stock !== null && item.quantity > item.product.stock) {
      return NextResponse.json({ error: "Cart quantity exceeds stock" }, { status: 409 });
    }
  }

  const vatRate = Number(process.env.BOUTIQUE_VAT_RATE || "20");
  const subtotal = cart.items.reduce((sum, item) => {
    const unit = item.product.priceIndividual ?? item.product.price ?? 0;
    return sum + Number(unit) * item.quantity;
  }, 0);
  const vatAmount = subtotal * vatRate / 100;

  const zone = await prisma.shippingZone.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
  const normalizedCity = city.toLocaleLowerCase("fr");
  const matchedZone = zone.find((entry) => entry.cities.length === 0 || entry.cities.some((entryCity) =>
    normalizedCity.includes(entryCity.toLocaleLowerCase("fr")),
  ));
  let shippingFee = matchedZone ? Number(matchedZone.fee) : 0;
  if (matchedZone?.freeThreshold && subtotal >= Number(matchedZone.freeThreshold)) shippingFee = 0;
  const total = subtotal + vatAmount + shippingFee;

  const order = await prisma.$transaction(async (tx) => {
    for (const item of cart.items) {
      if (item.product.stock !== null) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }
    }
    const created = await tx.order.create({
      data: {
        publicToken: randomUUID(),
        userId: user?.userId || null,
        guestToken: user ? null : guestToken,
        buyerType: "INDIVIDUAL",
        subtotal,
        vatAmount,
        shippingFee,
        total,
        customerName,
        customerPhone,
        customerEmail,
        city,
        address,
        paymentMethod,
        items: {
          create: cart.items.map((item) => {
            const unitPrice = Number(item.product.priceIndividual ?? item.product.price ?? 0);
            return {
              productId: item.productId,
              productName: item.product.titleFr,
              unitPrice,
              vatRate,
              quantity: item.quantity,
              lineTotal: unitPrice * item.quantity,
            };
          }),
        },
      },
    });
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    return created;
  });

  void sendEmail({
    to: customerEmail || "no-reply@qhsebridge.com",
    subject: `Commande ${order.publicToken.slice(0, 8).toUpperCase()}`,
    text: `Votre commande est enregistrée. Total: ${total.toFixed(2)} MAD.`,
  });

  const response = NextResponse.json({
    success: true,
    orderId: order.id,
    publicToken: order.publicToken,
  }, { status: 201 });
  response.cookies.delete(COOKIE_NAME);
  return response;
}
