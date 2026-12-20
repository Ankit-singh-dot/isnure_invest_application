import { router, useLocalSearchParams } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge, ScreenHeader } from '@/components/ui/primitives';
import { Brand, Colors, MaxContentWidth, Radius } from '@/constants/theme';
import { apiRequest } from '@/lib/api';
import {
  CATEGORY_LABELS,
  type InvestmentProduct,
  type ProductCategory,
} from '@/lib/types';
import { ENUM_LABELS, formatINR } from '@/lib/validation';

const theme = Colors.light;

const FILTER_TABS: { key: 'ALL' | ProductCategory; label: string }[] = [
  { key: 'ALL', label: 'All' },
  { key: 'MUTUAL_FUND', label: 'Mutual Funds' },
  { key: 'INSURANCE', label: 'Insurance' },
  { key: 'TAX_SAVING', label: 'Tax Saving' },
  { key: 'GUARANTEED_PLAN', label: 'Guaranteed' },
];

export default function InvestScreen() {
  const params = useLocalSearchParams<{ category?: string }>();
  const initialCategory =
    params.category &&
    ['MUTUAL_FUND', 'INSURANCE', 'TAX_SAVING', 'GUARANTEED_PLAN'].includes(params.category)
      ? (params.category as ProductCategory)
      : 'ALL';

  const [category, setCategory] = useState<'ALL' | ProductCategory>(initialCategory);
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState<InvestmentProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (
      params.category &&
      ['MUTUAL_FUND', 'INSURANCE', 'TAX_SAVING', 'GUARANTEED_PLAN'].includes(params.category)
    ) {
      setCategory(params.category as ProductCategory);
    }
  }, [params.category]);

  const loadProducts = useCallback(async () => {
    try {
      const qs = new URLSearchParams();
      if (category !== 'ALL') qs.set('category', category);
      if (search.trim()) qs.set('search', search.trim());
      const query = qs.toString() ? `?${qs.toString()}` : '';
      const res = await apiRequest<{ products: InvestmentProduct[] }>(`/api/products${query}`);
      setProducts(res.products);
    } catch {
      // ignore transient error
    } finally {
      setLoading(false);
    }
  }, [category, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts();
    }, 180);
    return () => clearTimeout(timer);
  }, [loadProducts]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadProducts();
    setRefreshing(false);
  }, [loadProducts]);

  const hasSampleRows = products.some((p) => p.isIllustrative);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="Invest"
        subtitle="Mutual funds, insurance & tax planning"
      />

      <View style={styles.controlsWrap}>
        <View style={styles.controlsInner}>
          <View style={styles.searchBar}>
            <SymbolView
              name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
              size={18}
              tintColor={theme.textMuted}
            />
            <TextInput
              placeholder="Search funds, health, term, ELSS..."
              placeholderTextColor={theme.textMuted}
              value={search}
              onChangeText={setSearch}
              style={styles.searchInput}
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}>
            {FILTER_TABS.map((tab) => {
              const selected = tab.key === category;
              return (
                <Pressable
                  key={tab.key}
                  onPress={() => setCategory(tab.key)}
                  style={({ pressed }) => [
                    styles.filterChip,
                    selected && styles.filterChipSelected,
                    pressed && styles.pressed,
                  ]}>
                  <Text
                    style={[
                      styles.filterChipText,
                      selected && styles.filterChipTextSelected,
                    ]}>
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListHeaderComponent={
          hasSampleRows ? (
            <View style={styles.infoNote}>
              <Text style={styles.infoNoteText}>
                Items marked <Text style={styles.infoNoteBold}>Sample</Text> carry illustrative
                returns for demo purposes; advisory items come from Insure &amp; Invest.
              </Text>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="small" color={Brand.blue} />
            </View>
          ) : (
            <View style={styles.centerBox}>
              <Text style={styles.emptyTitle}>No matching options</Text>
              <Text style={styles.emptySubtitle}>
                Try clearing your search or switching category tabs.
              </Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <View style={styles.rowWrap}>
            <Pressable
              onPress={() => router.push(`/product/${item.slug}`)}
              style={({ pressed }) => [styles.card, pressed && styles.rowPressed]}>
              <View style={styles.cardTop}>
                <View style={styles.cardMain}>
                  <View style={styles.titleRow}>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    {item.isIllustrative ? <Badge label="Sample" tone="neutral" /> : null}
                  </View>
                  <Text style={styles.itemMeta} numberOfLines={1}>
                    {CATEGORY_LABELS[item.category]} · {item.subCategory}
                    {item.riskLevel ? ` · ${ENUM_LABELS[item.riskLevel] ?? item.riskLevel}` : ''}
                  </Text>
                </View>

                <View style={styles.metricCol}>
                  {item.return3Y !== null ? (
                    <>
                      <Text style={styles.returnVal}>+{item.return3Y.toFixed(1)}%</Text>
                      <Text style={styles.metricSub}>3Y p.a.</Text>
                    </>
                  ) : (
                    <>
                      <Text style={styles.advisoryVal}>Advisory</Text>
                      <Text style={styles.metricSub}>Enquire</Text>
                    </>
                  )}
                </View>
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.footerItem}>
                  {item.minSipAmount
                    ? `Min SIP ${formatINR(item.minSipAmount)}`
                    : item.minLumpsumAmount
                      ? `Min ${formatINR(item.minLumpsumAmount)}`
                      : 'Custom quote'}
                </Text>
                {item.lockInLabel ? (
                  <Text style={styles.footerItem}>{item.lockInLabel}</Text>
                ) : null}
                {item.expenseRatio !== null ? (
                  <Text style={styles.footerItem}>ER {item.expenseRatio.toFixed(2)}%</Text>
                ) : null}
              </View>
            </Pressable>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  controlsWrap: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.border,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
  },
  controlsInner: {
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
    gap: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    paddingHorizontal: 12,
    borderRadius: Radius.sm + 2,
    backgroundColor: '#F7F9FC',
    borderWidth: 1,
    borderColor: theme.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: theme.text,
    paddingVertical: 8,
  },
  filterRow: {
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: '#FFFFFF',
  },
  filterChipSelected: {
    borderColor: Brand.blue,
    backgroundColor: Brand.blueSoft,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.textSecondary,
  },
  filterChipTextSelected: {
    color: Brand.blue,
    fontWeight: '600',
  },
  listContent: {
    backgroundColor: '#F7F9FC',
    flexGrow: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 10,
  },
  rowWrap: {
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  infoNote: {
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
    padding: 12,
    borderRadius: Radius.sm,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: theme.border,
    marginBottom: 4,
  },
  infoNoteText: {
    fontSize: 12,
    lineHeight: 17,
    color: theme.textMuted,
  },
  infoNoteBold: {
    fontWeight: '600',
    color: theme.textSecondary,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 14,
    gap: 10,
  },
  rowPressed: {
    backgroundColor: '#F8FAFC',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardMain: {
    flex: 1,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.text,
    flexShrink: 1,
  },
  itemMeta: {
    fontSize: 12,
    color: theme.textMuted,
  },
  metricCol: {
    alignItems: 'flex-end',
  },
  returnVal: {
    fontSize: 15,
    fontWeight: '700',
    color: Brand.greenDark,
    fontVariant: ['tabular-nums'],
  },
  advisoryVal: {
    fontSize: 13,
    fontWeight: '600',
    color: Brand.blue,
  },
  metricSub: {
    fontSize: 11,
    color: theme.textMuted,
    marginTop: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.border,
    paddingTop: 9,
  },
  footerItem: {
    fontSize: 12,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  centerBox: {
    paddingVertical: 48,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.text,
  },
  emptySubtitle: {
    fontSize: 13,
    color: theme.textMuted,
  },
  pressed: {
    opacity: 0.72,
  },
});
