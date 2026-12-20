import { getPrisma } from '@/lib/prisma';

export async function GET() {
  try {
    const prisma = getPrisma();
    const [profile, services, offers, awards, videos, reviews] = await Promise.all([
      prisma.companyProfile.findUnique({ where: { id: 'insure-and-invest' } }),
      prisma.advisoryService.findMany({ orderBy: { sortOrder: 'asc' } }),
      prisma.clientOffer.findMany({ orderBy: { sortOrder: 'asc' } }),
      prisma.recognitionAward.findMany({ orderBy: [{ year: 'desc' }, { sortOrder: 'asc' }] }),
      prisma.videoResource.findMany({ orderBy: { sortOrder: 'asc' } }),
      prisma.clientReview.findMany({ orderBy: { sortOrder: 'asc' } }),
    ]);

    return Response.json({
      profile,
      services,
      offers,
      awards,
      videos,
      reviews,
    });
  } catch (error) {
    console.error('[GET /api/company]', error);
    return Response.json(
      { error: 'Unable to load Insure & Invest profile right now.' },
      { status: 500 }
    );
  }
}
