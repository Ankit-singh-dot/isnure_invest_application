import 'dotenv/config';
import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient, ProductCategory, RiskProfile } from '@prisma/client';

const connectionString = process.env.DATABASE_URL ?? process.env.DIRECT_URL;
if (!connectionString) {
  throw new Error('Set DATABASE_URL in .env before running the seed script.');
}

const adapter = new PrismaNeon({ connectionString });
const prisma = new PrismaClient({ adapter });

const WEBSITE_SOURCE = 'WEBSITE_INSURE_INVEST';
const SAMPLE_SOURCE = 'SAMPLE_CATALOG';

async function seedCompanyProfile() {
  await prisma.companyProfile.upsert({
    where: { id: 'insure-and-invest' },
    create: {
      id: 'insure-and-invest',
      name: 'Insure & Invest',
      tagline: 'Better Life. Better Returns.',
      establishedYear: 1999,
      yearsLabel: '26+',
      aumLabel: '₹30 Cr+',
      insuranceBookLabel: '₹2 Cr+',
      familiesServedLabel: '350+',
      goal2027Label: '1,000+',
      mission:
        'We help people achieve their dreams and gain financial freedom, making insurance and investment simple, transparent and stress-free, so that no one has to face financial uncertainty alone.',
      founderName: 'Chetan Vora',
      founderRole: 'Founder & CEO',
      founderPhones: ['+91 98205 95586', '+91 90822 34635'],
      coFounderName: 'Dhairya Vora',
      coFounderRole: 'Co-Founder & Business Head',
      coFounderPhones: ['+91 96190 66722', '+91 87793 85516'],
      primaryWhatsapp: '919619066722',
      officeAddress:
        'Shop No. 5, Royal Mangal Building, NP Thakkar Rd, Navpada, Vile Parle East, Mumbai, Maharashtra 400057',
      mapsUrl: 'https://share.google/YhnI7MKZGaKVk1veB',
      websiteUrl: 'https://www.insureandinvest.in/',
      instagramUrl: 'https://www.instagram.com/insureandinvest5',
      youtubeUrl: 'https://youtube.com/@insureinvest4461',
      facebookUrl: 'https://www.facebook.com/share/19y4CXfGvh/',
      disclaimer:
        'Insurance is the subject matter of solicitation. Mutual fund investments are subject to market risks; read all scheme-related documents carefully.',
    },
    update: {
      name: 'Insure & Invest',
      tagline: 'Better Life. Better Returns.',
      yearsLabel: '26+',
      aumLabel: '₹30 Cr+',
      insuranceBookLabel: '₹2 Cr+',
      familiesServedLabel: '350+',
      goal2027Label: '1,000+',
      mission:
        'We help people achieve their dreams and gain financial freedom, making insurance and investment simple, transparent and stress-free, so that no one has to face financial uncertainty alone.',
      founderPhones: ['+91 98205 95586', '+91 90822 34635'],
      coFounderPhones: ['+91 96190 66722', '+91 87793 85516'],
      primaryWhatsapp: '919619066722',
      officeAddress:
        'Shop No. 5, Royal Mangal Building, NP Thakkar Rd, Navpada, Vile Parle East, Mumbai, Maharashtra 400057',
      disclaimer:
        'Insurance is the subject matter of solicitation. Mutual fund investments are subject to market risks; read all scheme-related documents carefully.',
    },
  });
}

