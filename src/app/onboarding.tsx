import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  FieldInput,
  KeyValueRow,
  OptionChips,
  PrimaryButton,
  ScreenHeader,
  SecondaryButton,
} from '@/components/ui/primitives';
import { Brand, Colors, MaxContentWidth, Radius } from '@/constants/theme';
import { useInvestor } from '@/contexts/investor-context';
import { apiRequest } from '@/lib/api';
import type { InvestorProfile } from '@/lib/types';
import {
  ACCOUNT_TYPES,
  ENUM_LABELS,
  fullKycSubmissionSchema,
  GENDERS,
  INCOME_SLABS,
  INVESTMENT_EXPERIENCE,
  kycStep1IdentitySchema,
  kycStep2ContactSchema,
  kycStep3FinancialSchema,
  kycStep4NomineeSchema,
  MARITAL_STATUSES,
  maskAccountNumber,
  maskPan,
  NOMINEE_RELATIONS,
  OCCUPATIONS,
  PAN_REGEX,
  RISK_PROFILES,
  TAX_RESIDENCY_STATUSES,
} from '@/lib/validation';

const theme = Colors.light;

type WizardStep = 0 | 1 | 2 | 3 | 4;

interface FormState {
  panNumber: string;
  fullName: string;
  dateOfBirth: string;
  gender: (typeof GENDERS)[number];
  maritalStatus: (typeof MARITAL_STATUSES)[number];
  fatherOrSpouseName: string;
  aadhaarLast4: string;
  mobile: string;
  email: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  occupation: (typeof OCCUPATIONS)[number];
  annualIncome: (typeof INCOME_SLABS)[number];
  sourceOfWealth: string;
  taxResidency: (typeof TAX_RESIDENCY_STATUSES)[number];
  isPoliticallyExposed: boolean;
  riskProfile: (typeof RISK_PROFILES)[number];
  investmentExperience: (typeof INVESTMENT_EXPERIENCE)[number];
  bankAccountHolder: string;
  bankAccountNumber: string;
  confirmAccountNumber: string;
  ifscCode: string;
  bankAccountType: (typeof ACCOUNT_TYPES)[number];
  bankName: string;
  nomineeOptOut: boolean;
  nomineeName: string;
  nomineeRelation: (typeof NOMINEE_RELATIONS)[number] | undefined;
  nomineeDob: string;
  fatcaDeclared: boolean;
  termsAccepted: boolean;
}

const INITIAL_FORM: FormState = {
  panNumber: '',
  fullName: '',
  dateOfBirth: '',
  gender: 'MALE',
  maritalStatus: 'SINGLE',
  fatherOrSpouseName: '',
  aadhaarLast4: '',
  mobile: '',
  email: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  pincode: '',
  occupation: 'SALARIED',
  annualIncome: 'FROM_5L_TO_10L',
  sourceOfWealth: 'Salary / Savings',
  taxResidency: 'RESIDENT_INDIAN',
  isPoliticallyExposed: false,
  riskProfile: 'MODERATE',
  investmentExperience: 'BEGINNER',
  bankAccountHolder: '',
  bankAccountNumber: '',
  confirmAccountNumber: '',
  ifscCode: '',
  bankAccountType: 'SAVINGS',
  bankName: '',
  nomineeOptOut: false,
  nomineeName: '',
  nomineeRelation: 'SPOUSE',
  nomineeDob: '',
  fatcaDeclared: false,
  termsAccepted: false,
};

const STEP_META: Record<1 | 2 | 3 | 4, { title: string; subtitle: string }> = {
  1: {
    title: 'PAN & identity details',
    subtitle: 'Enter details exactly as printed on your PAN card for CKYC verification.',
  },
  2: {
    title: 'Contact & address',
    subtitle: 'Where we send folios, policy documents, and portfolio updates.',
  },
  3: {
    title: 'Financial profile & bank',
    subtitle: 'Helps match mutual fund categories and link payouts to your bank account.',
  },
  4: {
    title: 'Nominee & declarations',
    subtitle: 'Add a beneficiary for your investments and confirm regulatory disclosures.',
  },
};

