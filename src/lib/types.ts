export type ProductCategory =
  | 'MUTUAL_FUND'
  | 'INSURANCE'
  | 'TAX_SAVING'
  | 'GUARANTEED_PLAN';

export type InvestmentMode = 'SIP' | 'LUMPSUM' | 'POLICY_ENQUIRY';

export interface BankAccountSummary {
  id: string;
  accountHolder: string;
  maskedAccountNumber: string;
  accountLast4: string;
  ifscCode: string;
  bankName: string;
  accountType: string;
  isVerified: boolean;
}

export interface NomineeSummary {
  id: string;
  optedOut: boolean;
  fullName: string;
  relation: string | null;
  dateOfBirth: string;
  sharePercent: number;
}

export interface InvestorProfile {
  id: string;
  maskedPan: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  maritalStatus: string;
  fatherOrSpouseName: string;
  aadhaarLast4: string;
  mobile: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  occupation: string;
  annualIncome: string;
  sourceOfWealth: string;
  taxResidency: string;
  isPoliticallyExposed: boolean;
  riskProfile: string;
  investmentExperience: string;
  fatcaDeclared: boolean;
  termsAccepted: boolean;
  kycStatus: 'SUBMITTED' | 'UNDER_REVIEW' | 'VERIFIED';
  kycSubmittedAt: string;
  bankAccount: BankAccountSummary | null;
  nominee: NomineeSummary | null;
}

export interface InvestmentProduct {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  category: ProductCategory;
  subCategory: string;
  provider: string;
  description: string;
  riskLevel: string | null;
  minSipAmount: number | null;
  minLumpsumAmount: number | null;
  lockInLabel: string | null;
  return1Y: number | null;
  return3Y: number | null;
  return5Y: number | null;
  expenseRatio: number | null;
  navValue: number | null;
  dataSource: string;
  isIllustrative: boolean;
  featured: boolean;
  sortOrder: number;
  highlights: string[];
}

export interface InvestmentInquiry {
  id: string;
  mode: InvestmentMode;
  amount: number;
  notes: string | null;
  status: string;
  createdAt: string;
  product: {
    slug: string;
    name: string;
    shortName: string;
    category: ProductCategory;
    subCategory: string;
    isIllustrative: boolean;
  };
}

export interface CompanyProfile {
  id: string;
  name: string;
  tagline: string;
  establishedYear: number;
  yearsLabel: string;
  aumLabel: string;
  insuranceBookLabel: string;
  familiesServedLabel: string;
  goal2027Label: string;
  mission: string;
  founderName: string;
  founderRole: string;
  founderPhones: string[];
  coFounderName: string;
  coFounderRole: string;
  coFounderPhones: string[];
  primaryWhatsapp: string;
  officeAddress: string;
  mapsUrl: string;
  websiteUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  facebookUrl: string;
  disclaimer: string;
}

export interface AdvisoryService {
  id: string;
  slug: string;
  group: string;
  title: string;
  description: string;
}

export interface ClientOffer {
  id: string;
  slug: string;
  badge: string | null;
  title: string;
  description: string;
}

export interface RecognitionAward {
  id: string;
  slug: string;
  year: number;
  location: string | null;
  title: string;
  subtitle: string;
}

export interface VideoResource {
  id: string;
  slug: string;
  tag: string;
  title: string;
  youtubeUrl: string;
}

export interface ClientReview {
  id: string;
  slug: string;
  reviewerName: string;
  sourceLabel: string;
  rating: number;
  summary: string;
}

export interface CompanyPayload {
  profile: CompanyProfile | null;
  services: AdvisoryService[];
  offers: ClientOffer[];
  awards: RecognitionAward[];
  videos: VideoResource[];
  reviews: ClientReview[];
}

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  MUTUAL_FUND: 'Mutual Funds',
  INSURANCE: 'Insurance',
  TAX_SAVING: 'Tax Saving',
  GUARANTEED_PLAN: 'Guaranteed',
};

export const WHATSAPP_DEFAULT_NUMBER = '919619066722';

export function buildWhatsappUrl(message: string, phone = WHATSAPP_DEFAULT_NUMBER): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
