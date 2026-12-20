import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Badge,
  FieldInput,
  KeyValueRow,
  PrimaryButton,
  ScreenHeader,
  SecondaryButton,
} from '@/components/ui/primitives';
import { Brand, Colors, MaxContentWidth, Radius } from '@/constants/theme';
import { useInvestor } from '@/contexts/investor-context';
import { apiRequest } from '@/lib/api';
import {
  buildWhatsappUrl,
  CATEGORY_LABELS,
  type InvestmentMode,
  type InvestmentProduct,
} from '@/lib/types';
import { ENUM_LABELS, formatINR } from '@/lib/validation';

const theme = Colors.light;

export default function ProductDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { investor, refreshInquiries } = useInvestor();

  const [product, setProduct] = useState<InvestmentProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [mode, setMode] = useState<InvestmentMode>('SIP');
  const [amountInput, setAmountInput] = useState('5000');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await apiRequest<{ product: InvestmentProduct }>(
          `/api/products/${encodeURIComponent(slug ?? '')}`
        );
        if (!active) return;
        setProduct(res.product);
        if (res.product.category === 'INSURANCE') {
          setMode('POLICY_ENQUIRY');
          setAmountInput(String(res.product.minSipAmount ?? 15000));
        } else if (res.product.minSipAmount) {
          setMode('SIP');
          setAmountInput(String(Math.max(res.product.minSipAmount, 2500)));
        } else {
          setMode('LUMPSUM');
          setAmountInput(String(res.product.minLumpsumAmount ?? 10000));
        }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load product.');
      } finally {
        if (active) setLoading(false);
      }
    }
    if (slug) load();
    return () => {
      active = false;
    };
  }, [slug]);

  const handleSubmit = async () => {
    if (!product) return;
    if (!investor) {
      router.push('/onboarding');
      return;
    }
    const numericAmount = Number(amountInput.replace(/[^0-9]/g, ''));
    if (!Number.isInteger(numericAmount) || numericAmount < 500) {
      setSubmitError('Enter a valid amount of at least ₹500.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmittedMessage(null);
    try {
      await apiRequest('/api/inquiries', {
        method: 'POST',
        body: JSON.stringify({
          investorId: investor.id,
          productSlug: product.slug,
          mode,
          amount: numericAmount,
          notes,
        }),
      });
      await refreshInquiries(investor.id);
      setSubmittedMessage(
        `Request saved (${mode === 'POLICY_ENQUIRY' ? 'Policy Enquiry' : mode} · ${formatINR(numericAmount)}). You can track it in Account.`
      );
      setNotes('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not save request.');
    } finally {
      setSubmitting(false);
    }
  };

  const openWhatsapp = () => {
    if (!product) return;
    const msg = `Hi Dhairya, I'm interested in ${product.name} (${mode === 'POLICY_ENQUIRY' ? 'Policy Enquiry' : mode} — ${formatINR(Number(amountInput) || 0)}). My PAN: ${investor?.maskedPan ?? 'not submitted yet'}.`;
    Linking.openURL(buildWhatsappUrl(msg));
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScreenHeader title="Details" showBack />
        <View style={styles.center}>
          <ActivityIndicator size="small" color={Brand.blue} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !product) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScreenHeader title="Details" showBack />
        <View style={styles.center}>
          <Text style={styles.errorText}>{error ?? 'Product not found.'}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const availableModes: { key: InvestmentMode; label: string }[] =
    product.category === 'INSURANCE'
      ? [{ key: 'POLICY_ENQUIRY', label: 'Policy Enquiry' }]
      : [
          { key: 'SIP', label: 'Monthly SIP' },
          { key: 'LUMPSUM', label: 'One-time' },
        ];

  const amountPresets =
    mode === 'SIP'
      ? [1000, 2500, 5000, 10000]
      : mode === 'LUMPSUM'
        ? [10000, 25000, 50000, 100000]
        : [10000, 15000, 25000, 50000];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader
        title={product.shortName}
        subtitle={CATEGORY_LABELS[product.category]}
        showBack
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <View style={styles.inner}>
            {/* Header Card */}
            <View style={styles.card}>
              <View style={styles.badgeRow}>
                <Badge label={product.subCategory} tone="blue" />
                {product.riskLevel ? (
                  <Badge
                    label={ENUM_LABELS[product.riskLevel] ?? product.riskLevel}
                    tone="neutral"
                  />
                ) : null}
                {product.isIllustrative ? (
                  <Badge label="Sample data" tone="warning" />
                ) : null}
              </View>
              <Text style={styles.title}>{product.name}</Text>
              <Text style={styles.description}>{product.description}</Text>

              {product.return3Y !== null ? (
                <View style={styles.returnsGrid}>
                  <View style={styles.returnCell}>
                    <Text style={styles.returnLabel}>1Y Return</Text>
                    <Text style={styles.returnVal}>
                      {product.return1Y !== null ? `+${product.return1Y.toFixed(1)}%` : '—'}
                    </Text>
                  </View>
                  <View style={styles.returnDivider} />
                  <View style={styles.returnCell}>
                    <Text style={styles.returnLabel}>3Y p.a.</Text>
                    <Text style={styles.returnVal}>
                      {product.return3Y !== null ? `+${product.return3Y.toFixed(1)}%` : '—'}
                    </Text>
                  </View>
                  <View style={styles.returnDivider} />
                  <View style={styles.returnCell}>
                    <Text style={styles.returnLabel}>5Y p.a.</Text>
                    <Text style={styles.returnVal}>
                      {product.return5Y !== null ? `+${product.return5Y.toFixed(1)}%` : '—'}
                    </Text>
                  </View>
                </View>
              ) : null}
            </View>

            {/* Key Facts */}
            <View style={styles.cardCompact}>
              <KeyValueRow label="Provider / Source" value={product.provider} />
              {product.navValue !== null ? (
                <KeyValueRow label="Illustrative NAV" value={`₹${product.navValue.toFixed(2)}`} />
              ) : null}
              {product.minSipAmount !== null ? (
                <KeyValueRow label="Minimum SIP" value={formatINR(product.minSipAmount)} />
              ) : null}
              {product.minLumpsumAmount !== null ? (
                <KeyValueRow label="Minimum Lumpsum" value={formatINR(product.minLumpsumAmount)} />
              ) : null}
              {product.expenseRatio !== null ? (
                <KeyValueRow
                  label="Expense ratio (est.)"
                  value={`${product.expenseRatio.toFixed(2)}%`}
                />
              ) : null}
              <KeyValueRow label="Lock-in / Term" value={product.lockInLabel ?? 'Flexible'} last />
            </View>

            {/* Highlights */}
            {product.highlights.length > 0 ? (
              <View style={styles.card}>
                <Text style={styles.blockTitle}>Key highlights</Text>
                <View style={styles.highlightsList}>
                  {product.highlights.map((h) => (
                    <View key={h} style={styles.highlightRow}>
                      <SymbolView
                        name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
                        size={16}
                        tintColor={Brand.green}
                      />
                      <Text style={styles.highlightText}>{h}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}

            {/* Request Form */}
            <View style={styles.card}>
              <Text style={styles.blockTitle}>
                {product.category === 'INSURANCE'
                  ? 'Request policy quote'
                  : 'Place investment request'}
              </Text>

              {availableModes.length > 1 && (
                <View style={styles.modeRow}>
                  {availableModes.map((m) => {
                    const active = m.key === mode;
                    return (
                      <Pressable
                        key={m.key}
                        onPress={() => setMode(m.key)}
                        style={[styles.modeBtn, active && styles.modeBtnActive]}>
                        <Text style={[styles.modeText, active && styles.modeTextActive]}>
                          {m.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}

              <FieldInput
                label={
                  mode === 'SIP'
                    ? 'Monthly SIP amount'
                    : mode === 'LUMPSUM'
                      ? 'Investment amount'
                      : 'Estimated annual premium budget'
                }
                prefix="₹"
                keyboardType="number-pad"
                value={amountInput}
                onChangeText={(t) => {
                  setAmountInput(t.replace(/[^0-9]/g, ''));
                  setSubmitError(null);
                  setSubmittedMessage(null);
                }}
              />

              <View style={styles.presetRow}>
                {amountPresets.map((amt) => (
                  <Pressable
                    key={amt}
                    onPress={() => {
                      setAmountInput(String(amt));
                      setSubmitError(null);
                      setSubmittedMessage(null);
                    }}
                    style={[
                      styles.presetChip,
                      amountInput === String(amt) && styles.presetChipActive,
                    ]}>
                    <Text
                      style={[
                        styles.presetText,
                        amountInput === String(amt) && styles.presetTextActive,
                      ]}>
                      {formatINR(amt)}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <FieldInput
                label="Goal or note (optional)"
                placeholder="e.g. Child education, 10-year horizon"
                value={notes}
                onChangeText={setNotes}
              />

              {submitError ? (
                <View style={styles.errorBanner}>
                  <Text style={styles.errorBannerText}>{submitError}</Text>
                </View>
              ) : null}

              {submittedMessage ? (
                <View style={styles.successBanner}>
                  <Text style={styles.successBannerText}>{submittedMessage}</Text>
                </View>
              ) : null}

              <PrimaryButton
                title={
                  investor
                    ? mode === 'POLICY_ENQUIRY'
                      ? 'Save policy enquiry'
                      : `Request ${mode}`
                    : 'Complete KYC to invest'
                }
                onPress={handleSubmit}
                loading={submitting}
                tone="green"
              />
              <SecondaryButton title="Ask advisor on WhatsApp" onPress={openWhatsapp} />
            </View>

            <Text style={styles.disclaimer}>
              Mutual fund investments are subject to market risks; read all scheme-related
              documents carefully. Requests saved here are prepared for your Insure &amp; Invest
              advisor and do not debit your bank account.
            </Text>
          </View>
        </ScrollView>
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
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorText: {
    fontSize: 14,
    color: Brand.danger,
  },
  scrollContent: {
    backgroundColor: '#F7F9FC',
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  inner: {
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
    gap: 14,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 16,
    gap: 12,
  },
  cardCompact: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  title: {
    fontSize: 21,
    fontWeight: '700',
    color: theme.text,
    letterSpacing: -0.3,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.textSecondary,
  },
  returnsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.border,
    paddingTop: 12,
    marginTop: 2,
  },
  returnCell: {
    flex: 1,
    alignItems: 'center',
  },
  returnLabel: {
    fontSize: 11,
    color: theme.textMuted,
  },
  returnVal: {
    fontSize: 16,
    fontWeight: '700',
    color: Brand.greenDark,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  returnDivider: {
    width: StyleSheet.hairlineWidth,
    height: 28,
    backgroundColor: theme.border,
  },
  blockTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.text,
  },
  highlightsList: {
    gap: 10,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  highlightText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: theme.textSecondary,
  },
  modeRow: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: Radius.sm,
    padding: 3,
    gap: 2,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  modeBtnActive: {
    backgroundColor: '#FFFFFF',
  },
  modeText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.textMuted,
  },
  modeTextActive: {
    color: Brand.blue,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: '#FFFFFF',
  },
  presetChipActive: {
    borderColor: Brand.blue,
    backgroundColor: Brand.blueSoft,
  },
  presetText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.textSecondary,
  },
  presetTextActive: {
    color: Brand.blue,
    fontWeight: '600',
  },
  errorBanner: {
    padding: 10,
    borderRadius: Radius.sm,
    backgroundColor: Brand.dangerSoft,
  },
  errorBannerText: {
    fontSize: 12,
    color: Brand.danger,
    fontWeight: '500',
  },
  successBanner: {
    padding: 10,
    borderRadius: Radius.sm,
    backgroundColor: Brand.greenSoft,
  },
  successBannerText: {
    fontSize: 12,
    color: Brand.greenDark,
    fontWeight: '500',
    lineHeight: 17,
  },
  disclaimer: {
    fontSize: 11,
    lineHeight: 16,
    color: theme.textMuted,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
});
