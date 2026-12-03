import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getCurrentUser } from '@/lib/session';
import { requireRole } from '@/lib/authorization';

const prisma = new PrismaClient();

// GET /api/admin/boutique/categories - List all categories
export async function GET(req: NextRequest) {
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

// PUT /api/admin/boutique/categories/[id] - Update category
export async function PUT(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || !requireRole('ADMIN', user)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const id = url.pathname.split('/').pop();

    if (!id) {
      return NextResponse.json({ error: 'Category ID is required' }, { status: 400 });
    }

    const body = await req.json();
    const { titleFr, titleAr, descriptionFr, descriptionAr, slug, isVisible, order } = body;

    // Check if slug is unique (excluding current category)
    if (slug) {
      const existing = await prisma.productCategory.findUnique({
        where: { slug },
      });

      if (existing && existing.id !== id) {
        return NextResponse.json(
          { error: 'Slug already exists' },
          { status: 400 }
        );
      }
    }

    const category = await prisma.productCategory.update({
      where: { id },
      data: {
        ...(titleFr && { titleFr }),
        ...(titleAr && { titleAr }),
        ...(descriptionFr !== undefined && { descriptionFr }),
        ...(descriptionAr !== undefined && { descriptionAr }),
        ...(slug && { slug }),
        ...(isVisible !== undefined && { isVisible }),
        ...(order !== undefined && { order }),
      },
    });

    return NextResponse.json(category);
  } catch (error) {
    console.error('PUT category error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE /api/admin/boutique/categories/[id] - Delete category
export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || !requireRole('ADMIN', user)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(req.url);
    const id = url.pathname.split('/').pop();

    if (!id) {
      return NextResponse.json({ error: 'Category ID is required' }, { status: 400 });
    }

    // Check if category has products
    const productCount = await prisma.product.count({
      where: { categoryId: id },
    });

    if (productCount > 0) {
      return NextResponse.json(
        { error: 'Cannot delete category with products. Move or delete products first.' },
        { status: 400 }
      );
    }

    await prisma.productCategory.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE category error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
