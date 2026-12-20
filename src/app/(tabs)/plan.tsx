import React, { useMemo, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton, ScreenHeader } from '@/components/ui/primitives';
import { Brand, Colors, MaxContentWidth, Radius } from '@/constants/theme';
import { buildWhatsappUrl } from '@/lib/types';
import { formatINR } from '@/lib/validation';

const theme = Colors.light;

type CalcTab = 'SIP' | 'GOAL' | 'LUMPSUM' | 'LIFE_COVER';

const TABS: { key: CalcTab; label: string }[] = [
  { key: 'SIP', label: 'SIP' },
  { key: 'GOAL', label: 'Goal' },
  { key: 'LUMPSUM', label: 'Lumpsum' },
  { key: 'LIFE_COVER', label: 'Life Cover' },
];

function clampNum(raw: string, fallback: number, min: number, max: number): number {
  const n = Number(raw.replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function formatCompactINR(amount: number): string {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)} Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)} L`;
  return formatINR(Math.round(amount));
}

function CalcInputRow({
  label,
  value,
  onChange,
  suffix,
  presets,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  suffix?: string;
  presets: { label: string; value: number }[];
}) {
  return (
    <View style={styles.inputGroup}>
      <View style={styles.inputHeaderRow}>
        <Text style={styles.inputLabel}>{label}</Text>
        <View style={styles.inputBox}>
          <TextInput
            value={String(value)}
            onChangeText={(t) => onChange(Number(t.replace(/[^0-9.]/g, '')) || 0)}
            keyboardType="numeric"
            style={styles.inputNum}
          />
          {suffix ? <Text style={styles.inputSuffix}>{suffix}</Text> : null}
        </View>
      </View>
      <View style={styles.presetRow}>
        {presets.map((p) => {
          const active = p.value === value;
          return (
            <Pressable
              key={p.label}
              onPress={() => onChange(p.value)}
              style={[styles.presetChip, active && styles.presetChipActive]}>
              <Text style={[styles.presetText, active && styles.presetTextActive]}>{p.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function PlanScreen() {
  const [tab, setTab] = useState<CalcTab>('SIP');

  // SIP defaults matching insure-invest-yvaj-weld.vercel.app
  const [sipMonthly, setSipMonthly] = useState(10000);
  const [sipRate, setSipRate] = useState(12);
  const [sipYears, setSipYears] = useState(15);
  const [sipStepUp, setSipStepUp] = useState(0);

  // Goal Planner defaults
  const [goalTarget, setGoalTarget] = useState(2500000);
  const [goalYears, setGoalYears] = useState(10);
  const [goalRate, setGoalRate] = useState(12);

  // Lumpsum defaults
  const [lumpAmount, setLumpAmount] = useState(500000);
  const [lumpRate, setLumpRate] = useState(12);
  const [lumpYears, setLumpYears] = useState(10);

  // Life Cover Check defaults
  const [annualIncome, setAnnualIncome] = useState(1200000);
  const [existingCover, setExistingCover] = useState(1000000);
  const [obligations, setObligations] = useState(1500000);

  const sipResult = useMemo(() => {
    const monthly = clampNum(String(sipMonthly), 10000, 500, 200000);
    const rate = clampNum(String(sipRate), 12, 4, 20);
    const years = Math.round(clampNum(String(sipYears), 15, 1, 35));
    const stepUp = clampNum(String(sipStepUp), 0, 0, 25);
    const r = rate / 100 / 12;

    let totalValue = 0;
    let totalInvested = 0;
    let currentSip = monthly;
    for (let y = 0; y < years; y++) {
      for (let m = 0; m < 12; m++) {
        totalInvested += currentSip;
        totalValue = (totalValue + currentSip) * (1 + r);
      }
      currentSip *= 1 + stepUp / 100;
    }
    const returns = Math.max(0, totalValue - totalInvested);
    return { totalValue, totalInvested, returns, monthly, rate, years, stepUp };
  }, [sipMonthly, sipRate, sipYears, sipStepUp]);

  const goalResult = useMemo(() => {
    const target = clampNum(String(goalTarget), 2500000, 100000, 50000000);
    const years = Math.round(clampNum(String(goalYears), 10, 1, 35));
    const rate = clampNum(String(goalRate), 12, 4, 20);
    const r = rate / 100 / 12;
    const n = years * 12;
    const requiredSip =
      r === 0 ? target / n : (target * r) / ((Math.pow(1 + r, n) - 1) * (1 + r));
    const totalInvested = requiredSip * n;
    const returns = Math.max(0, target - totalInvested);
    return { target, requiredSip, totalInvested, returns, years, rate };
  }, [goalTarget, goalYears, goalRate]);

  const lumpResult = useMemo(() => {
    const principal = clampNum(String(lumpAmount), 500000, 10000, 20000000);
    const rate = clampNum(String(lumpRate), 12, 4, 20);
    const years = Math.round(clampNum(String(lumpYears), 10, 1, 35));
    const totalValue = principal * Math.pow(1 + rate / 100, years);
    const returns = Math.max(0, totalValue - principal);
    return { principal, totalValue, returns, rate, years };
  }, [lumpAmount, lumpRate, lumpYears]);

  const coverResult = useMemo(() => {
    const income = clampNum(String(annualIncome), 1200000, 300000, 20000000);
    const existing = clampNum(String(existingCover), 0, 0, 50000000);
    const loans = clampNum(String(obligations), 0, 0, 30000000);
    const suggested = income * 12 + loans;
    const gap = Math.max(0, suggested - existing);
    const coveragePct = suggested > 0 ? Math.min(100, Math.round((existing / suggested) * 100)) : 0;
    return { income, existing, loans, suggested, gap, coveragePct };
  }, [annualIncome, existingCover, obligations]);

  const openWhatsapp = () => {
    let message = '';
    if (tab === 'SIP') {
      message = `Hi Dhairya, I ran the SIP calculator on Insure & Invest app: ${formatINR(sipResult.monthly)}/mo for ${sipResult.years} yrs at ${sipResult.rate}% (${sipResult.stepUp}% step-up) -> est. ${formatCompactINR(sipResult.totalValue)}.`;
    } else if (tab === 'GOAL') {
      message = `Hi Dhairya, I want to reach ${formatCompactINR(goalResult.target)} in ${goalResult.years} yrs at ${goalResult.rate}% (required SIP ${formatINR(Math.round(goalResult.requiredSip))}/mo).`;
    } else if (tab === 'LUMPSUM') {
      message = `Hi Dhairya, I'm planning a lumpsum investment of ${formatCompactINR(lumpResult.principal)} for ${lumpResult.years} yrs at ${lumpResult.rate}% (est. ${formatCompactINR(lumpResult.totalValue)}).`;
    } else {
      message = `Hi Dhairya, my Life Cover check suggests ${formatCompactINR(coverResult.suggested)} cover (existing ${formatCompactINR(coverResult.existing)}, gap ${formatCompactINR(coverResult.gap)}).`;
    }
    Linking.openURL(buildWhatsappUrl(message));
  };

  let primaryLabel = '';
  let primaryValue = '';
  let leftBarLabel = '';
  let leftBarValue = '';
  let rightBarLabel = '';
  let rightBarValue = '';
  let leftPct = 50;

  if (tab === 'SIP') {
    primaryLabel = 'Estimated value';
    primaryValue = formatINR(Math.round(sipResult.totalValue));
    leftPct = Math.round((sipResult.totalInvested / Math.max(1, sipResult.totalValue)) * 100);
    leftBarLabel = `Invested (${leftPct}%)`;
    leftBarValue = formatCompactINR(sipResult.totalInvested);
    rightBarLabel = `Est. returns (${100 - leftPct}%)`;
    rightBarValue = `+${formatCompactINR(sipResult.returns)}`;
  } else if (tab === 'GOAL') {
    primaryLabel = 'Required monthly SIP';
    primaryValue = `${formatINR(Math.round(goalResult.requiredSip))} / mo`;
    leftPct = Math.round((goalResult.totalInvested / Math.max(1, goalResult.target)) * 100);
    leftBarLabel = `Invested (${leftPct}%)`;
    leftBarValue = formatCompactINR(goalResult.totalInvested);
    rightBarLabel = `Est. returns (${100 - leftPct}%)`;
    rightBarValue = `+${formatCompactINR(goalResult.returns)}`;
  } else if (tab === 'LUMPSUM') {
    primaryLabel = 'Estimated value';
    primaryValue = formatINR(Math.round(lumpResult.totalValue));
    leftPct = Math.round((lumpResult.principal / Math.max(1, lumpResult.totalValue)) * 100);
    leftBarLabel = `Invested (${leftPct}%)`;
    leftBarValue = formatCompactINR(lumpResult.principal);
    rightBarLabel = `Est. returns (${100 - leftPct}%)`;
    rightBarValue = `+${formatCompactINR(lumpResult.returns)}`;
  } else {
    primaryLabel = 'Suggested life cover (12× + loans)';
    primaryValue = formatINR(Math.round(coverResult.suggested));
    leftPct = coverResult.coveragePct;
    leftBarLabel = `Existing cover (${leftPct}%)`;
    leftBarValue = formatCompactINR(coverResult.existing);
    rightBarLabel = 'Protection gap';
    rightBarValue = formatCompactINR(coverResult.gap);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="Plan"
        subtitle="SIP, goal, lumpsum & life cover calculators"
      />

      <View style={styles.segmentWrap}>
        <View style={styles.segmentInner}>
          {TABS.map((t) => {
            const active = t.key === tab;
            return (
              <Pressable
                key={t.key}
                onPress={() => setTab(t.key)}
                style={[styles.segmentBtn, active && styles.segmentBtnActive]}>
                <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.inner}>
          {/* Result Card */}
          <View style={styles.resultCard}>
            <Text style={styles.resultLabel}>{primaryLabel}</Text>
            <Text style={styles.resultAmount}>{primaryValue}</Text>

            <View style={styles.barTrack}>
              <View style={[styles.barInvested, { width: `${Math.max(4, leftPct)}%` }]} />
              <View
                style={[
                  tab === 'LIFE_COVER' ? styles.barGap : styles.barReturns,
                  { width: `${Math.max(0, 100 - leftPct)}%` },
                ]}
              />
            </View>

            <View style={styles.resultLegendRow}>
              <View style={styles.legendCol}>
                <View style={styles.legendDotRow}>
                  <View style={[styles.dot, { backgroundColor: Brand.blue }]} />
                  <Text style={styles.legendLabel}>{leftBarLabel}</Text>
                </View>
                <Text style={styles.legendValue}>{leftBarValue}</Text>
              </View>
              <View style={[styles.legendCol, styles.legendColRight]}>
                <View style={styles.legendDotRow}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: tab === 'LIFE_COVER' ? Brand.warning : Brand.green },
                    ]}
                  />
                  <Text style={styles.legendLabel}>{rightBarLabel}</Text>
                </View>
                <Text
                  style={[
                    styles.legendValue,
                    { color: tab === 'LIFE_COVER' ? Brand.warning : Brand.greenDark },
                  ]}>
                  {rightBarValue}
                </Text>
              </View>
            </View>

            {tab === 'LIFE_COVER' ? (
              <Text style={styles.guidanceText}>
                Your current policies cover {coverResult.coveragePct}% of the illustrative 12×
                income benchmark. Consider pairing term life cover with a health super top-up.
              </Text>
            ) : null}
          </View>

          {/* Inputs */}
          <View style={styles.inputsCard}>
            {tab === 'SIP' && (
              <>
                <CalcInputRow
                  label="Monthly investment"
                  value={sipMonthly}
                  onChange={setSipMonthly}
                  suffix="₹"
                  presets={[
                    { label: '₹5,000', value: 5000 },
                    { label: '₹10,000', value: 10000 },
                    { label: '₹25,000', value: 25000 },
                    { label: '₹50,000', value: 50000 },
                  ]}
                />
                <CalcInputRow
                  label="Expected return (p.a.)"
                  value={sipRate}
                  onChange={setSipRate}
                  suffix="%"
                  presets={[
                    { label: '8%', value: 8 },
                    { label: '10%', value: 10 },
                    { label: '12%', value: 12 },
                    { label: '15%', value: 15 },
                  ]}
                />
                <CalcInputRow
                  label="Time period"
                  value={sipYears}
                  onChange={setSipYears}
                  suffix="yrs"
                  presets={[
                    { label: '5 yrs', value: 5 },
                    { label: '10 yrs', value: 10 },
                    { label: '15 yrs', value: 15 },
                    { label: '25 yrs', value: 25 },
                  ]}
                />
                <CalcInputRow
                  label="Annual step-up"
                  value={sipStepUp}
                  onChange={setSipStepUp}
                  suffix="%"
                  presets={[
                    { label: '0%', value: 0 },
                    { label: '+5%', value: 5 },
                    { label: '+10%', value: 10 },
                    { label: '+15%', value: 15 },
                  ]}
                />
              </>
            )}

            {tab === 'GOAL' && (
              <>
                <CalcInputRow
                  label="Target goal amount"
                  value={goalTarget}
                  onChange={setGoalTarget}
                  suffix="₹"
                  presets={[
                    { label: '₹10L', value: 1000000 },
                    { label: '₹25L', value: 2500000 },
                    { label: '₹50L', value: 5000000 },
                    { label: '₹1 Cr', value: 10000000 },
                  ]}
                />
                <CalcInputRow
                  label="Years to goal"
                  value={goalYears}
                  onChange={setGoalYears}
                  suffix="yrs"
                  presets={[
                    { label: '5 yrs', value: 5 },
                    { label: '10 yrs', value: 10 },
                    { label: '15 yrs', value: 15 },
                    { label: '20 yrs', value: 20 },
                  ]}
                />
                <CalcInputRow
                  label="Expected return (p.a.)"
                  value={goalRate}
                  onChange={setGoalRate}
                  suffix="%"
                  presets={[
                    { label: '8%', value: 8 },
                    { label: '10%', value: 10 },
                    { label: '12%', value: 12 },
                    { label: '14%', value: 14 },
                  ]}
                />
              </>
            )}

            {tab === 'LUMPSUM' && (
              <>
                <CalcInputRow
                  label="One-time investment"
                  value={lumpAmount}
                  onChange={setLumpAmount}
                  suffix="₹"
                  presets={[
                    { label: '₹1L', value: 100000 },
                    { label: '₹5L', value: 500000 },
                    { label: '₹10L', value: 1000000 },
                    { label: '₹25L', value: 2500000 },
                  ]}
                />
                <CalcInputRow
                  label="Expected return (p.a.)"
                  value={lumpRate}
                  onChange={setLumpRate}
                  suffix="%"
                  presets={[
                    { label: '8%', value: 8 },
                    { label: '10%', value: 10 },
                    { label: '12%', value: 12 },
                    { label: '15%', value: 15 },
                  ]}
                />
                <CalcInputRow
                  label="Time period"
                  value={lumpYears}
                  onChange={setLumpYears}
                  suffix="yrs"
                  presets={[
                    { label: '5 yrs', value: 5 },
                    { label: '10 yrs', value: 10 },
                    { label: '15 yrs', value: 15 },
                    { label: '20 yrs', value: 20 },
                  ]}
                />
              </>
            )}

            {tab === 'LIFE_COVER' && (
              <>
                <CalcInputRow
                  label="Annual family income"
                  value={annualIncome}
                  onChange={setAnnualIncome}
                  suffix="₹"
                  presets={[
                    { label: '₹6L', value: 600000 },
                    { label: '₹12L', value: 1200000 },
                    { label: '₹24L', value: 2400000 },
                    { label: '₹50L', value: 5000000 },
                  ]}
                />
                <CalcInputRow
                  label="Existing life cover"
                  value={existingCover}
                  onChange={setExistingCover}
                  suffix="₹"
                  presets={[
                    { label: 'None', value: 0 },
                    { label: '₹10L', value: 1000000 },
                    { label: '₹50L', value: 5000000 },
                    { label: '₹1 Cr', value: 10000000 },
                  ]}
                />
                <CalcInputRow
                  label="Loans & obligations"
                  value={obligations}
                  onChange={setObligations}
                  suffix="₹"
                  presets={[
                    { label: 'None', value: 0 },
                    { label: '₹10L', value: 1000000 },
                    { label: '₹25L', value: 2500000 },
                    { label: '₹50L', value: 5000000 },
                  ]}
                />
              </>
            )}
          </View>

          <PrimaryButton
            title="Discuss plan on WhatsApp"
            onPress={openWhatsapp}
            tone="green"
          />

          <Text style={styles.disclaimer}>
            Illustrative figures only. Mutual fund returns are subject to market risks and are not
            guaranteed.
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
  segmentWrap: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.border,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  segmentInner: {
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: Radius.sm + 2,
    padding: 3,
    gap: 2,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: Radius.sm,
  },
  segmentBtnActive: {
    backgroundColor: '#FFFFFF',
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.textMuted,
  },
  segmentTextActive: {
    color: Brand.blue,
  },
  scrollContent: {
    backgroundColor: '#F7F9FC',
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
  },
  inner: {
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
    gap: 16,
  },
  resultCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 18,
  },
  resultLabel: {
    fontSize: 13,
    color: theme.textMuted,
    fontWeight: '500',
  },
  resultAmount: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.text,
    marginTop: 4,
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E5EAF0',
    flexDirection: 'row',
    overflow: 'hidden',
    marginTop: 16,
    marginBottom: 14,
  },
  barInvested: {
    height: 8,
    backgroundColor: Brand.blue,
  },
  barReturns: {
    height: 8,
    backgroundColor: Brand.green,
  },
  barGap: {
    height: 8,
    backgroundColor: '#F59E0B',
  },
  resultLegendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  legendCol: {
    gap: 3,
  },
  legendColRight: {
    alignItems: 'flex-end',
  },
  legendDotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    fontSize: 12,
    color: theme.textMuted,
  },
  legendValue: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.text,
    fontVariant: ['tabular-nums'],
  },
  guidanceText: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.border,
    fontSize: 12,
    lineHeight: 18,
    color: theme.textSecondary,
  },
  inputsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 16,
    gap: 18,
  },
  inputGroup: {
    gap: 10,
  },
  inputHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.text,
    flex: 1,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: Radius.sm,
    backgroundColor: '#F7F9FC',
    paddingHorizontal: 10,
    minWidth: 112,
    height: 40,
  },
  inputNum: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: Brand.blue,
    textAlign: 'right',
    paddingVertical: 6,
    fontVariant: ['tabular-nums'],
  },
  inputSuffix: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.textMuted,
    marginLeft: 4,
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
  disclaimer: {
    fontSize: 11,
    lineHeight: 16,
    color: theme.textMuted,
    textAlign: 'center',
    paddingHorizontal: 12,
  },
});