async function seedServicesAndOffers() {
  const services = [
    {
      slug: 'financial-planning-explained',
      group: 'Clarity & Basics',
      title: 'Financial planning, explained',
      description: 'Educate the need to undertake financial planning.',
      sortOrder: 1,
    },
    {
      slug: 'clarity-on-your-goals',
      group: 'Clarity & Basics',
      title: 'Clarity on your goals',
      description: 'Assist in understanding financial goals.',
      sortOrder: 2,
    },
    {
      slug: 'risk-profiling',
      group: 'Clarity & Basics',
      title: 'Risk profiling',
      description: 'Help to evaluate your financial risk profile.',
      sortOrder: 3,
    },
    {
      slug: 'financial-concepts',
      group: 'Clarity & Basics',
      title: 'Financial concepts',
      description: 'Help to understand financial concepts.',
      sortOrder: 4,
    },
    {
      slug: 'scheme-selection',
      group: 'Schemes & Growth',
      title: 'Scheme selection',
      description: 'Assist in the selection and understanding of schemes.',
      sortOrder: 5,
    },
    {
      slug: 'review-and-rebalancing',
      group: 'Schemes & Growth',
      title: 'Review & rebalancing',
      description: 'Support with portfolio review and rebalancing.',
      sortOrder: 6,
    },
    {
      slug: 'execution-and-operations',
      group: 'Ongoing Care',
      title: 'Execution & operations',
      description: 'Support in execution and day-to-day operations.',
      sortOrder: 7,
    },
    {
      slug: 'regular-updates',
      group: 'Ongoing Care',
      title: 'Regular updates',
      description: 'Share regular information updates about current affairs.',
      sortOrder: 8,
    },
  ];

  for (const s of services) {
    await prisma.advisoryService.upsert({
      where: { slug: s.slug },
      create: s,
      update: s,
    });
  }

  const offers = [
    {
      slug: 'free-portfolio-review',
      badge: 'START HERE',
      title: 'Free Portfolio Review',
      description:
        "Bring what you already hold. We'll look at it with you, and tell you plainly what's working and what isn't.",
      sortOrder: 1,
    },
    {
      slug: 'educational-workshops',
      badge: null,
      title: 'Educational workshops and webinars',
      description:
        'Plain-language sessions that make saving, investing and protection click.',
      sortOrder: 2,
    },
    {
      slug: 'personalized-financial-planning',
      badge: null,
      title: 'Personalized Financial Planning',
      description:
        "Tailored roadmaps shaped around your family's goals and risk appetite.",
      sortOrder: 3,
    },
    {
      slug: 'annual-financial-checkups',
      badge: null,
      title: 'Annual Financial checkups',
      description:
        'Yearly reviews to keep allocations healthy as your life evolves.',
      sortOrder: 4,
    },
    {
      slug: 'tax-planning-strategy',
      badge: null,
      title: 'Tax Planning and Strategy',
      description:
        'Structured early so March is calm, organised and predictable.',
      sortOrder: 5,
    },
    {
      slug: 'insurance-planning',
      badge: null,
      title: 'Insurance Planning',
      description:
        'Health, life and general cover chosen to genuinely protect your family.',
      sortOrder: 6,
    },
  ];

  for (const o of offers) {
    await prisma.clientOffer.upsert({
      where: { slug: o.slug },
      create: o,
      update: o,
    });
  }
}