function CheckboxRow({
  checked,
  onToggle,
  label,
  error,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
  error?: string;
}) {
  return (
    <View style={styles.checkboxBlock}>
      <Pressable onPress={onToggle} style={styles.checkboxRow}>
        <View style={[styles.checkboxBox, checked && styles.checkboxBoxChecked]}>
          {checked && (
            <SymbolView
              name={{ ios: 'checkmark', android: 'check', web: 'check' }}
              size={14}
              tintColor="#FFFFFF"
            />
          )}
        </View>
        <Text style={styles.checkboxLabel}>{label}</Text>
      </Pressable>
      {error ? <Text style={styles.inlineError}>{error}</Text> : null}
    </View>
  );
}

export default function OnboardingScreen() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const isEditMode = mode === 'edit';
  const { investor, setInvestorSession } = useInvestor();

  const [step, setStep] = useState<WizardStep>(isEditMode ? 1 : 0);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Returning investor lookup by PAN
  const [showPanLookup, setShowPanLookup] = useState(false);
  const [lookupPan, setLookupPan] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookingUp, setLookingUp] = useState(false);

  useEffect(() => {
    if (isEditMode && investor) {
      setForm((prev) => ({
        ...prev,
        fullName: investor.fullName,
        dateOfBirth: investor.dateOfBirth,
        gender: investor.gender as FormState['gender'],
        maritalStatus: investor.maritalStatus as FormState['maritalStatus'],
        fatherOrSpouseName: investor.fatherOrSpouseName,
        aadhaarLast4: investor.aadhaarLast4,
        mobile: investor.mobile,
        email: investor.email,
        addressLine1: investor.addressLine1,
        addressLine2: investor.addressLine2,
        city: investor.city,
        state: investor.state,
        pincode: investor.pincode,
        occupation: investor.occupation as FormState['occupation'],
        annualIncome: investor.annualIncome as FormState['annualIncome'],
        sourceOfWealth: investor.sourceOfWealth,
        taxResidency: investor.taxResidency as FormState['taxResidency'],
        isPoliticallyExposed: investor.isPoliticallyExposed,
        riskProfile: investor.riskProfile as FormState['riskProfile'],
        investmentExperience: investor.investmentExperience as FormState['investmentExperience'],
        bankAccountHolder: investor.bankAccount?.accountHolder ?? investor.fullName,
        ifscCode: investor.bankAccount?.ifscCode ?? '',
        bankName: investor.bankAccount?.bankName ?? '',
        bankAccountType: (investor.bankAccount?.accountType ?? 'SAVINGS') as FormState['bankAccountType'],
        nomineeOptOut: investor.nominee?.optedOut ?? false,
        nomineeName: investor.nominee?.fullName ?? '',
        nomineeRelation: (investor.nominee?.relation ?? 'SPOUSE') as FormState['nomineeRelation'],
        nomineeDob: investor.nominee?.dateOfBirth ?? '',
        fatcaDeclared: investor.fatcaDeclared,
        termsAccepted: investor.termsAccepted,
      }));
    }
  }, [isEditMode, investor]);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (submitError) setSubmitError(null);
  };

  const applyZodErrors = (fieldErrors: Record<string, string[] | undefined>) => {
    const mapped: Record<string, string> = {};
    for (const [k, msgs] of Object.entries(fieldErrors)) {
      if (msgs && msgs.length > 0) mapped[k] = msgs[0];
    }
    setErrors(mapped);
  };

  const handleLookupByPan = async () => {
    const clean = lookupPan.trim().toUpperCase();
    if (!PAN_REGEX.test(clean)) {
      setLookupError('Enter a valid 10-character PAN (e.g. ABCDE1234F)');
      return;
    }
    setLookingUp(true);
    setLookupError(null);
    try {
      const res = await apiRequest<{ investor: InvestorProfile }>(
        `/api/kyc?pan=${encodeURIComponent(clean)}`
      );
      await setInvestorSession(res.investor);
      router.replace('/(tabs)');
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Unable to locate PAN record.');
    } finally {
      setLookingUp(false);
    }
  };

  const handleNext = () => {
    setErrors({});
    if (step === 1) {
      const res = kycStep1IdentitySchema.safeParse({
        panNumber: form.panNumber,
        fullName: form.fullName,
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        maritalStatus: form.maritalStatus,
        fatherOrSpouseName: form.fatherOrSpouseName,
        aadhaarLast4: form.aadhaarLast4,
      });
      if (!res.success) {
        applyZodErrors(res.error.flatten().fieldErrors);
        return;
      }
      if (!form.bankAccountHolder.trim()) {
        updateField('bankAccountHolder', form.fullName.trim());
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      const res = kycStep2ContactSchema.safeParse({
        mobile: form.mobile,
        email: form.email,
        addressLine1: form.addressLine1,
        addressLine2: form.addressLine2,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
      });
      if (!res.success) {
        applyZodErrors(res.error.flatten().fieldErrors);
        return;
      }
      setStep(3);
      return;
    }

    if (step === 3) {
      const res = kycStep3FinancialSchema.safeParse({
        occupation: form.occupation,
        annualIncome: form.annualIncome,
        sourceOfWealth: form.sourceOfWealth,
        taxResidency: form.taxResidency,
        isPoliticallyExposed: form.isPoliticallyExposed,
        riskProfile: form.riskProfile,
        investmentExperience: form.investmentExperience,
        bankAccountHolder: form.bankAccountHolder,
        bankAccountNumber: form.bankAccountNumber,
        ifscCode: form.ifscCode,
        bankAccountType: form.bankAccountType,
        bankName: form.bankName,
      });
      if (!res.success) {
        applyZodErrors(res.error.flatten().fieldErrors);
        return;
      }
      if (form.bankAccountNumber.trim() !== form.confirmAccountNumber.trim()) {
        setErrors({ confirmAccountNumber: 'Account numbers do not match' });
        return;
      }
      setStep(4);
    }
  };

  const handleSubmit = async () => {
    setErrors({});
    setSubmitError(null);

    const payload = {
      panNumber: form.panNumber,
      fullName: form.fullName,
      dateOfBirth: form.dateOfBirth,
      gender: form.gender,
      maritalStatus: form.maritalStatus,
      fatherOrSpouseName: form.fatherOrSpouseName,
      aadhaarLast4: form.aadhaarLast4,
      mobile: form.mobile,
      email: form.email,
      addressLine1: form.addressLine1,
      addressLine2: form.addressLine2,
      city: form.city,
      state: form.state,
      pincode: form.pincode,
      occupation: form.occupation,
      annualIncome: form.annualIncome,
      sourceOfWealth: form.sourceOfWealth,
      taxResidency: form.taxResidency,
      isPoliticallyExposed: form.isPoliticallyExposed,
      riskProfile: form.riskProfile,
      investmentExperience: form.investmentExperience,
      bankAccountHolder: form.bankAccountHolder,
      bankAccountNumber: form.bankAccountNumber,
      ifscCode: form.ifscCode,
      bankAccountType: form.bankAccountType,
      bankName: form.bankName,
      nomineeOptOut: form.nomineeOptOut,
      nomineeName: form.nomineeName,
      nomineeRelation: form.nomineeOptOut ? undefined : form.nomineeRelation,
      nomineeDob: form.nomineeDob,
      fatcaDeclared: form.fatcaDeclared,
      termsAccepted: form.termsAccepted,
    };

    const step4Check = kycStep4NomineeSchema.safeParse({
      nomineeOptOut: payload.nomineeOptOut,
      nomineeName: payload.nomineeName,
      nomineeRelation: payload.nomineeRelation,
      nomineeDob: payload.nomineeDob,
      fatcaDeclared: payload.fatcaDeclared,
      termsAccepted: payload.termsAccepted,
    });
    if (!step4Check.success) {
      applyZodErrors(step4Check.error.flatten().fieldErrors);
      return;
    }

    const fullCheck = fullKycSubmissionSchema.safeParse(payload);
    if (!fullCheck.success) {
      applyZodErrors(fullCheck.error.flatten().fieldErrors);
      setSubmitError('Please review all required KYC fields before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ investor: InvestorProfile }>('/api/kyc', {
        method: 'POST',
        body: JSON.stringify(fullCheck.data),
      });
      await setInvestorSession(res.investor);
      router.replace('/(tabs)');
    } catch (err) {
      const typed = err as Error & { fieldErrors?: Record<string, string[]> };
      if (typed.fieldErrors) applyZodErrors(typed.fieldErrors);
      setSubmitError(typed.message || 'Unable to save KYC details. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            contentContainerStyle={styles.welcomeScroll}
            keyboardShouldPersistTaps="handled">
            <View style={styles.welcomeInner}>
              <Image
                source={require('@/assets/images/brand-logo-transparent.png')}
                style={styles.welcomeLogo}
                contentFit="contain"
              />

              <Text style={styles.welcomeTitle}>Simple investing and family protection.</Text>
              <Text style={styles.welcomeBody}>
                Complete your investor KYC with PAN, bank, and nominee details to explore mutual
                funds, insurance plans, and SIP calculators.
              </Text>

              <View style={styles.trustGrid}>
                <View style={styles.trustItem}>
                  <Text style={styles.trustValue}>1999</Text>
                  <Text style={styles.trustLabel}>Established</Text>
                </View>
                <View style={styles.trustDivider} />
                <View style={styles.trustItem}>
                  <Text style={styles.trustValue}>₹30 Cr+</Text>
                  <Text style={styles.trustLabel}>AUM managed</Text>
                </View>
                <View style={styles.trustDivider} />
                <View style={styles.trustItem}>
                  <Text style={styles.trustValue}>350+</Text>
                  <Text style={styles.trustLabel}>Families</Text>
                </View>
              </View>

              <View style={styles.welcomeActions}>
                <PrimaryButton title="Start KYC onboarding" onPress={() => setStep(1)} />

                {!showPanLookup ? (
                  <Pressable
                    onPress={() => setShowPanLookup(true)}
                    style={styles.lookupToggle}>
                    <Text style={styles.lookupToggleText}>
                      Already completed KYC? Retrieve with PAN
                    </Text>
                  </Pressable>
                ) : (
                  <View style={styles.lookupCard}>
                    <FieldInput
                      label="Retrieve existing KYC profile"
                      placeholder="ABCDE1234F"
                      value={lookupPan}
                      onChangeText={(t) => {
                        setLookupPan(t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10));
                        setLookupError(null);
                      }}
                      autoCapitalize="characters"
                      autoCorrect={false}
                      monospace
                      maxLength={10}
                      error={lookupError ?? undefined}
                    />
                    <View style={styles.lookupButtons}>
                      <View style={styles.flex}>
                        <SecondaryButton
                          title="Cancel"
                          onPress={() => {
                            setShowPanLookup(false);
                            setLookupError(null);
                          }}
                        />
                      </View>
                      <View style={styles.flex}>
                        <PrimaryButton
                          title="Continue"
                          onPress={handleLookupByPan}
                          loading={lookingUp}
                        />
                      </View>
                    </View>
                  </View>
                )}
              </View>

              <Text style={styles.welcomeFootnote}>
                Insurance is the subject matter of solicitation. Mutual fund investments are subject
                to market risks.
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  const meta = STEP_META[step];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title={isEditMode ? 'Update KYC Details' : 'Investor KYC'}
        subtitle={`Step ${step} of 4`}
        showBack={false}
        right={
          <Pressable
            onPress={() => {
              if (step > 1) setStep((step - 1) as WizardStep);
              else if (isEditMode) router.back();
              else setStep(0);
            }}
            hitSlop={10}>
            <Text style={styles.headerActionText}>Back</Text>
          </Pressable>
        }
      />

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${(step / 4) * 100}%` }]} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.formScroll}
          keyboardShouldPersistTaps="handled">
          <View style={styles.formInner}>
            <Text style={styles.stepTitle}>{meta.title}</Text>
            <Text style={styles.stepSubtitle}>{meta.subtitle}</Text>

            {step === 1 && (
              <View style={styles.fieldsStack}>
                <FieldInput
                  label="PAN Number"
                  placeholder="ABCDE1234F"
                  value={form.panNumber}
                  onChangeText={(t) =>
                    updateField('panNumber', t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10))
                  }
                  autoCapitalize="characters"
                  autoCorrect={false}
                  monospace
                  maxLength={10}
                  hint={
                    isEditMode
                      ? 'Re-enter your 10-character PAN to confirm changes.'
                      : '5 letters, 4 digits, 1 letter (verified as per IT norms).'
                  }
                  error={errors.panNumber}
                />

                <FieldInput
                  label="Full Name (as on PAN)"
                  placeholder="e.g. Rajesh Ramesh Mehta"
                  value={form.fullName}
                  onChangeText={(t) => updateField('fullName', t)}
                  autoCapitalize="words"
                  error={errors.fullName}
                />

                <FieldInput
                  label="Date of Birth"
                  placeholder="YYYY-MM-DD"
                  value={form.dateOfBirth}
                  onChangeText={(t) =>
                    updateField('dateOfBirth', t.replace(/[^0-9-]/g, '').slice(0, 10))
                  }
                  keyboardType="numbers-and-punctuation"
                  hint="Format: YYYY-MM-DD (must be 18 years or older)"
                  error={errors.dateOfBirth}
                />

                <OptionChips
                  label="Gender"
                  options={GENDERS}
                  value={form.gender}
                  onChange={(v) => updateField('gender', v)}
                  labels={ENUM_LABELS}
                />

                <OptionChips
                  label="Marital Status"
                  options={MARITAL_STATUSES}
                  value={form.maritalStatus}
                  onChange={(v) => updateField('maritalStatus', v)}
                  labels={ENUM_LABELS}
                />

                <FieldInput
                  label="Father's / Spouse's Full Name"
                  placeholder="Required for CKYC registry"
                  value={form.fatherOrSpouseName}
                  onChangeText={(t) => updateField('fatherOrSpouseName', t)}
                  autoCapitalize="words"
                  error={errors.fatherOrSpouseName}
                />

                <FieldInput
                  label="Aadhaar Last 4 Digits"
                  placeholder="e.g. 4821"
                  value={form.aadhaarLast4}
                  onChangeText={(t) =>
                    updateField('aadhaarLast4', t.replace(/[^0-9]/g, '').slice(0, 4))
                  }
                  keyboardType="number-pad"
                  maxLength={4}
                  monospace
                  hint="We only store the last 4 digits — never your full Aadhaar number."
                  error={errors.aadhaarLast4}
                />
              </View>
            )}

            {step === 2 && (
              <View style={styles.fieldsStack}>
                <FieldInput
                  label="Mobile Number"
                  placeholder="98XXXXXXXX"
                  prefix="+91"
                  value={form.mobile}
                  onChangeText={(t) =>
                    updateField('mobile', t.replace(/[^0-9]/g, '').slice(0, 10))
                  }
                  keyboardType="phone-pad"
                  maxLength={10}
                  error={errors.mobile}
                />

                <FieldInput
                  label="Email Address"
                  placeholder="name@example.com"
                  value={form.email}
                  onChangeText={(t) => updateField('email', t.trim().toLowerCase())}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  error={errors.email}
                />

                <FieldInput
                  label="Address Line 1"
                  placeholder="Flat / House No., Building, Street"
                  value={form.addressLine1}
                  onChangeText={(t) => updateField('addressLine1', t)}
                  error={errors.addressLine1}
                />

                <FieldInput
                  label="Address Line 2 (Optional)"
                  placeholder="Area, Landmark"
                  value={form.addressLine2}
                  onChangeText={(t) => updateField('addressLine2', t)}
                />

                <View style={styles.rowTwo}>
                  <View style={styles.flex}>
                    <FieldInput
                      label="City"
                      placeholder="Mumbai"
                      value={form.city}
                      onChangeText={(t) => updateField('city', t)}
                      error={errors.city}
                    />
                  </View>
                  <View style={styles.flex}>
                    <FieldInput
                      label="PIN Code"
                      placeholder="400057"
                      value={form.pincode}
                      onChangeText={(t) =>
                        updateField('pincode', t.replace(/[^0-9]/g, '').slice(0, 6))
                      }
                      keyboardType="number-pad"
                      maxLength={6}
                      monospace
                      error={errors.pincode}
                    />
                  </View>
                </View>

                <FieldInput
                  label="State"
                  placeholder="Maharashtra"
                  value={form.state}
                  onChangeText={(t) => updateField('state', t)}
                  error={errors.state}
                />
              </View>
            )}

            {step === 3 && (
              <View style={styles.fieldsStack}>
                <OptionChips
                  label="Occupation"
                  options={OCCUPATIONS}
                  value={form.occupation}
                  onChange={(v) => updateField('occupation', v)}
                  labels={ENUM_LABELS}
                />

                <OptionChips
                  label="Annual Income"
                  options={INCOME_SLABS}
                  value={form.annualIncome}
                  onChange={(v) => updateField('annualIncome', v)}
                  labels={ENUM_LABELS}
                />

                <FieldInput
                  label="Source of Wealth"
                  placeholder="e.g. Salary, Business, Inheritance"
                  value={form.sourceOfWealth}
                  onChangeText={(t) => updateField('sourceOfWealth', t)}
                  error={errors.sourceOfWealth}
                />

                <OptionChips
                  label="Tax Residency"
                  options={TAX_RESIDENCY_STATUSES}
                  value={form.taxResidency}
                  onChange={(v) => updateField('taxResidency', v)}
                  labels={ENUM_LABELS}
                />

                <View style={styles.switchCard}>
                  <View style={styles.switchTextWrap}>
                    <Text style={styles.switchTitle}>Politically Exposed Person (PEP)</Text>
                    <Text style={styles.switchSubtitle}>
                      Are you or a close relative entrusted with prominent public office?
                    </Text>
                  </View>
                  <Switch
                    value={form.isPoliticallyExposed}
                    onValueChange={(v) => updateField('isPoliticallyExposed', v)}
                    trackColor={{ false: '#CBD5E1', true: Brand.blue }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                <OptionChips
                  label="Investment Risk Profile"
                  options={RISK_PROFILES}
                  value={form.riskProfile}
                  onChange={(v) => updateField('riskProfile', v)}
                  labels={ENUM_LABELS}
                />

                <OptionChips
                  label="Investing Experience"
                  options={INVESTMENT_EXPERIENCE}
                  value={form.investmentExperience}
                  onChange={(v) => updateField('investmentExperience', v)}
                  labels={ENUM_LABELS}
                />

                <View style={styles.divider} />
                <Text style={styles.subsectionTitle}>Bank account for mandates & payouts</Text>

                <FieldInput
                  label="Account Holder Name"
                  placeholder="Same as on bank passbook"
                  value={form.bankAccountHolder}
                  onChangeText={(t) => updateField('bankAccountHolder', t)}
                  autoCapitalize="words"
                  error={errors.bankAccountHolder}
                />

                <FieldInput
                  label="Account Number"
                  placeholder="9–18 digit bank account number"
                  value={form.bankAccountNumber}
                  onChangeText={(t) =>
                    updateField('bankAccountNumber', t.replace(/[^0-9]/g, '').slice(0, 18))
                  }
                  keyboardType="number-pad"
                  monospace
                  error={errors.bankAccountNumber}
                />

                <FieldInput
                  label="Re-enter Account Number"
                  placeholder="Confirm account number"
                  value={form.confirmAccountNumber}
                  onChangeText={(t) =>
                    updateField('confirmAccountNumber', t.replace(/[^0-9]/g, '').slice(0, 18))
                  }
                  keyboardType="number-pad"
                  monospace
                  error={errors.confirmAccountNumber}
                />

                <View style={styles.rowTwo}>
                  <View style={styles.flex}>
                    <FieldInput
                      label="IFSC Code"
                      placeholder="HDFC0001234"
                      value={form.ifscCode}
                      onChangeText={(t) =>
                        updateField(
                          'ifscCode',
                          t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11)
                        )
                      }
                      autoCapitalize="characters"
                      autoCorrect={false}
                      monospace
                      maxLength={11}
                      error={errors.ifscCode}
                    />
                  </View>
                  <View style={styles.flex}>
                    <FieldInput
                      label="Bank Name"
                      placeholder="e.g. HDFC Bank"
                      value={form.bankName}
                      onChangeText={(t) => updateField('bankName', t)}
                      error={errors.bankName}
                    />
                  </View>
                </View>

                <OptionChips
                  label="Account Type"
                  options={ACCOUNT_TYPES}
                  value={form.bankAccountType}
                  onChange={(v) => updateField('bankAccountType', v)}
                  labels={ENUM_LABELS}
                />
              </View>
            )}

            {step === 4 && (
              <View style={styles.fieldsStack}>
                <View style={styles.switchCard}>
                  <View style={styles.switchTextWrap}>
                    <Text style={styles.switchTitle}>Opt out of nomination for now</Text>
                    <Text style={styles.switchSubtitle}>
                      You can add or change your nominee anytime later.
                    </Text>
                  </View>
                  <Switch
                    value={form.nomineeOptOut}
                    onValueChange={(v) => updateField('nomineeOptOut', v)}
                    trackColor={{ false: '#CBD5E1', true: Brand.blue }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                {!form.nomineeOptOut && (
                  <>
                    <FieldInput
                      label="Nominee Full Name"
                      placeholder="Full legal name"
                      value={form.nomineeName}
                      onChangeText={(t) => updateField('nomineeName', t)}
                      autoCapitalize="words"
                      error={errors.nomineeName}
                    />
                    <OptionChips
                      label="Relationship"
                      options={NOMINEE_RELATIONS}
                      value={form.nomineeRelation}
                      onChange={(v) => updateField('nomineeRelation', v)}
                      labels={ENUM_LABELS}
                      error={errors.nomineeRelation}
                    />
                    <FieldInput
                      label="Nominee Date of Birth (Optional)"
                      placeholder="YYYY-MM-DD"
                      value={form.nomineeDob}
                      onChangeText={(t) =>
                        updateField('nomineeDob', t.replace(/[^0-9-]/g, '').slice(0, 10))
                      }
                      keyboardType="numbers-and-punctuation"
                      error={errors.nomineeDob}
                    />
                  </>
                )}

                <View style={styles.summaryCard}>
                  <Text style={styles.summaryHeading}>Review summary</Text>
                  <KeyValueRow label="Investor" value={form.fullName || '—'} />
                  <KeyValueRow label="PAN" value={form.panNumber ? maskPan(form.panNumber) : '—'} mono />
                  <KeyValueRow
                    label="Aadhaar"
                    value={form.aadhaarLast4 ? `XXXX XXXX ${form.aadhaarLast4}` : '—'}
                    mono
                  />
                  <KeyValueRow label="Mobile" value={form.mobile ? `+91 ${form.mobile}` : '—'} />
                  <KeyValueRow
                    label="Bank account"
                    value={
                      form.bankAccountNumber
                        ? `${maskAccountNumber(form.bankAccountNumber)} · ${form.ifscCode}`
                        : '—'
                    }
                    mono
                  />
                  <KeyValueRow
                    label="Risk profile"
                    value={ENUM_LABELS[form.riskProfile] ?? form.riskProfile}
                    last
                  />
                </View>

                <CheckboxRow
                  checked={form.fatcaDeclared}
                  onToggle={() => updateField('fatcaDeclared', !form.fatcaDeclared)}
                  label="I confirm my tax residency details above are accurate under FATCA / CRS norms."
                  error={errors.fatcaDeclared}
                />

                <CheckboxRow
                  checked={form.termsAccepted}
                  onToggle={() => updateField('termsAccepted', !form.termsAccepted)}
                  label="I declare the PAN, KYC, bank, and nominee details are true and authorise Insure & Invest to prepare my onboarding file."
                  error={errors.termsAccepted}
                />

                {submitError ? (
                  <View style={styles.errorBanner}>
                    <Text style={styles.errorBannerText}>{submitError}</Text>
                  </View>
                ) : null}
              </View>
            )}
          </View>
        </ScrollView>

        <View style={styles.footerBar}>
          <View style={styles.footerInner}>
            {step < 4 ? (
              <PrimaryButton title={`Continue to Step ${step + 1}`} onPress={handleNext} />
            ) : (
              <PrimaryButton
                title={isEditMode ? 'Save updated KYC' : 'Complete KYC & continue'}
                onPress={handleSubmit}
                loading={submitting}
                tone="green"
              />
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flex: {
    flex: 1,
  },
  welcomeScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  welcomeInner: {
    maxWidth: 460,
    width: '100%',
    alignSelf: 'center',
  },
  welcomeLogo: {
    width: 196,
    height: 106,
    alignSelf: 'flex-start',
    marginBottom: 28,
  },
  welcomeTitle: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    color: theme.text,
    letterSpacing: -0.6,
    marginBottom: 10,
  },
  welcomeBody: {
    fontSize: 15,
    lineHeight: 22,
    color: theme.textSecondary,
    marginBottom: 24,
  },
  trustGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: Radius.md,
    backgroundColor: theme.backgroundElement,
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 28,
  },
  trustItem: {
    alignItems: 'flex-start',
  },
  trustValue: {
    fontSize: 16,
    fontWeight: '700',
    color: Brand.blue,
  },
  trustLabel: {
    fontSize: 11,
    color: theme.textMuted,
    marginTop: 2,
  },
  trustDivider: {
    width: 1,
    height: 28,
    backgroundColor: theme.border,
  },
  welcomeActions: {
    gap: 14,
  },
  lookupToggle: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  lookupToggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: Brand.blue,
  },
  lookupCard: {
    padding: 16,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.backgroundElement,
    gap: 12,
  },
  lookupButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  welcomeFootnote: {
    marginTop: 28,
    fontSize: 11,
    lineHeight: 16,
    color: theme.textMuted,
  },
  headerActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: Brand.blue,
  },
  progressTrack: {
    height: 3,
    backgroundColor: '#E5EAF0',
    width: '100%',
  },
  progressFill: {
    height: 3,
    backgroundColor: Brand.blue,
  },
  formScroll: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
  },
  formInner: {
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  stepTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.text,
    letterSpacing: -0.3,
  },
  stepSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.textSecondary,
    marginTop: 4,
    marginBottom: 22,
  },
  fieldsStack: {
    gap: 16,
  },
  rowTwo: {
    flexDirection: 'row',
    gap: 12,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.border,
    marginVertical: 6,
  },
  subsectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.text,
  },
  switchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 14,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.backgroundElement,
  },
  switchTextWrap: {
    flex: 1,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
  },
  switchSubtitle: {
    fontSize: 12,
    color: theme.textMuted,
    marginTop: 2,
    lineHeight: 17,
  },
  summaryCard: {
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.backgroundElement,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },
  summaryHeading: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  checkboxBlock: {
    gap: 4,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  checkboxBox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    backgroundColor: '#FFFFFF',
  },
  checkboxBoxChecked: {
    backgroundColor: Brand.blue,
    borderColor: Brand.blue,
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: theme.textSecondary,
  },
  inlineError: {
    fontSize: 12,
    color: Brand.danger,
    marginLeft: 30,
  },
  errorBanner: {
    padding: 12,
    borderRadius: Radius.sm,
    backgroundColor: Brand.dangerSoft,
    borderWidth: 1,
    borderColor: '#FECDCA',
  },
  errorBannerText: {
    fontSize: 13,
    color: Brand.danger,
    fontWeight: '500',
  },
  footerBar: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.border,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  footerInner: {
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
});
