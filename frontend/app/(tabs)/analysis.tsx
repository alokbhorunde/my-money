import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { ArrowLeft, ChevronLeft, ChevronRight, ChevronDown, PieChart as PieChartIcon, TrendingDown, TrendingUp, SlidersHorizontal, Wallet, Calendar } from '../../src/components/SmoothIcons';
import { PieChart, BarChart, LineChart } from 'react-native-gifted-charts';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import IconCircle from '../../src/components/IconCircle';
import { RADIUS, SPACE, FONT } from '../../src/theme';
import { Account, Category, Transaction, getAccounts, getCategories, getSettings, getTransactions, Settings } from '../../src/storage';
import { formatMoney, isSameMonth, monthLabel, shiftMonth } from '../../src/utils';
import { useTheme } from '../../src/ThemeContext';

const SW = Dimensions.get('window').width;
const CHART_W = SW - SPACE.lg * 2 - SPACE.md * 2 - 16;

// Chart slice palettes drawn from the Ink+Lime category hues (§2).
const DARK_EXP_COLORS = ['#FF7A66', '#62B6FF', '#F5C451', '#9B8CFF', '#CDF348', '#5E9B80', '#86868C', '#C4816F'];
const LIGHT_EXP_COLORS = ['#E0654C', '#2F86D6', '#D9961E', '#7C5CE6', '#7A9B1A', '#4D8A6E', '#9A9AA0', '#B37060'];
const DARK_INC_COLORS = ['#CDF348', '#62B6FF', '#9B8CFF', '#F5C451', '#FF7A66', '#5E9B80', '#86868C', '#72B890'];
const LIGHT_INC_COLORS = ['#7A9B1A', '#2F86D6', '#7C5CE6', '#D9961E', '#E0654C', '#4D8A6E', '#9A9AA0', '#62A880'];

type Section = 'overview' | 'flow' | 'calendar' | 'accounts';

