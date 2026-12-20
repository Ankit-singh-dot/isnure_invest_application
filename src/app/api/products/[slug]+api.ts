import { getPrisma } from '@/lib/prisma';

export async function GET(
  _request: Request,
  { slug }: { slug: string }
) {
  try {
    const prisma = getPrisma();
    const product = await prisma.investmentProduct.findUnique({
      where: { slug },
    });

    if (!product) {
      return Response.json({ error: 'Product not found.' }, { status: 404 });
    }

    return Response.json({ product });
  } catch (error) {
    console.error('[GET /api/products/[slug]]', error);
    return Response.json(
      { error: 'Unable to load product details.' },
      { status: 500 }
    );
  }
}
