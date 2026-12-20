import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLogoMark } from '@/components/animated-icon';
import { Badge, SectionHeading } from '@/components/ui/primitives';
import { Brand, Colors, MaxContentWidth, Radius } from '@/constants/theme';
import { useInvestor } from '@/contexts/investor-context';
import { apiRequest } from '@/lib/api';
import {
  buildWhatsappUrl,
  CATEGORY_LABELS,
  type CompanyPayload,
  type InvestmentProduct,
  type ProductCategory,
} from '@/lib/types';
import { ENUM_LABELS, formatINR } from '@/lib/validation';

const theme = Colors.light;

const QUICK_CATEGORIES: {
  key: ProductCategory;
  title: string;
  subtitle: string;
  ios: 'chart.bar.fill' | 'cross.case.fill' | 'shield.fill' | 'doc.text.fill';
  android: 'bar_chart' | 'health_and_safety' | 'shield' | 'receipt_long';
}[] = [
  {
    key: 'MUTUAL_FUND',
    title: 'Mutual Funds',
    subtitle: 'SIP & Lumpsum',
    ios: 'chart.bar.fill',
    android: 'bar_chart',
  },
  {
    key: 'INSURANCE',
    title: 'Insurance',
    subtitle: 'Health & Term',
    ios: 'shield.fill',
    android: 'shield',
  },
  {
    key: 'TAX_SAVING',
    title: 'Tax Saving',
    subtitle: 'ELSS & 80C/80D',
    ios: 'doc.text.fill',
    android: 'receipt_long',
  },
  {
    key: 'GUARANTEED_PLAN',
    title: 'Guaranteed',
    subtitle: 'Fixed income',
    ios: 'cross.case.fill',
    android: 'health_and_safety',
  },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'IN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function HomeScreen() {
  const { investor, inquiries, refreshInquiries } = useInvestor();
  const [featuredProducts, setFeaturedProducts] = useState<InvestmentProduct[]>([]);
  const [companyData, setCompanyData] = useState<CompanyPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [productsRes, companyRes] = await Promise.all([
        apiRequest<{ products: InvestmentProduct[] }>('/api/products?featured=true'),
        apiRequest<CompanyPayload>('/api/company'),
      ]);
      setFeaturedProducts(productsRes.products);
      setCompanyData(companyRes);
    } catch {
      // Keep UI calm on transient offline error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([loadData(), refreshInquiries()]);
    setRefreshing(false);
  }, [loadData, refreshInquiries]);

  const totalRequested = inquiries.reduce((sum, item) => sum + item.amount, 0);
  const activeSipCount = inquiries.filter((item) => item.mode === 'SIP').length;

  const firstName = investor?.fullName.split(/\s+/)[0] ?? 'Investor';
  const kycBadgeLabel =
    investor?.kycStatus === 'VERIFIED'
      ? 'KYC Verified'
      : investor?.kycStatus === 'UNDER_REVIEW'
        ? 'Under Review'
        : 'KYC Submitted';

  const openWhatsappReview = () => {
    const msg = `Hi Dhairya, I completed my KYC on the Insure & Invest app (${investor?.maskedPan ?? ''}) and would like a free portfolio review.`;
    Linking.openURL(buildWhatsappUrl(msg, companyData?.profile?.primaryWhatsapp));
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <BrandLogoMark size={30} />
          <View>
            <Text style={styles.brandName}>
              Insure <Text style={styles.brandAmp}>&amp;</Text> Invest
            </Text>
            <Text style={styles.brandTag}>Hello, {firstName}</Text>
          </View>
        </View>
        <Pressable
          onPress={() => router.push('/(tabs)/account')}
          style={({ pressed }) => [styles.avatarBtn, pressed && styles.pressed]}>
          <Text style={styles.avatarText}>
            {investor ? getInitials(investor.fullName) : 'IN'}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.inner}>
          {/* Portfolio & KYC summary card */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryTopRow}>
              <Text style={styles.summaryLabel}>Requested investments</Text>
              <Badge
                label={investor ? kycBadgeLabel : 'KYC Pending'}
                tone={investor?.kycStatus === 'VERIFIED' ? 'green' : 'blue'}
              />
            </View>
            <Text style={styles.summaryAmount}>{formatINR(totalRequested)}</Text>
            <Text style={styles.summaryMeta}>
              {inquiries.length === 0
                ? 'No SIP or policy requests yet — start with a plan below.'
                : `${inquiries.length} ${inquiries.length === 1 ? 'request' : 'requests'} · ${activeSipCount} SIP`}
            </Text>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryBottomRow}>
              <View>
                <Text style={styles.metaKey}>PAN</Text>
                <Text style={styles.metaVal}>{investor?.maskedPan ?? 'Not added'}</Text>
              </View>
              <View>
                <Text style={styles.metaKey}>Risk profile</Text>
                <Text style={styles.metaVal}>
                  {investor ? ENUM_LABELS[investor.riskProfile] ?? investor.riskProfile : '—'}
                </Text>
              </View>
              <Pressable
                onPress={() =>
                  router.push(investor ? '/(tabs)/invest' : '/onboarding')
                }
                style={({ pressed }) => [styles.inlineCta, pressed && styles.pressed]}>
                <Text style={styles.inlineCtaText}>
                  {investor ? 'Explore' : 'Complete KYC'}
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Categories */}
          <View style={styles.section}>
            <SectionHeading title="Explore by category" />
            <View style={styles.categoryGrid}>
              {QUICK_CATEGORIES.map((cat) => (
                <Pressable
                  key={cat.key}
                  onPress={() =>
                    router.push({ pathname: '/(tabs)/invest', params: { category: cat.key } })
                  }
                  style={({ pressed }) => [styles.categoryTile, pressed && styles.pressed]}>
                  <View style={styles.categoryIconBox}>
                    <SymbolView
                      name={{ ios: cat.ios, android: cat.android, web: cat.android }}
                      size={18}
                      tintColor={Brand.blue}
                    />
                  </View>
                  <Text style={styles.categoryTitle}>{cat.title}</Text>
                  <Text style={styles.categorySubtitle}>{cat.subtitle}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Featured from Neon DB */}
          <View style={styles.section}>
            <SectionHeading
              title="Popular options"
              actionLabel="See all"
              onAction={() => router.push('/(tabs)/invest')}
            />
            <View style={styles.listCard}>
              {loading ? (
                <View style={styles.loadingBox}>
                  <ActivityIndicator size="small" color={Brand.blue} />
                </View>
              ) : (
                featuredProducts.slice(0, 6).map((item, idx, arr) => (
                  <Pressable
                    key={item.id}
                    onPress={() => router.push(`/product/${item.slug}`)}
                    style={({ pressed }) => [
                      styles.productRow,
                      idx < arr.length - 1 && styles.rowBorder,
                      pressed && styles.rowPressed,
                    ]}>
                    <View style={styles.productMain}>
                      <View style={styles.productTitleRow}>
                        <Text style={styles.productName} numberOfLines={1}>
                          {item.name}
                        </Text>
                        {item.isIllustrative ? <Badge label="Sample" tone="neutral" /> : null}
                      </View>
                      <Text style={styles.productSub} numberOfLines={1}>
                        {CATEGORY_LABELS[item.category]} · {item.subCategory}
                        {item.minSipAmount ? ` · Min SIP ${formatINR(item.minSipAmount)}` : ''}
                      </Text>
                    </View>
                    <View style={styles.productMetric}>
                      {item.return3Y !== null ? (
                        <>
                          <Text style={styles.metricReturn}>+{item.return3Y.toFixed(1)}%</Text>
                          <Text style={styles.metricCaption}>3Y p.a.</Text>
                        </>
                      ) : (
                        <>
                          <Text style={styles.metricAdvisory}>Advisory</Text>
                          <Text style={styles.metricCaption}>Review</Text>
                        </>
                      )}
                    </View>
                  </Pressable>
                ))
              )}
            </View>
          </View>

          {/* Free Portfolio Review CTA */}
          <View style={styles.section}>
            <SectionHeading
              title="Advisory & review"
              actionLabel="About us"
              onAction={() => router.push('/about')}
            />
            <Pressable
              onPress={openWhatsappReview}
              style={({ pressed }) => [styles.reviewCard, pressed && styles.pressed]}>
              <View style={styles.reviewBody}>
                <Badge label="START HERE" tone="green" />
                <Text style={styles.reviewTitle}>Free Portfolio Review</Text>
                <Text style={styles.reviewDesc}>
                  Bring what you already hold. We&apos;ll look at it with you and tell you plainly
                  what&apos;s working and what isn&apos;t.
                </Text>
              </View>
              <View style={styles.reviewActionRow}>
                <Text style={styles.reviewActionText}>Chat with Dhairya Vora on WhatsApp</Text>
                <SymbolView
                  name={{ ios: 'arrow.up.right', android: 'open_in_new', web: 'open_in_new' }}
                  size={15}
                  tintColor={Brand.blue}
                />
              </View>
            </Pressable>
          </View>

          {/* Real Company Metrics */}
          {companyData?.profile ? (
            <View style={styles.metricsStrip}>
              <View style={styles.metricBox}>
                <Text style={styles.metricBoxVal}>{companyData.profile.yearsLabel}</Text>
                <Text style={styles.metricBoxLbl}>Years</Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metricBox}>
                <Text style={styles.metricBoxVal}>{companyData.profile.aumLabel}</Text>
                <Text style={styles.metricBoxLbl}>AUM</Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metricBox}>
                <Text style={styles.metricBoxVal}>{companyData.profile.insuranceBookLabel}</Text>
                <Text style={styles.metricBoxLbl}>Insurance</Text>
              </View>
              <View style={styles.metricDivider} />
              <View style={styles.metricBox}>
                <Text style={styles.metricBoxVal}>{companyData.profile.familiesServedLabel}</Text>
                <Text style={styles.metricBoxLbl}>Families</Text>
              </View>
            </View>
          ) : null}

          <Text style={styles.disclaimer}>
            Insurance is the subject matter of solicitation. Mutual fund investments are subject to
            market risks; read all scheme-related documents carefully.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.border,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.text,
    letterSpacing: -0.2,
  },
  brandAmp: {
    color: Brand.blue,
  },
  brandTag: {
    fontSize: 12,
    color: theme.textMuted,
  },
  avatarBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Brand.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D6E4F0',
  },
  avatarText: {
    fontSize: 13,
    fontWeight: '700',
    color: Brand.blue,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
    backgroundColor: '#F7F9FC',
    flexGrow: 1,
  },
  inner: {
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
    gap: 22,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 18,
  },
  summaryTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.textMuted,
  },
  summaryAmount: {
    fontSize: 30,
    fontWeight: '700',
    color: theme.text,
    letterSpacing: -0.6,
    marginTop: 6,
    fontVariant: ['tabular-nums'],
  },
  summaryMeta: {
    fontSize: 12,
    color: theme.textMuted,
    marginTop: 3,
  },
  summaryDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: theme.border,
    marginVertical: 14,
  },
  summaryBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  metaKey: {
    fontSize: 11,
    color: theme.textMuted,
  },
  metaVal: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.text,
    marginTop: 2,
    letterSpacing: 0.2,
  },
  inlineCta: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.sm,
    backgroundColor: Brand.blue,
  },
  inlineCtaText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  section: {},
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryTile: {
    width: '48.4%',
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
  },
  categoryIconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: Brand.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  categoryTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.text,
  },
  categorySubtitle: {
    fontSize: 12,
    color: theme.textMuted,
    marginTop: 2,
  },
  listCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    overflow: 'hidden',
  },
  loadingBox: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.border,
  },
  rowPressed: {
    backgroundColor: '#F8FAFC',
  },
  productMain: {
    flex: 1,
    gap: 3,
  },
  productTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
    flexShrink: 1,
  },
  productSub: {
    fontSize: 12,
    color: theme.textMuted,
  },
  productMetric: {
    alignItems: 'flex-end',
  },
  metricReturn: {
    fontSize: 14,
    fontWeight: '700',
    color: Brand.greenDark,
    fontVariant: ['tabular-nums'],
  },
  metricAdvisory: {
    fontSize: 13,
    fontWeight: '600',
    color: Brand.blue,
  },
  metricCaption: {
    fontSize: 11,
    color: theme.textMuted,
    marginTop: 1,
  },
  reviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 16,
    gap: 12,
  },
  reviewBody: {
    gap: 6,
  },
  reviewTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.text,
    marginTop: 2,
  },
  reviewDesc: {
    fontSize: 13,
    lineHeight: 19,
    color: theme.textSecondary,
  },
  reviewActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.border,
    paddingTop: 12,
  },
  reviewActionText: {
    fontSize: 13,
    fontWeight: '600',
    color: Brand.blue,
  },
  metricsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    paddingVertical: 14,
    paddingHorizontal: 10,
  },
  metricBox: {
    flex: 1,
    alignItems: 'center',
  },
  metricBoxVal: {
    fontSize: 14,
    fontWeight: '700',
    color: Brand.blue,
  },
  metricBoxLbl: {
    fontSize: 11,
    color: theme.textMuted,
    marginTop: 2,
  },
  metricDivider: {
    width: StyleSheet.hairlineWidth,
    height: 26,
    backgroundColor: theme.border,
  },
  disclaimer: {
    fontSize: 11,
    lineHeight: 16,
    color: theme.textMuted,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  pressed: {
    opacity: 0.72,
  },
});
