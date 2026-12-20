import { Prisma } from '@prisma/client';

import { getPrisma } from '@/lib/prisma';
import {
  fullKycSubmissionSchema,
  maskAccountNumber,
  maskPan,
  PAN_REGEX,
} from '@/lib/validation';

function sanitizeInvestor(investor: {
  id: string;
  panNumber: string;
  fullName: string;
  dateOfBirth: Date;
  gender: string;
  maritalStatus: string;
  fatherOrSpouseName: string;
  aadhaarLast4: string;
  mobile: string;
  email: string;
  addressLine1: string;
  addressLine2: string | null;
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
  kycStatus: string;
  kycSubmittedAt: Date;
  bankAccounts: {
    id: string;
    accountHolder: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string | null;
    accountType: string;
    isPrimary: boolean;
    isVerified: boolean;
  }[];
  nominees: {
    id: string;
    optedOut: boolean;
    fullName: string | null;
    relation: string | null;
    dateOfBirth: Date | null;
    sharePercent: number;
  }[];
}) {
  return {
    id: investor.id,
    maskedPan: maskPan(investor.panNumber),
    fullName: investor.fullName,
    dateOfBirth: investor.dateOfBirth.toISOString().slice(0, 10),
    gender: investor.gender,
    maritalStatus: investor.maritalStatus,
    fatherOrSpouseName: investor.fatherOrSpouseName,
    aadhaarLast4: investor.aadhaarLast4,
    mobile: investor.mobile,
    email: investor.email,
    addressLine1: investor.addressLine1,
    addressLine2: investor.addressLine2 ?? '',
    city: investor.city,
    state: investor.state,
    pincode: investor.pincode,
    occupation: investor.occupation,
    annualIncome: investor.annualIncome,
    sourceOfWealth: investor.sourceOfWealth,
    taxResidency: investor.taxResidency,
    isPoliticallyExposed: investor.isPoliticallyExposed,
    riskProfile: investor.riskProfile,
    investmentExperience: investor.investmentExperience,
    fatcaDeclared: investor.fatcaDeclared,
    termsAccepted: investor.termsAccepted,
    kycStatus: investor.kycStatus,
    kycSubmittedAt: investor.kycSubmittedAt.toISOString(),
    bankAccount: investor.bankAccounts[0]
      ? {
          id: investor.bankAccounts[0].id,
          accountHolder: investor.bankAccounts[0].accountHolder,
          maskedAccountNumber: maskAccountNumber(investor.bankAccounts[0].accountNumber),
          accountLast4: investor.bankAccounts[0].accountNumber.slice(-4),
          ifscCode: investor.bankAccounts[0].ifscCode,
          bankName: investor.bankAccounts[0].bankName ?? '',
          accountType: investor.bankAccounts[0].accountType,
          isVerified: investor.bankAccounts[0].isVerified,
        }
      : null,
    nominee: investor.nominees[0]
      ? {
          id: investor.nominees[0].id,
          optedOut: investor.nominees[0].optedOut,
          fullName: investor.nominees[0].fullName ?? '',
          relation: investor.nominees[0].relation,
          dateOfBirth: investor.nominees[0].dateOfBirth
            ? investor.nominees[0].dateOfBirth.toISOString().slice(0, 10)
            : '',
          sharePercent: investor.nominees[0].sharePercent,
        }
      : null,
  };
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const id = url.searchParams.get('id')?.trim();
    const pan = url.searchParams.get('pan')?.trim().toUpperCase();

    if (!id && !pan) {
      return Response.json(
        { error: 'Provide either id or pan to look up an investor profile.' },
        { status: 400 }
      );
    }

    if (pan && !PAN_REGEX.test(pan)) {
      return Response.json(
        { error: 'Enter a valid 10-character PAN (e.g. ABCDE1234F).' },
        { status: 400 }
      );
    }

    const prisma = getPrisma();
    const investor = await prisma.investor.findUnique({
      where: id ? { id } : { panNumber: pan! },
      include: {
        bankAccounts: {
          orderBy: [{ isPrimary: 'desc' }, { createdAt: 'desc' }],
          take: 1,
        },
        nominees: { take: 1 },
      },
    });

    if (!investor) {
      return Response.json(
        { error: 'No investor profile found for the provided details.' },
        { status: 404 }
      );
    }

    return Response.json({ investor: sanitizeInvestor(investor) });
  } catch (error) {
    console.error('[GET /api/kyc]', error);
    return Response.json(
      { error: 'Unable to fetch investor profile right now.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const parsed = fullKycSubmissionSchema.safeParse(rawBody);

    if (!parsed.success) {
      return Response.json(
        {
          error: 'Please check the highlighted KYC fields.',
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const prisma = getPrisma();
    const dobDate = new Date(`${data.dateOfBirth}T00:00:00.000Z`);
    const nomineeDobDate =
      !data.nomineeOptOut && data.nomineeDob
        ? new Date(`${data.nomineeDob}T00:00:00.000Z`)
        : null;

    const existingByPan = await prisma.investor.findUnique({
      where: { panNumber: data.panNumber },
      select: { id: true },
    });

    const saved = await prisma.$transaction(async (tx) => {
      const investor = await tx.investor.upsert({
        where: { panNumber: data.panNumber },
        create: {
          panNumber: data.panNumber,
          fullName: data.fullName,
          dateOfBirth: dobDate,
          gender: data.gender,
          maritalStatus: data.maritalStatus,
          fatherOrSpouseName: data.fatherOrSpouseName,
          aadhaarLast4: data.aadhaarLast4,
          mobile: data.mobile,
          email: data.email,
          addressLine1: data.addressLine1,
          addressLine2: data.addressLine2 || null,
          city: data.city,
          state: data.state,
          pincode: data.pincode,
          occupation: data.occupation,
          annualIncome: data.annualIncome,
          sourceOfWealth: data.sourceOfWealth,
          taxResidency: data.taxResidency,
          isPoliticallyExposed: data.isPoliticallyExposed,
          riskProfile: data.riskProfile,
          investmentExperience: data.investmentExperience,
          fatcaDeclared: data.fatcaDeclared,
          termsAccepted: data.termsAccepted,
          kycStatus: 'SUBMITTED',
          kycSubmittedAt: new Date(),
        },
        update: {
          fullName: data.fullName,
          dateOfBirth: dobDate,
          gender: data.gender,
          maritalStatus: data.maritalStatus,
          fatherOrSpouseName: data.fatherOrSpouseName,
          aadhaarLast4: data.aadhaarLast4,
          mobile: data.mobile,
          email: data.email,
          addressLine1: data.addressLine1,
          addressLine2: data.addressLine2 || null,
          city: data.city,
          state: data.state,
          pincode: data.pincode,
          occupation: data.occupation,
          annualIncome: data.annualIncome,
          sourceOfWealth: data.sourceOfWealth,
          taxResidency: data.taxResidency,
          isPoliticallyExposed: data.isPoliticallyExposed,
          riskProfile: data.riskProfile,
          investmentExperience: data.investmentExperience,
          fatcaDeclared: data.fatcaDeclared,
          termsAccepted: data.termsAccepted,
          kycSubmittedAt: new Date(),
        },
      });

      await tx.bankAccount.updateMany({
        where: { investorId: investor.id },
        data: { isPrimary: false },
      });

      await tx.bankAccount.upsert({
        where: {
          investorId_accountNumber: {
            investorId: investor.id,
            accountNumber: data.bankAccountNumber,
          },
        },
        create: {
          investorId: investor.id,
          accountHolder: data.bankAccountHolder,
          accountNumber: data.bankAccountNumber,
          ifscCode: data.ifscCode,
          bankName: data.bankName || null,
          accountType: data.bankAccountType,
          isPrimary: true,
        },
        update: {
          accountHolder: data.bankAccountHolder,
          ifscCode: data.ifscCode,
          bankName: data.bankName || null,
          accountType: data.bankAccountType,
          isPrimary: true,
        },
      });

      await tx.nominee.upsert({
        where: { investorId: investor.id },
        create: {
          investorId: investor.id,
          optedOut: data.nomineeOptOut,
          fullName: data.nomineeOptOut ? null : data.nomineeName || null,
          relation: data.nomineeOptOut ? null : data.nomineeRelation ?? null,
          dateOfBirth: nomineeDobDate,
          sharePercent: data.nomineeOptOut ? 0 : 100,
        },
        update: {
          optedOut: data.nomineeOptOut,
          fullName: data.nomineeOptOut ? null : data.nomineeName || null,
          relation: data.nomineeOptOut ? null : data.nomineeRelation ?? null,
          dateOfBirth: nomineeDobDate,
          sharePercent: data.nomineeOptOut ? 0 : 100,
        },
      });

      return tx.investor.findUniqueOrThrow({
        where: { id: investor.id },
        include: {
          bankAccounts: {
            orderBy: [{ isPrimary: 'desc' }, { createdAt: 'desc' }],
            take: 1,
          },
          nominees: { take: 1 },
        },
      });
    });

    return Response.json(
      { investor: sanitizeInvestor(saved) },
      { status: existingByPan ? 200 : 201 }
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return Response.json(
        { error: 'This email address is already registered with another PAN.' },
        { status: 409 }
      );
    }
    console.error('[POST /api/kyc]', error);
    return Response.json(
      { error: 'Could not save KYC details. Please try again.' },
      { status: 500 }
    );
  }
}
