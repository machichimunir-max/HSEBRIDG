import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { sendNotification } from '@/lib/notifications';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

// POST /api/boutique/orders - Create new order with notification
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customerName,
      customerEmail,
      customerPhone,
      city,
      address,
      paymentMethod,
      items, // Array of { productId, quantity }
      buyerType = 'INDIVIDUAL',
      company,
    } = body;

    // Validate required fields
    if (!customerName || !customerPhone || !city || !address || !items?.length) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Fetch product details and calculate totals
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        return NextResponse.json(
          { error: `Product ${item.productId} not found` },
          { status: 400 }
        );
      }

      const unitPrice = product.price ? Number(product.price) : 0;
      const lineTotal = unitPrice * (item.quantity || 1);
      subtotal += lineTotal;

      orderItems.push({
        productId: product.id,
        productName: product.titleFr,
        unitPrice,
        quantity: item.quantity || 1,
        lineTotal,
        vatRate: 20, // 20% VAT in Morocco
      });
    }

    // Calculate VAT and total
    const vatAmount = subtotal * 0.2; // 20% VAT
    const shippingFee = 0; // Can be calculated based on city
    const total = subtotal + vatAmount + shippingFee;

    // Create order
    const order = await prisma.order.create({
      data: {
        publicToken: uuidv4(),
        buyerType,
        status: 'PENDING',
        subtotal,
        vatAmount,
        shippingFee,
        total,
        customerName,
        customerPhone,
        customerEmail: customerEmail || undefined,
        city,
        address,
        paymentMethod,
        items: {
          create: orderItems.map(item => ({
            productId: item.productId,
            productName: item.productName,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            lineTotal: item.lineTotal,
            vatRate: item.vatRate,
          })),
        },
      },
      include: {
        items: true,
      },
    });

    // Send notifications
    try {
      await sendNotification({
        type: 'order',
        customerName,
        customerEmail,
        customerPhone,
        orderNumber: order.id,
        company,
        items: orderItems.map(item => ({
          name: item.productName,
          quantity: item.quantity,
          price: item.lineTotal,
        })),
        total,
      });
    } catch (notifError) {
      console.error('Notification error:', notifError);
      // Don't fail the order creation if notification fails
    }

    return NextResponse.json(
      {
        orderId: order.id,
        publicToken: order.publicToken,
        total: order.total,
        status: 'created',
        message: 'Commande créée avec succès. Vérifiez vos emails pour la confirmation.',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Order creation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/boutique/orders/[publicToken] - Get order status
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        { error: 'Token required' },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { publicToken: token },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
