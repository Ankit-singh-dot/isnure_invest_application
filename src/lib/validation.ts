import { z } from 'zod';

export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
export const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const INDIAN_MOBILE_REGEX = /^[6-9][0-9]{9}$/;
export const PINCODE_REGEX = /^[1-9][0-9]{5}$/;
export const DOB_REGEX = /^\d{4}-\d{2}-\d{2}$/;
export const AADHAAR_LAST4_REGEX = /^[0-9]{4}$/;

export const GENDERS = ['MALE', 'FEMALE', 'OTHER'] as const;
export const MARITAL_STATUSES = ['SINGLE', 'MARRIED', 'OTHER'] as const;
export const TAX_RESIDENCY_STATUSES = ['RESIDENT_INDIAN', 'NRI', 'OCI'] as const;

export const OCCUPATIONS = [
  'SALARIED',
  'SELF_EMPLOYED',
  'BUSINESS',
  'PROFESSIONAL',
  'STUDENT',
  'RETIRED',
  'HOMEMAKER',
] as const;

export const INCOME_SLABS = [
  'BELOW_5L',
  'FROM_5L_TO_10L',
  'FROM_10L_TO_25L',
  'FROM_25L_TO_1CR',
  'ABOVE_1CR',
] as const;

export const RISK_PROFILES = ['CONSERVATIVE', 'MODERATE', 'GROWTH', 'AGGRESSIVE'] as const;
export const INVESTMENT_EXPERIENCE = ['BEGINNER', 'INTERMEDIATE', 'EXPERIENCED'] as const;
export const ACCOUNT_TYPES = ['SAVINGS', 'CURRENT', 'NRE', 'NRO'] as const;
export const NOMINEE_RELATIONS = [
  'SPOUSE',
  'FATHER',
  'MOTHER',
  'SON',
  'DAUGHTER',
  'BROTHER',
  'SISTER',
  'OTHER',
] as const;

export const ENUM_LABELS: Record<string, string> = {
  MALE: 'Male',
  FEMALE: 'Female',
  OTHER: 'Other',
  SINGLE: 'Single',
  MARRIED: 'Married',
  RESIDENT_INDIAN: 'Resident Indian',
  NRI: 'NRI',
  OCI: 'OCI',
  SALARIED: 'Salaried',
  SELF_EMPLOYED: 'Self-employed',
  BUSINESS: 'Business',
  PROFESSIONAL: 'Professional',
  STUDENT: 'Student',
  RETIRED: 'Retired',
  HOMEMAKER: 'Homemaker',
  BELOW_5L: 'Below ₹5L',
  FROM_5L_TO_10L: '₹5L – ₹10L',
  FROM_10L_TO_25L: '₹10L – ₹25L',
  FROM_25L_TO_1CR: '₹25L – ₹1 Cr',
  ABOVE_1CR: 'Above ₹1 Cr',
  CONSERVATIVE: 'Conservative',
  MODERATE: 'Moderate',
  GROWTH: 'Growth',
  AGGRESSIVE: 'Aggressive',
  BEGINNER: 'New investor',
  INTERMEDIATE: '1–3 years',
  EXPERIENCED: '3+ years',
  SAVINGS: 'Savings',
  CURRENT: 'Current',
  NRE: 'NRE',
  NRO: 'NRO',
  SPOUSE: 'Spouse',
  FATHER: 'Father',
  MOTHER: 'Mother',
  SON: 'Son',
  DAUGHTER: 'Daughter',
  BROTHER: 'Brother',
  SISTER: 'Sister',
};

