import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React, { useCallback, useState } from 'react';
import {
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Badge,
  KeyValueRow,
  PrimaryButton,
  ScreenHeader,
  SecondaryButton,
  SectionHeading,
} from '@/components/ui/primitives';
import { Brand, Colors, MaxContentWidth, Radius } from '@/constants/theme';
import { useInvestor } from '@/contexts/investor-context';
import { buildWhatsappUrl, CATEGORY_LABELS } from '@/lib/types';
import { ENUM_LABELS, formatINR } from '@/lib/validation';

const theme = Colors.light;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'IN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AccountScreen() {
  const { investor, inquiries, refreshInvestor, refreshInquiries, signOut } = useInvestor();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refreshInvestor(), refreshInquiries()]);
    setRefreshing(false);
  }, [refreshInvestor, refreshInquiries]);

  const handleSignOut = async () => {
    await signOut();
    router.replace('/onboarding');
  };

  if (!investor) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScreenHeader title="Account" />
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTitle}>Complete your investor KYC</Text>
          <Text style={styles.emptyBody}>
            Add your PAN, contact, bank, and nominee details to unlock portfolio tracking and SIP
            requests.
          </Text>
          <View style={styles.emptyBtnWrap}>
            <PrimaryButton
              title="Start KYC onboarding"
              onPress={() => router.replace('/onboarding')}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const kycBadgeTone =
    investor.kycStatus === 'VERIFIED'
      ? 'green'
      : investor.kycStatus === 'UNDER_REVIEW'
        ? 'warning'
        : 'blue';

  const kycBadgeLabel =
    investor.kycStatus === 'VERIFIED'
      ? 'Verified'
      : investor.kycStatus === 'UNDER_REVIEW'
        ? 'Under review'
        : 'Submitted';

  const openAdvisorChat = () => {
    const msg = `Hi Dhairya, I'm ${investor.fullName} (PAN ${investor.maskedPan}). I need help with my Insure & Invest account.`;
    Linking.openURL(buildWhatsappUrl(msg));
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader title="Account" subtitle="KYC profile & investment requests" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View style={styles.inner}>
          {/* Identity Card */}
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(investor.fullName)}</Text>
            </View>
            <View style={styles.profileMain}>
              <Text style={styles.profileName} numberOfLines={1}>
                {investor.fullName}
              </Text>
              <Text style={styles.profileMeta} numberOfLines={1}>
                {investor.email}
              </Text>
              <Text style={styles.profileMeta}>+91 {investor.mobile}</Text>
            </View>
            <Badge label={kycBadgeLabel} tone={kycBadgeTone} />
          </View>

          {/* Saved KYC Details */}
          <View>
            <SectionHeading
              title="KYC & bank details"
              actionLabel="Edit"
              onAction={() =>
                router.push({ pathname: '/onboarding', params: { mode: 'edit' } })
              }
            />
            <View style={styles.card}>
              <KeyValueRow label="PAN number" value={investor.maskedPan} mono />
              <KeyValueRow
                label="Aadhaar reference"
                value={`XXXX XXXX ${investor.aadhaarLast4}`}
                mono
              />
              <KeyValueRow label="Date of birth" value={investor.dateOfBirth} />
              <KeyValueRow
                label="Occupation"
                value={ENUM_LABELS[investor.occupation] ?? investor.occupation}
              />
              <KeyValueRow
                label="Annual income"
                value={ENUM_LABELS[investor.annualIncome] ?? investor.annualIncome}
              />
              <KeyValueRow
                label="Risk profile"
                value={ENUM_LABELS[investor.riskProfile] ?? investor.riskProfile}
              />
              <KeyValueRow
                label="Tax residency"
                value={ENUM_LABELS[investor.taxResidency] ?? investor.taxResidency}
              />
              <KeyValueRow
                label="Address"
                value={`${investor.city}, ${investor.state} - ${investor.pincode}`}
              />
              <KeyValueRow
                label="Bank account"
                value={
                  investor.bankAccount
                    ? `${investor.bankAccount.maskedAccountNumber} · ${investor.bankAccount.ifscCode}`
                    : 'Not linked'
                }
                mono
              />
              <KeyValueRow
                label="Nominee"
                value={
                  investor.nominee?.optedOut
                    ? 'Opted out'
                    : investor.nominee?.fullName
                      ? `${investor.nominee.fullName} (${ENUM_LABELS[investor.nominee.relation ?? ''] ?? ''})`
                      : 'Not added'
                }
                last
              />
            </View>
          </View>

          {/* Submitted Investment Requests */}
          <View>
            <SectionHeading
              title={`Investment requests (${inquiries.length})`}
              actionLabel="Explore"
              onAction={() => router.push('/(tabs)/invest')}
            />
            <View style={styles.card}>
              {inquiries.length === 0 ? (
                <Text style={styles.emptyRequestsText}>
                  No investment or policy enquiries yet. Browse funds in Invest to start a SIP or
                  request an advisory quote.
                </Text>
              ) : (
                inquiries.map((inq, idx) => (
                  <Pressable
                    key={inq.id}
                    onPress={() => router.push(`/product/${inq.product.slug}`)}
                    style={[
                      styles.inquiryRow,
                      idx < inquiries.length - 1 && styles.rowBorder,
                    ]}>
                    <View style={styles.inquiryMain}>
                      <Text style={styles.inquiryTitle} numberOfLines={1}>
                        {inq.product.name}
                      </Text>
                      <Text style={styles.inquiryMeta}>
                        {CATEGORY_LABELS[inq.product.category]} ·{' '}
                        {inq.mode === 'POLICY_ENQUIRY' ? 'Policy Enquiry' : inq.mode}
                      </Text>
                    </View>
                    <View style={styles.inquiryRight}>
                      <Text style={styles.inquiryAmount}>{formatINR(inq.amount)}</Text>
                      <Badge label={inq.status.replace('_', ' ')} tone="blue" />
                    </View>
                  </Pressable>
                ))
              )}
            </View>
          </View>

          {/* Links */}
          <View style={styles.linksCard}>
            <Pressable
              onPress={() => router.push('/about')}
              style={({ pressed }) => [
                styles.linkRow,
                styles.rowBorder,
                pressed && styles.rowPressed,
              ]}>
              <Text style={styles.linkText}>About Insure &amp; Invest</Text>
              <SymbolView
                name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
                size={18}
                tintColor={theme.textMuted}
              />
            </Pressable>
            <Pressable
              onPress={openAdvisorChat}
              style={({ pressed }) => [styles.linkRow, pressed && styles.rowPressed]}>
              <Text style={styles.linkText}>Contact advisor on WhatsApp</Text>
              <SymbolView
                name={{ ios: 'arrow.up.right', android: 'open_in_new', web: 'open_in_new' }}
                size={16}
                tintColor={Brand.blue}
              />
            </Pressable>
          </View>

          <SecondaryButton title="Sign out of this device" onPress={handleSignOut} />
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
    gap: 20,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 16,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: Brand.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: Brand.blue,
  },
  profileMain: {
    flex: 1,
    gap: 1,
  },
  profileName: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.text,
  },
  profileMeta: {
    fontSize: 12,
    color: theme.textMuted,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  emptyRequestsText: {
    fontSize: 13,
    lineHeight: 19,
    color: theme.textMuted,
    paddingVertical: 14,
  },
  inquiryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    gap: 12,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.border,
  },
  rowPressed: {
    backgroundColor: '#F8FAFC',
  },
  inquiryMain: {
    flex: 1,
    gap: 2,
  },
  inquiryTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
  },
  inquiryMeta: {
    fontSize: 12,
    color: theme.textMuted,
  },
  inquiryRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  inquiryAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.text,
    fontVariant: ['tabular-nums'],
  },
  linksCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    overflow: 'hidden',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.text,
  },
  emptyBody: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.textSecondary,
  },
  emptyBtnWrap: {
    marginTop: 8,
  },
});
