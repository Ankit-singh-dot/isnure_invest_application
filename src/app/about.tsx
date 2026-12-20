import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, ScreenHeader, SectionHeading } from '@/components/ui/primitives';
import { Brand, Colors, MaxContentWidth, Radius } from '@/constants/theme';
import { apiRequest } from '@/lib/api';
import { buildWhatsappUrl, type CompanyPayload } from '@/lib/types';

const theme = Colors.light;

export default function AboutScreen() {
  const [data, setData] = useState<CompanyPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<CompanyPayload>('/api/company')
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data?.profile) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScreenHeader title="About" showBack />
        <View style={styles.center}>
          <ActivityIndicator size="small" color={Brand.blue} />
        </View>
      </SafeAreaView>
    );
  }

  const { profile, services, offers, awards, videos, reviews } = data;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScreenHeader title="Insure & Invest" subtitle={`Est. ${profile.establishedYear}`} showBack />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.inner}>
          <View style={styles.heroCard}>
            <Image
              source={require('@/assets/images/brand-logo-transparent.png')}
              style={styles.logo}
              contentFit="contain"
            />
            <Text style={styles.mission}>{profile.mission}</Text>

            <View style={styles.statsRow}>
              <View style={styles.statCell}>
                <Text style={styles.statVal}>{profile.aumLabel}</Text>
                <Text style={styles.statLbl}>AUM</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statCell}>
                <Text style={styles.statVal}>{profile.insuranceBookLabel}</Text>
                <Text style={styles.statLbl}>Insurance</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statCell}>
                <Text style={styles.statVal}>{profile.familiesServedLabel}</Text>
                <Text style={styles.statLbl}>Families</Text>
              </View>
            </View>
          </View>

          {/* Leadership & Contact */}
          <View>
            <SectionHeading title="Advisors & office" />
            <View style={styles.card}>
              <View style={[styles.personRow, styles.rowBorder]}>
                <View style={styles.personMain}>
                  <Text style={styles.personName}>{profile.coFounderName}</Text>
                  <Text style={styles.personRole}>{profile.coFounderRole}</Text>
                  <Text style={styles.personPhone}>{profile.coFounderPhones[0]}</Text>
                </View>
                <View style={styles.actionButtons}>
                  <Pressable
                    onPress={() =>
                      Linking.openURL(`tel:${profile.coFounderPhones[0].replace(/\s+/g, '')}`)
                    }
                    style={styles.smallActionBtn}>
                    <Text style={styles.smallActionText}>Call</Text>
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      Linking.openURL(
                        buildWhatsappUrl(
                          'Hi Dhairya, reaching out from the Insure & Invest app.',
                          profile.primaryWhatsapp
                        )
                      )
                    }
                    style={[styles.smallActionBtn, styles.whatsappBtn]}>
                    <Text style={[styles.smallActionText, styles.whatsappText]}>WhatsApp</Text>
                  </Pressable>
                </View>
              </View>

              <View style={[styles.personRow, styles.rowBorder]}>
                <View style={styles.personMain}>
                  <Text style={styles.personName}>{profile.founderName}</Text>
                  <Text style={styles.personRole}>{profile.founderRole}</Text>
                  <Text style={styles.personPhone}>{profile.founderPhones[0]}</Text>
                </View>
                <Pressable
                  onPress={() =>
                    Linking.openURL(`tel:${profile.founderPhones[0].replace(/\s+/g, '')}`)
                  }
                  style={styles.smallActionBtn}>
                  <Text style={styles.smallActionText}>Call</Text>
                </Pressable>
              </View>

              <Pressable
                onPress={() => Linking.openURL(profile.mapsUrl)}
                style={styles.addressRow}>
                <Text style={styles.addressText}>{profile.officeAddress}</Text>
                <SymbolView
                  name={{ ios: 'arrow.up.right', android: 'open_in_new', web: 'open_in_new' }}
                  size={16}
                  tintColor={Brand.blue}
                />
              </Pressable>
            </View>
          </View>

          {/* Offers */}
          <View>
            <SectionHeading title={`Client offers (${offers.length})`} />
            <View style={styles.card}>
              {offers.map((o, idx) => (
                <View
                  key={o.id}
                  style={[styles.itemBlock, idx < offers.length - 1 && styles.rowBorder]}>
                  <View style={styles.titleRow}>
                    <Text style={styles.itemTitle}>{o.title}</Text>
                    {o.badge ? <Badge label={o.badge} tone="green" /> : null}
                  </View>
                  <Text style={styles.itemDesc}>{o.description}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Services */}
          <View>
            <SectionHeading title={`Advisory services (${services.length})`} />
            <View style={styles.card}>
              {services.map((s, idx) => (
                <View
                  key={s.id}
                  style={[styles.itemBlock, idx < services.length - 1 && styles.rowBorder]}>
                  <Text style={styles.eyebrow}>{s.group}</Text>
                  <Text style={styles.itemTitle}>{s.title}</Text>
                  <Text style={styles.itemDesc}>{s.description}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Recognition */}
          <View>
            <SectionHeading title={`Recognition (${awards.length})`} />
            <View style={styles.card}>
              {awards.map((a, idx) => (
                <View
                  key={a.id}
                  style={[styles.awardRow, idx < awards.length - 1 && styles.rowBorder]}>
                  <Text style={styles.awardYear}>{a.year}</Text>
                  <View style={styles.awardMain}>
                    <Text style={styles.itemTitle}>{a.title}</Text>
                    <Text style={styles.itemDesc}>
                      {a.subtitle}
                      {a.location ? ` · ${a.location}` : ''}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Videos */}
          <View>
            <SectionHeading title="Explainer videos" />
            <View style={styles.card}>
              {videos.map((v, idx) => (
                <Pressable
                  key={v.id}
                  onPress={() => Linking.openURL(v.youtubeUrl)}
                  style={[styles.videoRow, idx < videos.length - 1 && styles.rowBorder]}>
                  <View style={styles.awardMain}>
                    <Text style={styles.eyebrow}>{v.tag}</Text>
                    <Text style={styles.itemTitle}>{v.title}</Text>
                  </View>
                  <SymbolView
                    name={{ ios: 'play.circle.fill', android: 'play_circle', web: 'play_circle' }}
                    size={22}
                    tintColor={Brand.blue}
                  />
                </Pressable>
              ))}
            </View>
          </View>

          {/* Google Reviews */}
          <View>
            <SectionHeading title="Google reviews (4.9 ★)" />
            <View style={styles.card}>
              {reviews.map((r, idx) => (
                <View
                  key={r.id}
                  style={[styles.itemBlock, idx < reviews.length - 1 && styles.rowBorder]}>
                  <View style={styles.titleRow}>
                    <Text style={styles.itemTitle}>{r.reviewerName}</Text>
                    <Text style={styles.stars}>{'★'.repeat(r.rating)}</Text>
                  </View>
                  <Text style={styles.itemDesc}>{r.summary}</Text>
                </View>
              ))}
            </View>
          </View>

          <Text style={styles.disclaimer}>{profile.disclaimer}</Text>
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
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    backgroundColor: '#F7F9FC',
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
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 18,
    gap: 14,
  },
  logo: {
    width: 170,
    height: 92,
  },
  mission: {
    fontSize: 14,
    lineHeight: 21,
    color: theme.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.border,
    paddingTop: 14,
  },
  statCell: {
    flex: 1,
    alignItems: 'center',
  },
  statVal: {
    fontSize: 16,
    fontWeight: '700',
    color: Brand.blue,
  },
  statLbl: {
    fontSize: 11,
    color: theme.textMuted,
    marginTop: 2,
  },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    height: 26,
    backgroundColor: theme.border,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    overflow: 'hidden',
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.border,
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    gap: 10,
  },
  personMain: {
    flex: 1,
    gap: 2,
  },
  personName: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.text,
  },
  personRole: {
    fontSize: 12,
    color: theme.textMuted,
  },
  personPhone: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.textSecondary,
    marginTop: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 6,
  },
  smallActionBtn: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: '#FFFFFF',
  },
  smallActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.text,
  },
  whatsappBtn: {
    backgroundColor: Brand.greenSoft,
    borderColor: '#BBF7D0',
  },
  whatsappText: {
    color: Brand.greenDark,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    gap: 12,
  },
  addressText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: theme.textSecondary,
  },
  itemBlock: {
    padding: 14,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '700',
    color: Brand.blue,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
  },
  itemDesc: {
    fontSize: 12,
    lineHeight: 18,
    color: theme.textMuted,
  },
  awardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    gap: 14,
  },
  awardYear: {
    width: 44,
    fontSize: 13,
    fontWeight: '700',
    color: Brand.blue,
    fontVariant: ['tabular-nums'],
  },
  awardMain: {
    flex: 1,
    gap: 2,
  },
  videoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    gap: 12,
  },
  stars: {
    fontSize: 12,
    color: '#D97706',
  },
  disclaimer: {
    fontSize: 11,
    lineHeight: 16,
    color: theme.textMuted,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
});
