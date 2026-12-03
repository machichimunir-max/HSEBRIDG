import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { getCurrentUser } from '@/lib/session';
import { requireRole } from '@/lib/authorization';

const prisma = new PrismaClient();

// GET /api/admin/boutique/categories/[id] - Get single category
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !requireRole('ADMIN', user)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const category = await prisma.productCategory.findUnique({
      where: { id: params.id },
      include: {
        _count: { select: { products: true } },
      },
    });

    if (!category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }

    return NextResponse.json(category);
  } catch (error) {
    console.error('GET category error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT /api/admin/boutique/categories/[id] - Update category
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !requireRole('ADMIN', user)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { titleFr, titleAr, descriptionFr, descriptionAr, slug, isVisible, order } = body;

    // Check if slug is unique (excluding current category)
    if (slug) {
      const existing = await prisma.productCategory.findUnique({
        where: { slug },
      });

      if (existing && existing.id !== params.id) {
        return NextResponse.json(
          { error: 'Slug already exists' },
          { status: 400 }
        );
      }
    }

    const category = await prisma.productCategory.update({
      where: { id: params.id },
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
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user || !requireRole('ADMIN', user)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if category has products
    const productCount = await prisma.product.count({
      where: { categoryId: params.id },
    });

    if (productCount > 0) {
      return NextResponse.json(
        { error: 'Cannot delete category with products. Move or delete products first.' },
        { status: 400 }
      );
    }

    await prisma.productCategory.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE category error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
