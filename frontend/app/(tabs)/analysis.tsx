import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronLeft, PieChart as PieChartIcon, TrendingDown, TrendingUp, Wallet, Plus } from '../../src/components/SmoothIcons';
import { PieChart, LineChart } from 'react-native-gifted-charts';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import IconCircle from '../../src/components/IconCircle';
import { RADIUS, SPACE, FONT } from '../../src/theme';
import { Account, Category, Transaction, getAccounts, getCategories, getSettings, getTransactions, Settings } from '../../src/storage';
import { formatMoney, abbreviateMoney, isSameMonth, monthLabel } from '../../src/utils';
import { useTheme } from '../../src/ThemeContext';

const SW = Dimensions.get('window').width;
const CHART_W = SW - SPACE.lg * 2 - SPACE.md * 2 - 16;

// Chart slice palettes drawn from the Ink+Lime category hues (§2).
const DARK_EXP_COLORS = ['#FF7A66', '#62B6FF', '#F5C451', '#9B8CFF', '#CDF348', '#5E9B80', '#86868C', '#C4816F'];
const LIGHT_EXP_COLORS = ['#E0654C', '#2F86D6', '#D9961E', '#7C5CE6', '#7A9B1A', '#4D8A6E', '#9A9AA0', '#B37060'];
const DARK_INC_COLORS = ['#CDF348', '#62B6FF', '#9B8CFF', '#F5C451', '#FF7A66', '#5E9B80', '#86868C', '#72B890'];
const LIGHT_INC_COLORS = ['#7A9B1A', '#2F86D6', '#7C5CE6', '#D9961E', '#E0654C', '#4D8A6E', '#9A9AA0', '#62A880'];

type Section = 'overview' | 'flow' | 'calendar' | 'accounts';

const TABS: { key: Section; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'flow', label: 'Flow' },
  { key: 'calendar', label: 'Calendar' },
  { key: 'accounts', label: 'Accounts' },
];

// Account icon-chip hue (mirrors the mockup: bank = blue, cash = lime).
function accountHue(c: any, iconKey?: string): string {
  switch (iconKey) {
    case 'bank':
    case 'building':
    case 'landmark': return c.catBills;
    case 'cash':
    case 'wallet':
    case 'banknote': return c.accent;
    case 'card':
    case 'credit-card': return c.catShopping;
    default: return c.catBills;
  }
}