async function seedRecognitionVideosReviews() {
  const awards = [
    {
      slug: '2004-zonal-manager-champion',
      year: 2004,
      location: 'INDIA',
      title: 'Zonal Manager Champion',
      subtitle: 'Awarded by LIC',
      sortOrder: 1,
    },
    {
      slug: '2010-goa-regional-conference',
      year: 2010,
      location: 'GOA',
      title: 'Excellent performance',
      subtitle: 'Regional Conference',
      sortOrder: 2,
    },
    {
      slug: '2010-mdrt-qualifier',
      year: 2010,
      location: null,
      title: 'MDRT qualifier',
      subtitle: 'Million Dollar Round Table',
      sortOrder: 3,
    },
    {
      slug: '2011-bangkok-health-conference',
      year: 2011,
      location: 'BANGKOK',
      title: 'Outstanding performance',
      subtitle: 'International Health Conference',
      sortOrder: 4,
    },
    {
      slug: '2017-sri-lanka-health-contest',
      year: 2017,
      location: 'SRI LANKA',
      title: 'Outstanding performance',
      subtitle: 'Health Insurance Contest',
      sortOrder: 5,
    },
    {
      slug: '2017-mdrt-qualifier',
      year: 2017,
      location: null,
      title: 'MDRT qualifier',
      subtitle: 'Million Dollar Round Table',
      sortOrder: 6,
    },
    {
      slug: '2018-thailand-general-insurance',
      year: 2018,
      location: 'THAILAND',
      title: 'Certificate of Achievement',
      subtitle: 'General Insurance Business',
      sortOrder: 7,
    },
    {
      slug: '2019-general-insurance-health',
      year: 2019,
      location: null,
      title: 'Certificate of Excellence',
      subtitle: 'General Insurance Health Business',
      sortOrder: 8,
    },
    {
      slug: '2025-bangkok-health-contest',
      year: 2025,
      location: 'BANGKOK',
      title: 'Outstanding performance',
      subtitle: 'Health Insurance Contest',
      sortOrder: 9,
    },
  ];

  for (const a of awards) {
    await prisma.recognitionAward.upsert({
      where: { slug: a.slug },
      create: a,
      update: a,
    });
  }

  const videos = [
    {
      slug: 'term-insurance-simplified',
      tag: 'PROTECTION BASICS',
      title: 'Term Insurance Simplified',
      youtubeUrl: 'https://www.youtube.com/watch?v=K_ALbZZ6mQg',
      sortOrder: 1,
    },
    {
      slug: 'guaranteed-return-plans',
      tag: 'SAVINGS & INCOME',
      title: 'Guaranteed Return Plans',
      youtubeUrl: 'https://www.youtube.com/watch?v=6KVqeM8vAMU',
      sortOrder: 2,
    },
    {
      slug: 'super-top-up-policy',
      tag: 'HEALTH COVER',
      title: 'Importance of Super Top-Up Policy',
      youtubeUrl: 'https://www.youtube.com/watch?v=SX_pJL1Fb1Q',
      sortOrder: 3,
    },
    {
      slug: 'special-health-insurance-plans',
      tag: 'FAMILY HEALTH',
      title: 'Special Health Insurance Plans',
      youtubeUrl: 'https://www.youtube.com/watch?v=EXkPQ_C7hs4',
      sortOrder: 4,
    },
  ];

  for (const v of videos) {
    await prisma.videoResource.upsert({
      where: { slug: v.slug },
      create: v,
      update: v,
    });
  }

  const reviews = [
    {
      slug: 'jignesh-soni',
      reviewerName: 'Jignesh Soni',
      sourceLabel: 'Google Review',
      rating: 5,
      summary: 'Investing for over a decade across mutual funds and financial products.',
      sortOrder: 1,
    },
    {
      slug: 'pooja-dedhia',
      reviewerName: 'Pooja Dedhia',
      sourceLabel: 'Google Review',
      rating: 5,
      summary: 'Client for 1.5 years with consistent advisory support.',
      sortOrder: 2,
    },
    {
      slug: 'chidanand-patil',
      reviewerName: 'Chidanand Patil',
      sourceLabel: 'Google Review',
      rating: 5,
      summary: 'Deep knowledge of markets, mutual funds, and insurance with helpful staff.',
      sortOrder: 3,
    },
    {
      slug: 'mansi-shah',
      reviewerName: 'Mansi Shah',
      sourceLabel: 'Google Review',
      rating: 5,
      summary: 'Hassle-free service, prompt answers, and thoughtful financial planning advice.',
      sortOrder: 4,
    },
    {
      slug: 'himesh-mankad',
      reviewerName: 'Himesh Mankad',
      sourceLabel: 'Google Review',
      rating: 5,
      summary: 'Prompt service, friendly advisors, and strong portfolio outcomes.',
      sortOrder: 5,
    },
    {
      slug: 'jash-parmar',
      reviewerName: 'Jash Parmar',
      sourceLabel: 'Google Review',
      rating: 5,
      summary: 'Investing for 2.5 years with steady returns.',
      sortOrder: 6,
    },
    {
      slug: 'saurabh-parekh',
      reviewerName: 'Saurabh Parekh',
      sourceLabel: 'Local Guide · Google Review',
      rating: 5,
      summary: '1.5 years of smooth advisory experience.',
      sortOrder: 7,
    },
    {
      slug: 'manasvi-bansal',
      reviewerName: 'Manasvi Bansal',
      sourceLabel: 'Google Review',
      rating: 5,
      summary: 'Always available with reliable financial advice.',
      sortOrder: 8,
    },
  ];

  for (const r of reviews) {
    await prisma.clientReview.upsert({
      where: { slug: r.slug },
      create: r,
      update: r,
    });
  }
}

