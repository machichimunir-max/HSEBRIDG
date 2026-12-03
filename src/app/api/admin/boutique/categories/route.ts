import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getCurrentUser } from '@/lib/session';
import { requireRole } from '@/lib/authorization';

const prisma = new PrismaClient();

// GET /api/admin/boutique/categories - List all categories
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || !requireRole('ADMIN', user)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const categories = await prisma.productCategory.findMany({
      orderBy: { order: 'asc' },
      include: {
        _count: { select: { products: true } },
      },
    });

    return NextResponse.json(categories);
  } catch (error) {
    console.error('GET categories error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/admin/boutique/categories - Create category
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || !requireRole('ADMIN', user)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { titleFr, titleAr, descriptionFr, descriptionAr, slug } = body;

    // Validate required fields
    if (!titleFr || !titleAr || !slug) {
      return NextResponse.json(
        { error: 'titleFr, titleAr, and slug are required' },
        { status: 400 }
      );
    }

    // Check if slug is unique
    const existing = await prisma.productCategory.findUnique({
      where: { slug },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Slug already exists' },
        { status: 400 }
      );
    }

    // Get max order
    const maxOrder = await prisma.productCategory.aggregate({
      _max: { order: true },
    });

    const category = await prisma.productCategory.create({
      data: {
        slug,
        titleFr,
        titleAr,
        descriptionFr: descriptionFr || '',
        descriptionAr: descriptionAr || '',
        order: (maxOrder._max.order ?? -1) + 1,
        isVisible: true,
      },
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error('POST category error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