export default function AnalysisScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [month] = useState(new Date());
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
    const arr: { value: number; label: string }[] = [];
    for (let d = 1; d <= days; d++) {
      const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      let sum = 0;
      for (const t of monthTx) { if (t.date.startsWith(key) && t.type === tab) sum += t.amount; }
      arr.push({ value: sum, label: (d === 1 || (d - 1) % 7 === 0) ? `${d}` : '' });
    }
    return arr;
  }, [monthTx, month, tab]);

  const flowStats = useMemo(() => {
    const vals = dailyFlow.map(d => d.value);
    const highest = Math.max(...vals, 0);
    const noSpend = vals.filter(v => v === 0).length;
    const avg = vals.length > 0 ? catTotal / vals.length : 0;
    return { highest, noSpend, avg };
  }, [dailyFlow, catTotal]);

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
  const todayDate = new Date();
  const isCurrentMonth = todayDate.getFullYear() === month.getFullYear() && todayDate.getMonth() === month.getMonth();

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
  const accMax = Math.max(...accData.flatMap(a => [a.exp, a.inc]), 1);

  const flowColor = tab === 'expense' ? colors.red : colors.income;
  const compact = (n: number) => (n >= 1000 ? (n / 1000).toFixed(1) + 'k' : String(Math.round(n)));
  const goAdd = () => router.push({ pathname: '/add-transaction', params: { type: tab } });

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={s.header}>
          <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
            <ChevronLeft size={26} color={colors.text} />
          </TouchableOpacity>
          <Text style={[s.title, { color: colors.text }]}>Analysis</Text>
        </View>

        {/* Tab strip */}
        <View style={s.tabStrip}>
          {TABS.map(t => {
            const active = section === t.key;
            return (
              <TouchableOpacity
                key={t.key}
                onPress={() => setSection(t.key)}
                activeOpacity={0.85}
                style={[s.tabPill, { backgroundColor: active ? colors.accentFill : colors.keyAction }]}
              >
                <Text numberOfLines={1} style={[s.tabPillText, { color: active ? colors.accentOn : colors.textMuted, ...(active ? FONT.bold : FONT.semibold) }]}>{t.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 160, paddingHorizontal: SPACE.lg }} showsVerticalScrollIndicator={false}>
          {/* Expense/Income segmented — only on Overview & Flow */}
          {(section === 'overview' || section === 'flow') && (
            <View style={[s.segmented, { backgroundColor: colors.keyBg }]}>
              {(['expense', 'income'] as const).map(k => (
                <TouchableOpacity key={k} onPress={() => setTab(k)} style={[s.segBtn, tab === k ? { backgroundColor: colors.accentFill } : {}]} activeOpacity={0.85}>
                  <Text style={[s.segText, { color: tab === k ? colors.accentOn : colors.textMuted, ...(tab === k ? FONT.bold : FONT.semibold) }]}>{k === 'expense' ? 'Expense' : 'Income'}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* ============ OVERVIEW ============ */}
          {section === 'overview' && (
            breakdown.length === 0 ? (
              <EmptyState Icon={PieChartIcon} title={`No ${tab} data`} sub={`Add an ${tab} transaction to see your category breakdown.`} ctaLabel={`Add ${tab}`} onCta={goAdd} colors={colors} />
            ) : (
              <>
                <GlassCard style={s.donutCard} radius={RADIUS.screen} strong>
                  <View style={{ width: 130, height: 130 }}>
                    <PieChart
                      data={breakdown.slice(0, 8).map((b, i) => ({ value: b.amount, color: sliceColors[i % sliceColors.length] }))}
                      donut radius={65} innerRadius={46}
                      innerCircleColor={isDark ? '#0e0e10' : '#ffffff'}
                      centerLabelComponent={() => (
                        <View style={{ alignItems: 'center' }}>
                          <Text style={[s.donutCap, { color: colors.textMuted }]}>TOTAL</Text>
                          <Text style={[s.donutVal, { color: colors.text }]}>{abbreviateMoney(sym, catTotal)}</Text>
                        </View>
                      )}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.topCap, { color: colors.textMuted }]}>TOP CATEGORY</Text>
                    <Text style={[s.topName, { color: colors.text }]} numberOfLines={1}>{breakdown[0].name}</Text>
                    <Text style={[s.topAmt, { color: sliceColors[0] }]}>{formatMoney(sym, breakdown[0].amount, false, true)} · {Math.round((breakdown[0].amount / catTotal) * 100)}%</Text>
                    <Text style={[s.topSub, { color: colors.textMuted }]}>Daily avg {formatMoney(sym, catTotal / new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate(), false, true)}</Text>
                  </View>
                </GlassCard>

                <GlassCard style={s.legendCard} radius={RADIUS.card} strong>
                  {breakdown.slice(0, 8).map((b, i) => {
                    const pct = catTotal > 0 ? Math.round((b.amount / catTotal) * 100) : 0;
                    const last = i === Math.min(breakdown.length, 8) - 1;
                    return (
                      <View key={b.id} style={[s.legendRow, !last && { borderBottomWidth: 1, borderBottomColor: colors.divider }]}>
                        <View style={[s.legendDot, { backgroundColor: sliceColors[i % sliceColors.length] }]} />
                        <Text style={[s.legendName, { color: colors.text }]} numberOfLines={1}>{b.name}</Text>
                        <Text style={[s.legendPct, { color: colors.textMuted }]}>{pct}%</Text>
                        <Text style={[s.legendAmt, { color: colors.text }]}>{formatMoney(sym, b.amount, false, true)}</Text>
                      </View>
                    );
                  })}
                </GlassCard>
              </>
            )
          )}

          {/* ============ FLOW ============ */}
          {section === 'flow' && (
            catTotal === 0 ? (
              <EmptyState
                Icon={tab === 'expense' ? TrendingDown : TrendingUp}
                title={tab === 'income' ? 'No income yet' : 'No spending yet'}
                sub={`Add an ${tab} transaction to see how money flows ${tab === 'income' ? 'in' : 'out'} across ${month.toLocaleString(undefined, { month: 'long' })}.`}
                ctaLabel={`Add ${tab}`}
                onCta={goAdd}
                colors={colors}
              />
            ) : (
              <>
                <GlassCard style={s.chartCard} radius={RADIUS.screen} strong>
                  <View style={s.flowHead}>
                    <Text style={[s.flowCap, { color: colors.textMuted }]}>{tab === 'expense' ? 'DAILY SPENDING' : 'DAILY INCOME'}</Text>
                    <Text style={[s.flowAvg, { color: colors.textMuted }]}>avg {formatMoney(sym, flowStats.avg, false, true)}/day</Text>
                  </View>
                  <LineChart
                    data={dailyFlow}
                    width={CHART_W - 40}
                    height={180}
                    spacing={(CHART_W - 40) / Math.max(dailyFlow.length - 1, 1)}
                    color={flowColor}
                    thickness={2.5}
                    startFillColor={flowColor}
                    endFillColor={flowColor + '10'}
                    startOpacity={0.18}
                    endOpacity={0}
                    areaChart
                    curved
                    hideDataPoints
                    yAxisColor={'transparent'}
                    xAxisColor={colors.glassBorder}
                    yAxisTextStyle={{ color: colors.textDim, fontSize: 10, ...FONT.mono }}
                    xAxisLabelTextStyle={{ color: colors.textDim, fontSize: 9, ...FONT.mono }}
                    noOfSections={4}
                    rulesColor={colors.glassBorder}
                    rulesType="dashed"
                    yAxisLabelPrefix={sym}
                    formatYLabel={(v: string) => compact(Number(v))}
                  />
                </GlassCard>
                <View style={s.tiles}>
                  <GlassCard style={s.tile} radius={RADIUS.card}>
                    <Text style={[s.tileCap, { color: colors.textMuted }]}>HIGHEST DAY</Text>
                    <Text style={[s.tileVal, { color: flowColor }]}>{formatMoney(sym, flowStats.highest, false, true)}</Text>
                  </GlassCard>
                  <GlassCard style={s.tile} radius={RADIUS.card}>
                    <Text style={[s.tileCap, { color: colors.textMuted }]}>NO-SPEND DAYS</Text>
                    <Text style={[s.tileVal, { color: colors.accent }]}>{flowStats.noSpend}</Text>
                  </GlassCard>
                </View>
              </>
            )
          )}

          {/* ============ CALENDAR ============ */}
          {section === 'calendar' && (
            <GlassCard style={{ padding: SPACE.md }} radius={RADIUS.screen} strong>
              <View style={s.calHead}>
                <Text style={[s.calTitle, { color: colors.text }]}>{monthLabel(month)}</Text>
                <Text style={[s.calTotal, { color: colors.textMuted }]}>spent {formatMoney(sym, catTotal, false, true)}</Text>
              </View>
              <View style={s.calWeekRow}>
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                  <Text key={i} style={[s.calWeekDay, { color: colors.textDim }]}>{d}</Text>
                ))}
              </View>
              <View style={s.calGrid}>
                {Array.from({ length: calData.firstDay }).map((_, i) => <View key={`e${i}`} style={s.calCell} />)}
                {Array.from({ length: calData.days }).map((_, i) => {
                  const day = i + 1;
                  const val = calData.map.get(day) || 0;
                  const intensity = calData.maxVal > 0 ? Math.min(val / calData.maxVal, 1) : 0;
                  const isToday = isCurrentMonth && day === todayDate.getDate();
                  const tint = colors.red;
                  return (
                    <View key={day} style={s.calCell}>
                      <View style={[
                        s.calBox,
                        isToday
                          ? { backgroundColor: colors.accentFill }
                          : val > 0
                            ? { backgroundColor: `${tint}${Math.round((0.10 + intensity * 0.20) * 255).toString(16).padStart(2, '0')}` }
                            : {},
                      ]}>
                        <Text style={[s.calDay, { color: isToday ? colors.accentOn : val > 0 ? colors.text : colors.textMuted }]}>{day}</Text>
                        {val > 0 && (
                          <Text style={[s.calAmt, { color: isToday ? colors.accentOn : tint }]} numberOfLines={1}>{compact(val)}</Text>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
              <View style={s.calLegend}>
                <Text style={[s.calLegendText, { color: colors.textDim }]}>less</Text>
                {[0.10, 0.18, 0.30].map((o, i) => (
                  <View key={i} style={[s.calLegendBox, { backgroundColor: `${colors.red}${Math.round(o * 255).toString(16).padStart(2, '0')}` }]} />
                ))}
                <Text style={[s.calLegendText, { color: colors.textDim }]}>more</Text>
              </View>
            </GlassCard>
          )}

          {/* ============ ACCOUNTS ============ */}
          {section === 'accounts' && (
            accData.every(a => a.exp === 0 && a.inc === 0) ? (
              <EmptyState Icon={Wallet} title="No account data" sub="Add a transaction to see how each account moves." ctaLabel="Add transaction" onCta={goAdd} colors={colors} />
            ) : (
              <>
                <GlassCard style={s.chartCard} radius={RADIUS.screen} strong>
                  <View style={s.accLegend}>
                    <View style={s.legItem}><View style={[s.legSquare, { backgroundColor: colors.red }]} /><Text style={[s.legLabel, { color: colors.textMuted }]}>Expense</Text></View>
                    <View style={s.legItem}><View style={[s.legSquare, { backgroundColor: colors.income }]} /><Text style={[s.legLabel, { color: colors.textMuted }]}>Income</Text></View>
                  </View>
                  <View style={[s.barChart, { borderBottomColor: colors.glassBorder }]}>
                    {accData.map(a => (
                      <View key={a.id} style={s.barGroupCol}>
                        <View style={s.barGroup}>
                          <View style={[s.barCol, { height: `${(a.exp / accMax) * 100}%`, backgroundColor: colors.red }]} />
                          <View style={[s.barCol, { height: `${(a.inc / accMax) * 100}%`, backgroundColor: a.inc > 0 ? colors.income : `${colors.income}4d` }]} />
                        </View>
                      </View>
                    ))}
                  </View>
                  <View style={s.barLabels}>
                    {accData.map(a => (
                      <Text key={a.id} style={[s.barLabel, { color: colors.text }]} numberOfLines={1}>{a.name}</Text>
                    ))}
                  </View>
                </GlassCard>
                <View style={{ gap: 12 }}>
                  {accData.map(a => {
                    const net = a.inc - a.exp;
                    const hue = accountHue(colors, a.iconKey);
                    return (
                      <GlassCard key={a.id} style={s.accRow} radius={RADIUS.lg}>
                        <IconCircle iconKey={a.iconKey} size={44} color={hue} bg={`${hue}29`} iconSize={21} />
                        <View style={{ flex: 1, minWidth: 0 }}>
                          <Text style={[s.accName, { color: colors.text }]} numberOfLines={1}>{a.name}</Text>
                          <View style={{ flexDirection: 'row', gap: 12, marginTop: 4 }}>
                            <Text style={[s.accVal, { color: colors.red }]}>−{compact(a.exp)}</Text>
                            <Text style={[s.accVal, { color: a.inc > 0 ? colors.income : colors.textDim }]}>+{compact(a.inc)}</Text>
                          </View>
                        </View>
                        <Text style={[s.accNet, { color: net >= 0 ? colors.income : colors.red }]}>{formatMoney(sym, net, true, true)}</Text>
                      </GlassCard>
                    );
                  })}
                </View>
              </>
            )
          )}
        </ScrollView>
      </SafeAreaView>
    </GlassBackground>
  );
}

function EmptyState({ Icon, title, sub, ctaLabel, onCta, colors }: { Icon: any; title: string; sub: string; ctaLabel?: string; onCta?: () => void; colors: any }) {
  return (
    <GlassCard style={s.emptyCard} radius={RADIUS.screen} strong>
      <View style={[s.emptyIcon, { backgroundColor: colors.limeDim }]}>
        <Icon size={40} color={colors.accent} strokeWidth={1.8} />
      </View>
      <Text style={[s.emptyT, { color: colors.text }]}>{title}</Text>
      <Text style={[s.emptyS, { color: colors.textMuted, marginBottom: ctaLabel ? 26 : 0 }]}>{sub}</Text>
      {ctaLabel && (
        <TouchableOpacity onPress={onCta} activeOpacity={0.9} style={[s.emptyCta, { backgroundColor: colors.accentFill }]}>
          <Plus size={18} color={colors.accentOn} />
          <Text style={[s.emptyCtaText, { color: colors.accentOn }]}>{ctaLabel}</Text>
        </TouchableOpacity>
      )}
    </GlassCard>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: SPACE.lg, paddingTop: 12, paddingBottom: 16 },
  backBtn: { width: 32, height: 40, alignItems: 'flex-start', justifyContent: 'center' },
  title: { fontSize: 24, ...FONT.headingBold, letterSpacing: -0.4 },
  // Tab strip — 4 equal pills, no scroll
  tabStrip: { flexDirection: 'row', gap: 7, paddingHorizontal: SPACE.lg, paddingBottom: 16 },
  tabPill: { flex: 1, paddingVertical: 9, paddingHorizontal: 4, borderRadius: RADIUS.chip, alignItems: 'center', justifyContent: 'center' },
  tabPillText: { fontSize: 13 },
  // Segmented
  segmented: { flexDirection: 'row', borderRadius: 16, padding: 5, marginBottom: 18 },
  segBtn: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12 },
  segText: { fontSize: 14 },
  // Overview donut
  donutCard: { flexDirection: 'row', alignItems: 'center', gap: 20, padding: SPACE.lg, marginBottom: 14 },
  donutCap: { fontSize: 10, ...FONT.mono },
  donutVal: { fontSize: 15, ...FONT.monoBold, marginTop: 2 },
  topCap: { fontSize: 11, ...FONT.mono, letterSpacing: 0.6 },
  topName: { fontSize: 20, ...FONT.headingBold, marginTop: 4 },
  topAmt: { fontSize: 13, ...FONT.monoSemibold, marginTop: 4 },
  topSub: { fontSize: 12, ...FONT.mono, marginTop: 10 },
  // Legend list
  legendCard: { paddingHorizontal: 18, paddingVertical: 2 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13 },
  legendDot: { width: 10, height: 10, borderRadius: 4 },
  legendName: { flex: 1, fontSize: 15, ...FONT.semibold },
  legendPct: { fontSize: 13, ...FONT.mono },
  legendAmt: { fontSize: 14, ...FONT.monoSemibold, width: 84, textAlign: 'right' },
  // Chart card
  chartCard: { padding: SPACE.md, marginBottom: 14 },
  flowHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, paddingHorizontal: 2 },
  flowCap: { fontSize: 11, ...FONT.monoSemibold, letterSpacing: 1 },
  flowAvg: { fontSize: 12, ...FONT.mono },
  // Tiles
  tiles: { flexDirection: 'row', gap: 14 },
  tile: { flex: 1, padding: SPACE.md },
  tileCap: { fontSize: 11, ...FONT.mono, letterSpacing: 0.6, marginBottom: 7 },
  tileVal: { fontSize: 17, ...FONT.monoBold },
  // Calendar
  calHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, paddingHorizontal: 4 },
  calTitle: { fontSize: 18, ...FONT.headingBold },
  calTotal: { fontSize: 12, ...FONT.monoSemibold },
  calWeekRow: { flexDirection: 'row', marginBottom: 6 },
  calWeekDay: { flex: 1, textAlign: 'center', fontSize: 10, ...FONT.bold },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  calCell: { width: `${100 / 7}%` as any, aspectRatio: 1, padding: 2 },
  calBox: { flex: 1, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  calDay: { fontSize: 13, ...FONT.mono },
  calAmt: { fontSize: 8, ...FONT.mono },
  calLegend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 8, marginTop: 14, paddingHorizontal: 4 },
  calLegendText: { fontSize: 10, ...FONT.mono },
  calLegendBox: { width: 12, height: 12, borderRadius: 4 },
  // Accounts bar chart
  accLegend: { flexDirection: 'row', gap: 18, marginBottom: 18, paddingHorizontal: 2 },
  legItem: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  legSquare: { width: 10, height: 10, borderRadius: 3 },
  legLabel: { fontSize: 12, ...FONT.semibold },
  barChart: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', height: 150, borderBottomWidth: 1 },
  barGroupCol: { flex: 1, alignItems: 'center' },
  barGroup: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 130 },
  barCol: { width: 26, borderTopLeftRadius: 6, borderTopRightRadius: 6, minHeight: 2 },
  barLabels: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 10 },
  barLabel: { flex: 1, textAlign: 'center', fontSize: 13, ...FONT.semibold },
  accRow: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: SPACE.md },
  accName: { fontSize: 15, ...FONT.semibold },
  accVal: { fontSize: 12, ...FONT.mono },
  accNet: { fontSize: 15, ...FONT.monoSemibold },
  // Empty
  emptyCard: { alignItems: 'center', padding: 30 },
  emptyIcon: { width: 84, height: 84, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  emptyT: { fontSize: 21, ...FONT.headingBold },
  emptyS: { marginTop: 10, textAlign: 'center', fontSize: 14, ...FONT.body, lineHeight: 21, maxWidth: 240 },
  emptyCta: { flexDirection: 'row', alignItems: 'center', gap: 9, borderRadius: 15, paddingVertical: 13, paddingHorizontal: 22 },
  emptyCtaText: { fontSize: 15, ...FONT.bold },
});