async function seedProducts() {
  const products = [
    // Real advisory & insurance categories featured on insure-invest-yvaj-weld.vercel.app
    {
      slug: 'mutual-fund-sip-advisory',
      name: 'Goal-Based Mutual Fund SIP',
      shortName: 'MF SIP Plan',
      category: ProductCategory.MUTUAL_FUND,
      subCategory: 'SIP Advisory',
      provider: 'Insure & Invest',
      description:
        'Disciplined monthly investing matched to your risk profile, goal horizon, and annual rebalancing review.',
      riskLevel: RiskProfile.MODERATE,
      minSipAmount: 500,
      minLumpsumAmount: null,
      lockInLabel: 'Open-ended',
      return1Y: null,
      return3Y: null,
      return5Y: null,
      expenseRatio: null,
      navValue: null,
      dataSource: WEBSITE_SOURCE,
      isIllustrative: false,
      featured: true,
      sortOrder: 1,
      highlights: [
        'Schemes shortlisted after your risk profiling',
        'Supports annual step-up planning',
        'Annual review and rebalancing included',
      ],
    },
    {
      slug: 'mutual-fund-lumpsum-advisory',
      name: 'Lumpsum Mutual Fund Allocation',
      shortName: 'MF Lumpsum',
      category: ProductCategory.MUTUAL_FUND,
      subCategory: 'Lumpsum Advisory',
      provider: 'Insure & Invest',
      description:
        'One-time capital deployment structured across debt, hybrid, and equity categories based on timeline.',
      riskLevel: RiskProfile.GROWTH,
      minSipAmount: null,
      minLumpsumAmount: 10000,
      lockInLabel: 'Scheme-dependent',
      return1Y: null,
      return3Y: null,
      return5Y: null,
      expenseRatio: null,
      navValue: null,
      dataSource: WEBSITE_SOURCE,
      isIllustrative: false,
      featured: false,
      sortOrder: 2,
      highlights: [
        'Staggered STP options for market volatility',
        'Tax-aware holding period guidance',
        'Dedicated relationship manager support',
      ],
    },
    {
      slug: 'term-life-insurance',
      name: 'Term Life Insurance Cover',
      shortName: 'Term Cover',
      category: ProductCategory.INSURANCE,
      subCategory: 'Life Protection',
      provider: 'Insure & Invest',
      description:
        'Pure protection term life policy sized around the 12× annual income plus liabilities benchmark.',
      riskLevel: RiskProfile.CONSERVATIVE,
      minSipAmount: 500,
      minLumpsumAmount: null,
      lockInLabel: 'Policy term',
      return1Y: null,
      return3Y: null,
      return5Y: null,
      expenseRatio: null,
      navValue: null,
      dataSource: WEBSITE_SOURCE,
      isIllustrative: false,
      featured: true,
      sortOrder: 3,
      highlights: [
        'High cover-to-premium ratio for dependents',
        'Claim and documentation support by operations team',
        'Pairable with riders as family needs evolve',
      ],
    },
    {
      slug: 'family-health-insurance',
      name: 'Special Health Insurance Plans',
      shortName: 'Family Health',
      category: ProductCategory.INSURANCE,
      subCategory: 'Health Cover',
      provider: 'Insure & Invest',
      description:
        'Comprehensive family health protection reviewed carefully for sub-limits, waiting periods, and claim clauses.',
      riskLevel: RiskProfile.CONSERVATIVE,
      minSipAmount: 1000,
      minLumpsumAmount: null,
      lockInLabel: 'Annual renewal',
      return1Y: null,
      return3Y: null,
      return5Y: null,
      expenseRatio: null,
      navValue: null,
      dataSource: WEBSITE_SOURCE,
      isIllustrative: false,
      featured: true,
      sortOrder: 4,
      highlights: [
        'Checks room-rent caps and co-pay clauses before purchase',
        'Renewal tracking and cashless claim assistance',
        'Multi-generational family options',
      ],
    },
    {
      slug: 'health-super-top-up',
      name: 'Health Super Top-Up Policy',
      shortName: 'Super Top-Up',
      category: ProductCategory.INSURANCE,
      subCategory: 'Health Cover',
      provider: 'Insure & Invest',
      description:
        'Cost-effective additional hospitalisation buffer layered over your base employer or family health plan.',
      riskLevel: RiskProfile.CONSERVATIVE,
      minSipAmount: 500,
      minLumpsumAmount: null,
      lockInLabel: 'Annual renewal',
      return1Y: null,
      return3Y: null,
      return5Y: null,
      expenseRatio: null,
      navValue: null,
      dataSource: WEBSITE_SOURCE,
      isIllustrative: false,
      featured: false,
      sortOrder: 5,
      highlights: [
        'Protects savings against high-value medical bills',
        'Aggregate annual deductible structure',
        'Affordable upgrade to ₹25L–₹1 Cr total cover',
      ],
    },
    {
      slug: 'guaranteed-return-plans',
      name: 'Guaranteed Return Plans',
      shortName: 'Guaranteed Plan',
      category: ProductCategory.GUARANTEED_PLAN,
      subCategory: 'Savings & Income',
      provider: 'Insure & Invest',
      description:
        'Fixed-benefit savings and regular income plans designed for predictable milestones and capital protection.',
      riskLevel: RiskProfile.CONSERVATIVE,
      minSipAmount: 2500,
      minLumpsumAmount: 25000,
      lockInLabel: 'Plan tenure',
      return1Y: null,
      return3Y: null,
      return5Y: null,
      expenseRatio: null,
      navValue: null,
      dataSource: WEBSITE_SOURCE,
      isIllustrative: false,
      featured: true,
      sortOrder: 6,
      highlights: [
        'Pre-defined maturity or income payouts',
        'Suited for conservative milestones',
        'Complements market-linked mutual funds',
      ],
    },
    {
      slug: 'tax-planning-elss',
      name: 'Tax Planning & ELSS Strategy',
      shortName: 'Tax & ELSS',
      category: ProductCategory.TAX_SAVING,
      subCategory: 'Tax Strategy',
      provider: 'Insure & Invest',
      description:
        'Early-year tax structuring combining Section 80C/80D eligibility review with long-term compounding.',
      riskLevel: RiskProfile.GROWTH,
      minSipAmount: 500,
      minLumpsumAmount: 500,
      lockInLabel: '3 yrs (ELSS)',
      return1Y: null,
      return3Y: null,
      return5Y: null,
      expenseRatio: null,
      navValue: null,
      dataSource: WEBSITE_SOURCE,
      isIllustrative: false,
      featured: true,
      sortOrder: 7,
      highlights: [
        'Planned early so March is calm and organised',
        'Reviews old vs. new regime suitability',
        'Pairs ELSS investments with health cover deductions',
      ],
    },
    {
      slug: 'general-insurance-cover',
      name: 'General Insurance Cover',
      shortName: 'General Cover',
      category: ProductCategory.INSURANCE,
      subCategory: 'General Insurance',
      provider: 'Insure & Invest',
      description:
        'Non-life protection policies covering home, travel, personal accident, and essential assets.',
      riskLevel: RiskProfile.CONSERVATIVE,
      minSipAmount: null,
      minLumpsumAmount: 2000,
      lockInLabel: 'Annual renewal',
      return1Y: null,
      return3Y: null,
      return5Y: null,
      expenseRatio: null,
      navValue: null,
      dataSource: WEBSITE_SOURCE,
      isIllustrative: false,
      featured: false,
      sortOrder: 8,
      highlights: [
        'Protection against unexpected asset losses',
        'Timely renewal alerts by operations team',
        'Documentation handled end-to-end',
      ],
    },

    // Sample Mutual Fund category cards (clearly flagged isIllustrative: true — NOT scraped from marketing site)
    {
      slug: 'sample-nifty-50-index-fund',
      name: 'Nifty 50 Index Fund (Direct)',
      shortName: 'Nifty 50 Index',
      category: ProductCategory.MUTUAL_FUND,
      subCategory: 'Index · Large Cap',
      provider: 'Sample Catalog',
      description:
        'Illustrative sample entry mirroring India’s top 50 large-cap companies. Replace with live AMFI/BSE Star MF scheme feed.',
      riskLevel: RiskProfile.GROWTH,
      minSipAmount: 500,
      minLumpsumAmount: 1000,
      lockInLabel: 'Open-ended',
      return1Y: 11.4,
      return3Y: 13.8,
      return5Y: 14.6,
      expenseRatio: 0.18,
      navValue: 182.45,
      dataSource: SAMPLE_SOURCE,
      isIllustrative: true,
      featured: true,
      sortOrder: 20,
      highlights: [
        'Illustrative benchmark sample — not live NAV',
        'Low-cost core equity allocation example',
        'Suitable for 5+ year goal horizons',
      ],
    },
    {
      slug: 'sample-flexi-cap-growth-fund',
      name: 'Diversified Flexi Cap Fund',
      shortName: 'Flexi Cap',
      category: ProductCategory.MUTUAL_FUND,
      subCategory: 'Equity · Flexi Cap',
      provider: 'Sample Catalog',
      description:
        'Illustrative sample scheme investing across large, mid, and small-cap stocks dynamically. Connect live AMFI feed before production.',
      riskLevel: RiskProfile.GROWTH,
      minSipAmount: 500,
      minLumpsumAmount: 5000,
      lockInLabel: 'Open-ended',
      return1Y: 14.2,
      return3Y: 16.5,
      return5Y: 17.1,
      expenseRatio: 0.72,
      navValue: 74.18,
      dataSource: SAMPLE_SOURCE,
      isIllustrative: true,
      featured: true,
      sortOrder: 21,
      highlights: [
        'Illustrative sample — not live scheme data',
        'Flexible allocation across market caps',
        'Designed for 5–10+ year compounding',
      ],
    },
    {
      slug: 'sample-balanced-advantage-hybrid',
      name: 'Balanced Advantage Hybrid Fund',
      shortName: 'Balanced Hybrid',
      category: ProductCategory.MUTUAL_FUND,
      subCategory: 'Hybrid · Dynamic',
      provider: 'Sample Catalog',
      description:
        'Illustrative sample hybrid scheme balancing equity and debt to smooth volatility. Connect live AMFI feed before production.',
      riskLevel: RiskProfile.MODERATE,
      minSipAmount: 500,
      minLumpsumAmount: 5000,
      lockInLabel: 'Open-ended',
      return1Y: 10.1,
      return3Y: 11.9,
      return5Y: 12.2,
      expenseRatio: 0.65,
      navValue: 48.92,
      dataSource: SAMPLE_SOURCE,
      isIllustrative: true,
      featured: false,
      sortOrder: 22,
      highlights: [
        'Illustrative sample — not live scheme data',
        'Lower drawdown profile than pure equity',
        'Common starter fund for moderate investors',
      ],
    },
    {
      slug: 'sample-mid-cap-opportunities',
      name: 'Mid Cap Opportunities Fund',
      shortName: 'Mid Cap',
      category: ProductCategory.MUTUAL_FUND,
      subCategory: 'Equity · Mid Cap',
      provider: 'Sample Catalog',
      description:
        'Illustrative sample mid-cap growth fund for higher long-term return potential with higher volatility.',
      riskLevel: RiskProfile.AGGRESSIVE,
      minSipAmount: 1000,
      minLumpsumAmount: 5000,
      lockInLabel: 'Open-ended',
      return1Y: 17.6,
      return3Y: 20.4,
      return5Y: 21.2,
      expenseRatio: 0.81,
      navValue: 136.3,
      dataSource: SAMPLE_SOURCE,
      isIllustrative: true,
      featured: false,
      sortOrder: 23,
      highlights: [
        'Illustrative sample — not live scheme data',
        'Higher volatility — suited for 7+ year goals',
        'SIP recommended over lumpsum',
      ],
    },
    {
      slug: 'sample-elss-tax-saver-fund',
      name: 'ELSS Tax Saver Fund',
      shortName: 'ELSS Saver',
      category: ProductCategory.TAX_SAVING,
      subCategory: 'Equity · ELSS',
      provider: 'Sample Catalog',
      description:
        'Illustrative sample ELSS scheme with a 3-year statutory lock-in for old-regime Section 80C tax planning.',
      riskLevel: RiskProfile.GROWTH,
      minSipAmount: 500,
      minLumpsumAmount: 500,
      lockInLabel: '3 yrs lock-in',
      return1Y: 13.5,
      return3Y: 15.8,
      return5Y: 16.4,
      expenseRatio: 0.68,
      navValue: 91.64,
      dataSource: SAMPLE_SOURCE,
      isIllustrative: true,
      featured: false,
      sortOrder: 24,
      highlights: [
        'Illustrative sample — not live scheme data',
        'Shortest lock-in among 80C instruments',
        'Equity market-linked returns',
      ],
    },
    {
      slug: 'sample-liquid-emergency-fund',
      name: 'Liquid & Emergency Debt Fund',
      shortName: 'Liquid Fund',
      category: ProductCategory.MUTUAL_FUND,
      subCategory: 'Debt · Liquid',
      provider: 'Sample Catalog',
      description:
        'Illustrative sample debt fund for short-term emergency reserves and parking surplus cash.',
      riskLevel: RiskProfile.CONSERVATIVE,
      minSipAmount: 1000,
      minLumpsumAmount: 5000,
      lockInLabel: 'No lock-in',
      return1Y: 6.9,
      return3Y: 6.6,
      return5Y: 5.9,
      expenseRatio: 0.19,
      navValue: 1124.8,
      dataSource: SAMPLE_SOURCE,
      isIllustrative: true,
      featured: false,
      sortOrder: 25,
      highlights: [
        'Illustrative sample — not live scheme data',
        'Low duration fixed-income exposure',
        'Useful for emergency cash buckets',
      ],
    },
  ];

  for (const p of products) {
    await prisma.investmentProduct.upsert({
      where: { slug: p.slug },
      create: p,
      update: p,
    });
  }
}

async function main() {
  console.log('Seeding Insure & Invest database...');
  await seedCompanyProfile();
  await seedServicesAndOffers();
  await seedRecognitionVideosReviews();
  await seedProducts();
  console.log('Seed completed cleanly.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
