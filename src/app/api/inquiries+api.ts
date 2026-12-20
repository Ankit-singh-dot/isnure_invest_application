import { z } from 'zod';

import { getPrisma } from '@/lib/prisma';

const createInquirySchema = z.object({
  investorId: z.string().min(5, 'Complete KYC before placing a request'),
  productSlug: z.string().min(1),
  mode: z.enum(['SIP', 'LUMPSUM', 'POLICY_ENQUIRY']),
  amount: z.coerce
    .number()
    .int('Enter a whole rupee amount')
    .min(500, 'Minimum amount is ₹500')
    .max(50000000, 'Amount exceeds online request limit'),
  notes: z.string().trim().max(300).optional().default(''),
});

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const investorId = url.searchParams.get('investorId')?.trim();

    if (!investorId) {
      return Response.json({ error: 'investorId is required.' }, { status: 400 });
    }

    const prisma = getPrisma();
    const inquiries = await prisma.investmentInquiry.findMany({
      where: { investorId },
      include: {
        product: {
          select: {
            slug: true,
            name: true,
            shortName: true,
            category: true,
            subCategory: true,
            isIllustrative: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return Response.json({ inquiries });
  } catch (error) {
    console.error('[GET /api/inquiries]', error);
    return Response.json(
      { error: 'Unable to load investment requests.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const parsed = createInquirySchema.safeParse(rawBody);

    if (!parsed.success) {
      return Response.json(
        {
          error: 'Check your investment details and try again.',
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { investorId, productSlug, mode, amount, notes } = parsed.data;
    const prisma = getPrisma();

    const [investor, product] = await Promise.all([
      prisma.investor.findUnique({ where: { id: investorId }, select: { id: true } }),
      prisma.investmentProduct.findUnique({ where: { slug: productSlug } }),
    ]);

    if (!investor) {
      return Response.json(
        { error: 'Investor KYC record not found. Please complete onboarding.' },
        { status: 404 }
      );
    }

    if (!product) {
      return Response.json({ error: 'Investment product not found.' }, { status: 404 });
    }

    const inquiry = await prisma.investmentInquiry.create({
      data: {
        investorId: investor.id,
        productId: product.id,
        mode,
        amount,
        notes: notes || null,
        status: 'REQUESTED',
      },
      include: {
        product: {
          select: {
            slug: true,
            name: true,
            shortName: true,
            category: true,
            subCategory: true,
            isIllustrative: true,
          },
        },
      },
    });

    return Response.json({ inquiry }, { status: 201 });
  } catch (error) {
    console.error('[POST /api/inquiries]', error);
    return Response.json(
      { error: 'Could not save your investment request.' },
      { status: 500 }
    );
  }
}
