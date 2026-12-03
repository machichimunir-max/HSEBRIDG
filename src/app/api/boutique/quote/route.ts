import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { sendNotification } from "@/lib/notifications";

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Honeypot check
    if (typeof body.website === "string" && body.website.trim() !== "") {
      return NextResponse.json({ success: true });
    }

    const { fullName, company, phone, email, category, message, city, deliveryNeeds, ice, items } = body;

    // Validate required fields
    if (!fullName || !phone || !email || (!message && !deliveryNeeds)) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    const combinedMessage = [
      typeof message === "string" ? message.trim() : "",
      ice ? `ICE: ${ice}` : null,
      city ? `Ville / livraison: ${city}` : null,
      deliveryNeeds ? `Besoins de livraison: ${deliveryNeeds}` : null,
    ].filter(Boolean).join("\n");

    const itemInputs = Array.isArray(items) ? items : [];
    const resolvedItems = [];

    for (const item of itemInputs) {
      if (!item?.productId) continue;
      const quantity = Number(item.quantity || 1);
      if (!Number.isInteger(quantity) || quantity < 1) {
        return NextResponse.json({ error: "Invalid quote quantity" }, { status: 400 });
      }

      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        select: { id: true, titleFr: true, salesMode: true, isVisible: true, minQuoteQty: true },
      });

      if (!product || !product.isVisible) continue;
      if (product.salesMode === "CART") continue;
      if (product.minQuoteQty && quantity < product.minQuoteQty) {
        return NextResponse.json({ error: "Minimum quote quantity not reached" }, { status: 400 });
      }

      resolvedItems.push({
        productId: product.id,
        productName: product.titleFr,
        quantity,
        notes: typeof item.notes === "string" ? item.notes : null,
      });
    }

    // Create quote request
    const quoteRequest = await prisma.quoteRequest.create({
      data: {
        fullName,
        company: company || null,
        phone,
        email,
        categoryName: category || "Boutique / Entreprise",
        message: combinedMessage || "Demande de devis entreprise",
        status: "NEW",
        items: resolvedItems.length > 0 ? { create: resolvedItems } : undefined,
      },
    });

    // Send notifications (Email + WhatsApp)
    try {
      await sendNotification({
        type: 'quote',
        customerName: fullName,
        customerEmail: email,
        customerPhone: phone,
        company,
        message: combinedMessage,
        items: resolvedItems.map(item => ({
          name: item.productName,
          quantity: item.quantity,
        })),
      });
    } catch (notifError) {
      console.error('Notification error:', notifError);
      // Don't fail the quote if notification fails
    }

    return NextResponse.json({
      success: true,
      quoteRequestId: quoteRequest.id,
      message: "Demande de devis enregistrée avec succès. Vérifiez vos emails.",
    });
  } catch (error) {
    console.error("Error creating quote request:", error);
    return NextResponse.json(
      { error: "Failed to submit quote request" },
      { status: 500 }
    );
  }
}
