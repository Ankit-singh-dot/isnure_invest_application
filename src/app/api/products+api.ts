import type { Prisma, ProductCategory } from '@prisma/client';

import { getPrisma } from '@/lib/prisma';

const VALID_CATEGORIES = new Set<ProductCategory>([
  'MUTUAL_FUND',
  'INSURANCE',
  'TAX_SAVING',
  'GUARANTEED_PLAN',
]);

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const categoryParam = url.searchParams.get('category')?.toUpperCase() as
      | ProductCategory
      | undefined;
    const search = url.searchParams.get('search')?.trim();
    const featuredParam = url.searchParams.get('featured');

    const where: Prisma.InvestmentProductWhereInput = {};

    if (categoryParam && VALID_CATEGORIES.has(categoryParam)) {
      where.category = categoryParam;
    }

    if (featuredParam === 'true') {
      where.featured = true;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { subCategory: { contains: search, mode: 'insensitive' } },
        { provider: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const prisma = getPrisma();
    const products = await prisma.investmentProduct.findMany({
      where,
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });

    return Response.json({ products });
  } catch (error) {
    console.error('[GET /api/products]', error);
    return Response.json(
      { error: 'Unable to load investment catalog.' },
      { status: 500 }
    );
  }
}