function isValidAdultDob(value: string): boolean {
  if (!DOB_REGEX.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  const [y, m, d] = value.split('-').map(Number);
  if (
    parsed.getUTCFullYear() !== y ||
    parsed.getUTCMonth() + 1 !== m ||
    parsed.getUTCDate() !== d
  ) {
    return false;
  }
  const now = new Date();
  const age =
    now.getUTCFullYear() -
    y -
    (now.getUTCMonth() + 1 < m || (now.getUTCMonth() + 1 === m && now.getUTCDate() < d) ? 1 : 0);
  return age >= 18 && age <= 105;
}

export const kycStep1IdentitySchema = z.object({
  panNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(PAN_REGEX, 'Enter a valid 10-character PAN (e.g. ABCDE1234F)'),
  fullName: z
    .string()
    .trim()
    .min(3, 'Enter your full name exactly as on PAN')
    .max(100, 'Name must be under 100 characters'),
  dateOfBirth: z
    .string()
    .trim()
    .refine(isValidAdultDob, 'Use YYYY-MM-DD format (applicant must be 18+)'),
  gender: z.enum(GENDERS),
  maritalStatus: z.enum(MARITAL_STATUSES),
  fatherOrSpouseName: z.string().trim().min(2, 'Required as per CKYC norms').max(100),
  aadhaarLast4: z
    .string()
    .trim()
    .regex(AADHAAR_LAST4_REGEX, 'Enter the last 4 digits of Aadhaar'),
});

export const kycStep2ContactSchema = z.object({
  mobile: z
    .string()
    .trim()
    .regex(INDIAN_MOBILE_REGEX, 'Enter a valid 10-digit Indian mobile number'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  addressLine1: z.string().trim().min(5, 'Enter house/flat, building, or street').max(150),
  addressLine2: z.string().trim().max(150).optional().default(''),
  city: z.string().trim().min(2, 'Enter city').max(60),
  state: z.string().trim().min(2, 'Enter state').max(60),
  pincode: z.string().trim().regex(PINCODE_REGEX, 'Enter a valid 6-digit PIN code'),
});

export const kycStep3FinancialSchema = z.object({
  occupation: z.enum(OCCUPATIONS),
  annualIncome: z.enum(INCOME_SLABS),
  sourceOfWealth: z.string().trim().min(2, 'Enter source of wealth').max(80),
  taxResidency: z.enum(TAX_RESIDENCY_STATUSES),
  isPoliticallyExposed: z.boolean(),
  riskProfile: z.enum(RISK_PROFILES),
  investmentExperience: z.enum(INVESTMENT_EXPERIENCE),
  bankAccountHolder: z.string().trim().min(3, 'Enter account holder name').max(100),
  bankAccountNumber: z
    .string()
    .trim()
    .regex(/^[0-9]{9,18}$/, 'Enter a valid 9–18 digit bank account number'),
  ifscCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(IFSC_REGEX, 'Enter a valid 11-character IFSC (e.g. HDFC0001234)'),
  bankAccountType: z.enum(ACCOUNT_TYPES),
  bankName: z.string().trim().min(2, 'Enter bank name').max(80).optional().default(''),
});

export const kycStep4NomineeSchema = z.object({
  nomineeOptOut: z.boolean(),
  nomineeName: z.string().trim().max(100).optional().default(''),
  nomineeRelation: z.enum(NOMINEE_RELATIONS).optional(),
  nomineeDob: z.string().trim().optional().default(''),
  fatcaDeclared: z.literal(true, {
    message: 'Confirm FATCA / CRS declaration to proceed',
  }),
  termsAccepted: z.literal(true, {
    message: 'Accept investor KYC terms to complete onboarding',
  }),
});

export const fullKycSubmissionSchema = kycStep1IdentitySchema
  .extend(kycStep2ContactSchema.shape)
  .extend(kycStep3FinancialSchema.shape)
  .extend(kycStep4NomineeSchema.shape)
  .superRefine((data, ctx) => {
    if (!data.nomineeOptOut) {
      if (!data.nomineeName || data.nomineeName.trim().length < 2) {
        ctx.addIssue({
          code: 'custom',
          path: ['nomineeName'],
          message: 'Enter nominee full name or choose opt out',
        });
      }
      if (!data.nomineeRelation) {
        ctx.addIssue({
          code: 'custom',
          path: ['nomineeRelation'],
          message: 'Select relationship with nominee',
        });
      }
      if (data.nomineeDob && !DOB_REGEX.test(data.nomineeDob)) {
        ctx.addIssue({
          code: 'custom',
          path: ['nomineeDob'],
          message: 'Use YYYY-MM-DD format for nominee DOB',
        });
      }
    }
  });

export type FullKycSubmission = z.infer<typeof fullKycSubmissionSchema>;

export function maskPan(pan: string): string {
  const clean = pan.trim().toUpperCase();
  if (clean.length !== 10) return clean;
  return `${clean.slice(0, 2)}XXXXX${clean.slice(7)}`;
}

export function maskAccountNumber(accountNumber: string): string {
  const clean = accountNumber.trim();
  if (clean.length <= 4) return clean;
  return `${'•'.repeat(Math.max(4, clean.length - 4))}${clean.slice(-4)}`;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}
