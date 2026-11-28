import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

const COOKIE_NAME = "hse_cart";

async function getCart(request: NextRequest) {
  const user = await getCurrentUser();
  const cookieToken = request.cookies.get(COOKIE_NAME)?.value;

  if (user) {
    let cart = await prisma.cart.findFirst({ where: { userId: user.userId }, include: { items: true } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId: user.userId, buyerType: "INDIVIDUAL" }, include: { items: true } });
    }
    if (cookieToken) {
      const guestCart = await prisma.cart.findUnique({ where: { guestToken: cookieToken }, include: { items: true } });
      if (guestCart) {
        await prisma.$transaction(async (tx) => {
          for (const guestItem of guestCart.items) {
            const existing = cart!.items.find((item) => item.productId === guestItem.productId);
            await tx.cartItem.upsert({
              where: { cartId_productId: { cartId: cart!.id, productId: guestItem.productId } },
              create: { cartId: cart!.id, productId: guestItem.productId, quantity: guestItem.quantity },
              update: { quantity: (existing?.quantity || 0) + guestItem.quantity },
            });
          }
          await tx.cart.delete({ where: { id: guestCart.id } });
        });
        cart = await prisma.cart.findUnique({ where: { id: cart!.id }, include: { items: true } });
      }
    }
    return { cart: cart!, cookieToken: null };
  }

  let token = cookieToken;
  if (!token) token = randomUUID();
  let cart = await prisma.cart.findUnique({ where: { guestToken: token }, include: { items: true } });
  if (!cart) {
    cart = await prisma.cart.create({ data: { guestToken: token, buyerType: "INDIVIDUAL" }, include: { items: true } });
  }
  return { cart, cookieToken: token };
}

export async function GET(request: NextRequest) {
  const { cart, cookieToken } = await getCart(request);
  const items = await prisma.cartItem.findMany({
    where: { cartId: cart.id },
    include: { product: true },
  });
  const response = NextResponse.json({
    cartId: cart.id,
    buyerType: cart.buyerType,
    items: items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      product: {
        id: item.product.id,
        slug: item.product.slug,
        titleFr: item.product.titleFr,
        titleAr: item.product.titleAr,
        images: item.product.images,
        priceIndividual: item.product.priceIndividual ? Number(item.product.priceIndividual) : null,
        price: item.product.price ? Number(item.product.price) : null,
        stock: item.product.stock,
        salesMode: item.product.salesMode,
      },
    })),
  });
  if (cookieToken) {
    response.cookies.set(COOKIE_NAME, cookieToken, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  } else {
    response.cookies.delete(COOKIE_NAME);
  }
  return response;
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const productId = typeof body.productId === "string" ? body.productId : "";
  const quantity = Number(body.quantity || 1);
  const buyerType = body.buyerType === "COMPANY" ? "COMPANY" : "INDIVIDUAL";
  if (!productId || !Number.isInteger(quantity) || quantity < 1) {
    return NextResponse.json({ error: "Invalid cart item" }, { status: 400 });
  }
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isVisible) {
    return NextResponse.json({ error: "Product is not available for purchase" }, { status: 400 });
  }
  if (buyerType === "INDIVIDUAL" && product.salesMode === "QUOTE") {
    return NextResponse.json({ error: "This product is available by quote for companies only" }, { status: 400 });
  }
  if (buyerType === "COMPANY" && product.salesMode === "CART") {
    return NextResponse.json({ error: "This product is only available for individual checkout" }, { status: 400 });
  }
  if (product.stock !== null && quantity > product.stock) {
    return NextResponse.json({ error: "Not enough stock" }, { status: 409 });
  }

  const { cart, cookieToken } = await getCart(request);
  if (cart.buyerType !== buyerType) {
    await prisma.cart.update({
      where: { id: cart.id },
      data: { buyerType },
    });
  }
  const existing = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
  });
  const nextQuantity = (existing?.quantity || 0) + quantity;
  if (product.stock !== null && nextQuantity > product.stock) {
    return NextResponse.json({ error: "Not enough stock" }, { status: 409 });
  }
  await prisma.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId } },
    create: { cartId: cart.id, productId, quantity },
    update: { quantity: nextQuantity },
  });

  const response = NextResponse.json({ success: true }, { status: 201 });
  if (cookieToken) {
    response.cookies.set(COOKIE_NAME, cookieToken, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  } else {
    response.cookies.delete(COOKIE_NAME);
  }
  return response;
}

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  if (body.buyerType === "INDIVIDUAL" || body.buyerType === "COMPANY") {
    const { cart } = await getCart(request);
    await prisma.cart.update({
      where: { id: cart.id },
      data: { buyerType: body.buyerType },
    });
    return NextResponse.json({ success: true, buyerType: body.buyerType });
  }

  const itemId = typeof body.itemId === "string" ? body.itemId : "";
  const quantity = Number(body.quantity);
  if (!itemId || !Number.isInteger(quantity) || quantity < 1) {
    return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
  }
  const { cart } = await getCart(request);
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
    include: { product: true },
  });
  if (!item) return NextResponse.json({ error: "Cart item not found" }, { status: 404 });
  if (item.product.stock !== null && quantity > item.product.stock) {
    return NextResponse.json({ error: "Not enough stock" }, { status: 409 });
  }
  await prisma.cartItem.update({ where: { id: itemId }, data: { quantity } });
  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest) {
  const itemId = request.nextUrl.searchParams.get("itemId");
  if (!itemId) return NextResponse.json({ error: "itemId is required" }, { status: 400 });
  const { cart } = await getCart(request);
  await prisma.cartItem.deleteMany({ where: { id: itemId, cartId: cart.id } });
  return NextResponse.json({ success: true });
}