export default function AnalysisScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [month, setMonth] = useState(new Date());
  const [tab, setTab] = useState<'expense' | 'income'>('expense');
  const [section, setSection] = useState<Section>('overview');
  const [tx, setTx] = useState<Transaction[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [accs, setAccs] = useState<Account[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);

  const load = useCallback(async () => {
    const [t, c, a, s] = await Promise.all([getTransactions(), getCategories(), getAccounts(), getSettings()]);
    setTx(t); setCats(c); setAccs(a); setSettings(s);
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const sym = settings?.currencySymbol ?? '$';
  const sliceColors = tab === 'income'
    ? (isDark ? DARK_INC_COLORS : LIGHT_INC_COLORS)
    : (isDark ? DARK_EXP_COLORS : LIGHT_EXP_COLORS);
  const monthTx = useMemo(() => tx.filter(t => isSameMonth(t.date, month)), [tx, month]);

  const totals = useMemo(() => {
    let inc = 0, exp = 0;
    for (const t of monthTx) { if (t.type === 'income') inc += t.amount; else if (t.type === 'expense') exp += t.amount; }
    return { inc, exp, total: inc - exp };
  }, [monthTx]);

  // Category breakdown
  const breakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of monthTx) { if (t.type !== tab) continue; map.set(t.categoryId || 'x', (map.get(t.categoryId || 'x') || 0) + t.amount); }
    return Array.from(map.entries()).map(([id, amount]) => {
      const c = cats.find(x => x.id === id);
      return { id, name: c?.name || 'Other', iconKey: c?.iconKey || 'circle', amount };
    }).sort((a, b) => b.amount - a.amount);
  }, [monthTx, tab, cats]);
  const catTotal = breakdown.reduce((a, b) => a + b.amount, 0);

  // Daily flow data
  const dailyFlow = useMemo(() => {
    const y = month.getFullYear(), m = month.getMonth();
    const days = new Date(y, m + 1, 0).getDate();
    const arr: { value: number; label: string; dataPointText?: string }[] = [];
    for (let d = 1; d <= days; d++) {
      const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      let sum = 0;
      for (const t of monthTx) { if (t.date.startsWith(key) && t.type === tab) sum += t.amount; }
      arr.push({ value: sum, label: d % 7 === 1 ? `${d}` : '' });
    }
    return arr;
  }, [monthTx, month, tab]);

  // Calendar heatmap
  const calData = useMemo(() => {
    const y = month.getFullYear(), m = month.getMonth();
    const days = new Date(y, m + 1, 0).getDate();
    const firstDay = new Date(y, m, 1).getDay();
    const map = new Map<number, number>();
    let maxVal = 0;
    for (const t of monthTx) {
      if (t.type !== tab) continue;
      const d = new Date(t.date).getDate();
      map.set(d, (map.get(d) || 0) + t.amount);
      if ((map.get(d) || 0) > maxVal) maxVal = map.get(d) || 0;
    }
    return { days, firstDay, map, maxVal };
  }, [monthTx, month, tab]);

  // Account analysis
  const accData = useMemo(() => {
    return accs.map(a => {
      let exp = 0, inc = 0;
      for (const t of monthTx) {
        if (t.accountId === a.id) { if (t.type === 'expense') exp += t.amount; else if (t.type === 'income') inc += t.amount; }
      }
      return { ...a, exp, inc };
    });
  }, [monthTx, accs]);

  const sections: { key: Section; label: string; shortLabel: string; Icon: any }[] = [
    { key: 'overview', label: `${tab === 'expense' ? 'EXPENSE' : 'INCOME'} OVERVIEW`, shortLabel: 'Overview', Icon: PieChartIcon },
    { key: 'flow', label: `${tab === 'expense' ? 'EXPENSE' : 'INCOME'} FLOW`, shortLabel: 'Flow', Icon: tab === 'expense' ? TrendingDown : TrendingUp },
    { key: 'calendar', label: 'CALENDAR', shortLabel: 'Calendar', Icon: Calendar },
    { key: 'accounts', label: 'ACCOUNT ANALYSIS', shortLabel: 'Accounts', Icon: Wallet },
  ];

  const flowColor = tab === 'expense' ? colors.red : colors.income;
  const maxFlow = Math.max(...dailyFlow.map(d => d.value), 1);

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
            <ArrowLeft size={22} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[s.title, { color: colors.primary }]}>Analysis</Text>
        </View>

        <View style={{ paddingHorizontal: SPACE.lg, marginBottom: SPACE.sm, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <GlassCard radius={RADIUS.pill} intensity={60} style={{ padding: 6, flex: 1 }}>
            <View style={s.monthRow}>
              <TouchableOpacity onPress={() => setMonth(shiftMonth(month, -1))} style={[s.iconBtn, { backgroundColor: colors.keyAction }]}><ChevronLeft size={18} color={colors.primary} /></TouchableOpacity>
              <Text style={[s.monthText, { color: colors.text }]}>{monthLabel(month)}</Text>
              <TouchableOpacity onPress={() => setMonth(shiftMonth(month, 1))} style={[s.iconBtn, { backgroundColor: colors.keyAction }]}><ChevronRight size={18} color={colors.primary} /></TouchableOpacity>
            </View>
          </GlassCard>
          <TouchableOpacity onPress={() => router.push('/budgets')} style={[s.filterBtn, { backgroundColor: colors.keyAction, borderColor: colors.glassBorder }]} activeOpacity={0.8}>
            <Wallet size={18} color={colors.primary} />
          </TouchableOpacity>
        </View>



        <ScrollView contentContainerStyle={{ paddingBottom: 160, paddingHorizontal: SPACE.lg }} showsVerticalScrollIndicator={false}>
          {/* Section picker - 2x2 Grid of Cards */}
          <View style={s.gridContainer}>
            {sections.map(sec => {
              const active = section === sec.key;
              const IconComponent = sec.Icon;
              return (
                <TouchableOpacity
                  key={sec.key}
                  onPress={() => setSection(sec.key)}
                  activeOpacity={0.85}
                  style={{ width: '48.5%' }}
                >
                  <GlassCard
                    style={[
                      s.secCard,
                      active ? { borderColor: colors.green + '40', backgroundColor: colors.keyAction } : {}
                    ]}
                    radius={RADIUS.lg}
                    intensity={active ? 85 : 45}
                  >
                    <IconComponent size={20} color={active ? colors.green : colors.textDim} />
                    <Text style={[s.secCardText, { color: active ? colors.text : colors.textMuted }]}>
                      {sec.shortLabel}
                    </Text>
                  </GlassCard>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Expense/Income toggle */}
          {section !== 'accounts' && (
            <GlassCard style={s.tabsCard} radius={RADIUS.pill}>
              <View style={s.tabsRow}>
                {(['expense', 'income'] as const).map(k => (
                  <TouchableOpacity key={k} onPress={() => setTab(k)} style={[s.tabBtn, tab === k ? { backgroundColor: colors.keyAction } : {}]} activeOpacity={0.85}>
                    <Text style={[s.tabText, { color: tab === k ? colors.primary : colors.textMuted }]}>{k === 'expense' ? 'Expense' : 'Income'}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </GlassCard>
          )}

          {/* ============ OVERVIEW ============ */}
          {section === 'overview' && (
            <>
              <GlassCard style={s.chartCard} radius={RADIUS.xl} strong>
                {breakdown.length === 0 ? (
                  <View style={{ alignItems: 'center', padding: SPACE.xxl }}>
                    <PieChartIcon size={48} color={colors.textDim} strokeWidth={1} style={{ marginBottom: 16 }} />
                    <Text style={[s.emptyT, { color: colors.text }]}>No {tab} data</Text>
                    <Text style={[s.emptyS, { color: colors.textMuted }]}>Add {tab} transactions to see analytics.</Text>
                  </View>
                ) : (
                  <View style={{ alignItems: 'center', paddingVertical: 16 }}>
                    <PieChart
                      data={breakdown.slice(0, 8).map((b, i) => ({ value: b.amount, color: sliceColors[i % sliceColors.length] }))}
                      donut radius={80} innerRadius={58}
                      innerCircleColor={'transparent'}
                      centerLabelComponent={() => (
                        <View style={{ alignItems: 'center' }}>
                          <Text style={[s.centerVal, { color: colors.text }]}>{formatMoney(sym, catTotal)}</Text>
                        </View>
                      )}
                    />
                    {/* Legend */}
                    <View style={s.legend}>
                      {breakdown.slice(0, 8).map((b, i) => (
                        <View key={b.id} style={s.legendItem}>
                          <View style={[s.legendDot, { backgroundColor: sliceColors[i % sliceColors.length] }]} />
                          <Text style={[s.legendText, { color: colors.textMuted }]} numberOfLines={1}>{b.name}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                )}
              </GlassCard>
              {breakdown.map((b, i) => {
                const pct = catTotal > 0 ? (b.amount / catTotal) * 100 : 0;
                const c = sliceColors[i % sliceColors.length];
                return (
                  <GlassCard key={b.id} style={s.bRow} radius={RADIUS.lg}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                      <IconCircle iconKey={b.iconKey} size={40} color={c} bg={`${c}15`} iconSize={18} />
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                          <Text style={[s.bName, { color: colors.text }]}>{b.name}</Text>
                          <Text style={[s.bAmount, { color: colors.text }]}>{formatMoney(sym, b.amount)}</Text>
                        </View>
                        <View style={[s.barBg, { backgroundColor: colors.glassBorder }]}>
                          <View style={[s.barFill, { width: `${Math.max(pct, 4)}%`, backgroundColor: c }]} />
                        </View>
                        <Text style={[s.bPct, { color: colors.textDim }]}>{pct.toFixed(1)}%</Text>
                      </View>
                    </View>
                  </GlassCard>
                );
              })}
            </>
          )}

          {/* ============ FLOW ============ */}
          {section === 'flow' && (
            <GlassCard style={s.chartCard} radius={RADIUS.xl} strong>
              {catTotal === 0 ? (
                <View style={{ alignItems: 'center', padding: SPACE.xxl }}>
                  {tab === 'expense' ? <TrendingDown size={48} color={colors.textDim} strokeWidth={1} /> : <TrendingUp size={48} color={colors.textDim} strokeWidth={1} />}
                  <Text style={[s.emptyT, { color: colors.text, marginTop: 16 }]}>No {tab} flow</Text>
                  <Text style={[s.emptyS, { color: colors.textMuted }]}>Add transactions to see daily flow.</Text>
                </View>
              ) : (
                <View style={{ paddingTop: 12 }}>
                  <Text style={[s.flowTitle, { color: colors.textMuted }]}>{tab === 'expense' ? 'Daily Spending' : 'Daily Income'}</Text>
                  <LineChart
                    data={dailyFlow}
                    width={CHART_W - 40}
                    height={180}
                    spacing={(CHART_W - 40) / Math.max(dailyFlow.length - 1, 1)}
                    color={flowColor}
                    thickness={2}
                    startFillColor={flowColor}
                    endFillColor={flowColor + '10'}
                    areaChart
                    curved
                    hideDataPoints={dailyFlow.length > 15}
                    dataPointsColor={flowColor}
                    dataPointsRadius={3}
                    yAxisColor={'transparent'}
                    xAxisColor={colors.glassBorder}
                    yAxisTextStyle={{ color: colors.textDim, fontSize: 10, ...FONT.body }}
                    xAxisLabelTextStyle={{ color: colors.textDim, fontSize: 9, ...FONT.body }}
                    noOfSections={4}
                    rulesColor={colors.glassBorder}
                    rulesType="dashed"
                    yAxisLabelPrefix={sym}
                    formatYLabel={(v: string) => { const n = Number(v); return n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(Math.round(n)); }}
                  />
                </View>
              )}
            </GlassCard>
          )}

          {/* ============ CALENDAR ============ */}
          {section === 'calendar' && (
            <GlassCard style={{ padding: SPACE.md }} radius={RADIUS.xl} strong>
              <Text style={[s.calTitle, { color: colors.text }]}>{monthLabel(month)}</Text>
              <View style={s.calWeekRow}>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                  <Text key={d} style={[s.calWeekDay, { color: colors.textMuted }]}>{d}</Text>
                ))}
              </View>
              <View style={s.calGrid}>
                {Array.from({ length: calData.firstDay }).map((_, i) => <View key={`e${i}`} style={s.calCell} />)}
                {Array.from({ length: calData.days }).map((_, i) => {
                  const day = i + 1;
                  const val = calData.map.get(day) || 0;
                  const intensity = calData.maxVal > 0 ? Math.min(val / calData.maxVal, 1) : 0;
                  const dotColor = tab === 'expense' ? colors.red : colors.income;
                  return (
                    <View key={day} style={s.calCell}>
                      <Text style={[s.calDay, { color: colors.textDim }]}>{day}</Text>
                      {val > 0 ? (
                        <View style={[s.calDot, { backgroundColor: dotColor, opacity: 0.3 + intensity * 0.7 }]} />
                      ) : (
                        <View style={[s.calDot, { backgroundColor: colors.glassBorder }]} />
                      )}
                      {val > 0 && val === calData.maxVal && (
                        <Text style={[s.calAmt, { color: dotColor }]} numberOfLines={1}>
                          {val >= 1000 ? `-${(val / 1000).toFixed(1)}k` : `-${Math.round(val)}`}
                        </Text>
                      )}
                    </View>
                  );
                })}
              </View>
            </GlassCard>
          )}

          {/* ============ ACCOUNTS ============ */}
          {section === 'accounts' && (
            <>
              <GlassCard style={s.chartCard} radius={RADIUS.xl} strong>
                {accData.every(a => a.exp === 0 && a.inc === 0) ? (
                  <View style={{ alignItems: 'center', padding: SPACE.xxl }}>
                    <PieChartIcon size={48} color={colors.textDim} strokeWidth={1} style={{ marginBottom: 16 }} />
                    <Text style={[s.emptyT, { color: colors.text }]}>No account data</Text>
                    <Text style={[s.emptyS, { color: colors.textMuted }]}>Add transactions to see account analysis.</Text>
                  </View>
                ) : (
                  <View style={{ paddingTop: 12 }}>
                    <View style={s.barLegend}>
                      <View style={s.legendItem}><View style={[s.legendDot, { backgroundColor: colors.red }]} /><Text style={[s.legendText, { color: colors.textMuted }]}>Expense</Text></View>
                      <View style={s.legendItem}><View style={[s.legendDot, { backgroundColor: colors.income }]} /><Text style={[s.legendText, { color: colors.textMuted }]}>Income</Text></View>
                    </View>
                    <BarChart
                      data={accData.flatMap(a => [
                        { value: a.exp, frontColor: colors.red, label: a.name.slice(0, 6), spacing: 2 },
                        { value: a.inc, frontColor: colors.income, label: '', spacing: 20 },
                      ])}
                      width={CHART_W - 30}
                      height={180}
                      barWidth={20}
                      noOfSections={4}
                      yAxisColor={'transparent'}
                      xAxisColor={colors.glassBorder}
                      yAxisTextStyle={{ color: colors.textDim, fontSize: 10, ...FONT.body }}
                      xAxisLabelTextStyle={{ color: colors.textDim, fontSize: 10, ...FONT.body }}
                      rulesColor={colors.glassBorder}
                      rulesType="dashed"
                      barBorderRadius={4}
                      yAxisLabelPrefix={sym}
                      formatYLabel={(v: string) => { const n = Number(v); return n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(Math.round(n)); }}
                    />
                  </View>
                )}
              </GlassCard>
              {accData.map(a => (
                <GlassCard key={a.id} style={s.bRow} radius={RADIUS.lg}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <IconCircle iconKey={a.iconKey} size={40} color={colors.primary} bg={colors.keyAction} iconSize={18} />
                    <View style={{ flex: 1 }}>
                      <Text style={[s.bName, { color: colors.text }]}>{a.name}</Text>
                      <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                        <Text style={[s.accSub, { color: colors.textDim }]}>This period:</Text>
                        <Text style={[s.accVal, { color: colors.red }]}>{formatMoney(sym, a.exp)}</Text>
                        <Text style={[s.accVal, { color: colors.income }]}>{formatMoney(sym, a.inc)}</Text>
                      </View>
                    </View>
                  </View>
                </GlassCard>
              ))}
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </GlassBackground>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: SPACE.lg, paddingTop: 12, paddingBottom: 16 },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  title: { fontSize: 22, ...FONT.headingBold },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6, paddingVertical: 6, minWidth: 200 },
  monthText: { fontSize: 15, ...FONT.semibold, paddingHorizontal: 16 },
  iconBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 16 },
  filterBtn: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: 28, borderWidth: 1 },
  // Summary
  summaryCard: { marginHorizontal: SPACE.lg, padding: SPACE.md, marginBottom: SPACE.md },
  summaryRow: { flexDirection: 'row', alignItems: 'center' },
  summaryCol: { flex: 1, alignItems: 'center', paddingHorizontal: 4 },
  sumLabel: { fontSize: 11, ...FONT.bold, letterSpacing: 1.2 },
  sumVal: { fontSize: 15, ...FONT.monoBold, marginTop: 6 },
  divider: { width: 1, height: 40, marginHorizontal: 4 },
  // Sections Grid
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
    marginBottom: SPACE.md,
  },
  secCard: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  secCardText: {
    fontSize: 12,
    ...FONT.semibold,
    textAlign: 'center',
  },
  // Tabs
  tabsCard: { padding: 4, marginBottom: SPACE.md },
  tabsRow: { flexDirection: 'row' },
  tabBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 9999 },
  tabText: { fontSize: 13, ...FONT.semibold },
  // Chart
  chartCard: { padding: SPACE.md, marginBottom: SPACE.md, alignItems: 'center' },
  centerLabel: { fontSize: 12, ...FONT.semibold, letterSpacing: 0.5, textTransform: 'uppercase' },
  centerVal: { fontSize: 16, ...FONT.monoBold, marginTop: 2 },
  emptyT: { fontSize: 18, ...FONT.headingBold },
  emptyS: { marginTop: 6, textAlign: 'center', fontSize: 14, ...FONT.body },
  // Legend
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 16 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, ...FONT.semibold },
  barLegend: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginBottom: 10 },
  // Breakdown
  bRow: { padding: SPACE.sm, marginBottom: 10 },
  bName: { fontSize: 14, ...FONT.semibold },
  bAmount: { fontSize: 14, ...FONT.monoSemibold },
  barBg: { height: 6, borderRadius: 3, marginTop: 8, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
  bPct: { fontSize: 12, ...FONT.semibold, marginTop: 6 },
  // Flow
  flowTitle: { fontSize: 12, ...FONT.bold, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12, textAlign: 'center' },
  // Calendar
  calTitle: { fontSize: 15, ...FONT.headingBold, marginBottom: 10 },
  calWeekRow: { flexDirection: 'row', marginBottom: 6 },
  calWeekDay: { flex: 1, textAlign: 'center', fontSize: 11, ...FONT.bold },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  calCell: { width: `${100 / 7}%` as any, alignItems: 'center', paddingVertical: 6, minHeight: 44 },
  calDay: { fontSize: 12, ...FONT.semibold },
  calDot: { width: 6, height: 6, borderRadius: 3, marginTop: 3 },
  calAmt: { fontSize: 9, ...FONT.bold, marginTop: 1 },
  // Account
  accSub: { fontSize: 12, ...FONT.body },
  accVal: { fontSize: 12, ...FONT.monoSemibold },
});
