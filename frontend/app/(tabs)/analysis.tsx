import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react-native';
import { PieChart } from 'react-native-gifted-charts';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import IconCircle from '../../src/components/IconCircle';
import { COLORS, RADIUS, SPACE } from '../../src/theme';
import { Category, Transaction, getCategories, getSettings, getTransactions, Settings } from '../../src/storage';
import { formatMoney, isSameMonth, monthLabel, shiftMonth } from '../../src/utils';
import { getInsights } from '../../src/api';

const SLICE_COLORS = ['#FF8B6E', '#EFE8A5', '#7BE089', '#A6A180', '#F5BE82', '#C7B991', '#9CC8A6', '#D9A18A'];

export default function AnalysisScreen() {
  const [month, setMonth] = useState(new Date());
  const [tab, setTab] = useState<'expense' | 'income'>('expense');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [insights, setInsights] = useState<{ summary: string; tips: string[] } | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  const load = useCallback(async () => {
    const [t, c, s] = await Promise.all([getTransactions(), getCategories(), getSettings()]);
    setTransactions(t); setCategories(c); setSettings(s);
  }, []);
  useFocusEffect(useCallback(() => { load(); setInsights(null); }, [load]));

  const sym = settings?.currencySymbol ?? '$';
  const monthTx = useMemo(() => transactions.filter((t) => isSameMonth(t.date, month)), [transactions, month]);

  const breakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of monthTx) {
      if (t.type !== tab) continue;
      const key = t.categoryId || 'unknown';
      map.set(key, (map.get(key) || 0) + t.amount);
    }
    const arr = Array.from(map.entries()).map(([id, amount]) => {
      const cat = categories.find((c) => c.id === id);
      return { id, name: cat?.name || 'Other', iconKey: cat?.iconKey || 'circle', amount };
    });
    arr.sort((a, b) => b.amount - a.amount);
    return arr;
  }, [monthTx, tab, categories]);

  const total = breakdown.reduce((acc, b) => acc + b.amount, 0);

  const pie = useMemo(() => breakdown.slice(0, 8).map((b, i) => ({ value: b.amount, color: SLICE_COLORS[i % SLICE_COLORS.length] })), [breakdown]);

  async function fetchInsights() {
    if (!settings) return;
    setLoadingInsights(true);
    try {
      const expTotal = monthTx.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0);
      const incTotal = monthTx.filter((t) => t.type === 'income').reduce((a, t) => a + t.amount, 0);
      const top = breakdown.slice(0, 5).map((b) => ({ name: b.name, amount: b.amount }));
      const r = await getInsights({
        month_label: monthLabel(month),
        currency: settings.currency,
        expense_total: expTotal,
        income_total: incTotal,
        top_expense_categories: top,
        transaction_count: monthTx.length,
      });
      setInsights(r);
    } catch (e) {
      setInsights({ summary: 'Could not load insights right now.', tips: [] });
    } finally {
      setLoadingInsights(false);
    }
  }

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Analysis</Text>
        </View>

        <GlassCard style={styles.monthBar} radius={RADIUS.pill}>
          <View style={styles.monthRow}>
            <TouchableOpacity testID="ana-prev" onPress={() => setMonth(shiftMonth(month, -1))} style={styles.iconBtn}>
              <ChevronLeft size={20} color={COLORS.cream} />
            </TouchableOpacity>
            <Text style={styles.monthText}>{monthLabel(month)}</Text>
            <TouchableOpacity testID="ana-next" onPress={() => setMonth(shiftMonth(month, 1))} style={styles.iconBtn}>
              <ChevronRight size={20} color={COLORS.cream} />
            </TouchableOpacity>
          </View>
        </GlassCard>

        <ScrollView contentContainerStyle={{ paddingBottom: 140, paddingHorizontal: SPACE.lg }}>
          <GlassCard style={styles.tabsCard} radius={RADIUS.pill}>
            <View style={styles.tabsRow}>
              {(['expense', 'income'] as const).map((k) => (
                <TouchableOpacity
                  key={k}
                  testID={`ana-tab-${k}`}
                  onPress={() => setTab(k)}
                  style={[styles.tabBtn, tab === k && styles.tabBtnActive]}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.tabText, tab === k && styles.tabTextActive]}>{k === 'expense' ? 'Expense' : 'Income'}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </GlassCard>

          <GlassCard style={styles.chartCard} radius={RADIUS.xl}>
            {breakdown.length === 0 ? (
              <View style={{ alignItems: 'center', padding: 20 }}>
                <Text style={styles.emptyT}>No {tab} data</Text>
                <Text style={styles.emptyS}>Add some {tab} transactions to see analytics.</Text>
              </View>
            ) : (
              <View style={{ alignItems: 'center', paddingVertical: 12 }}>
                <PieChart
                  data={pie}
                  donut
                  radius={110}
                  innerRadius={75}
                  innerCircleColor={'rgba(63,62,59,0.6)'}
                  centerLabelComponent={() => (
                    <View style={{ alignItems: 'center' }}>
                      <Text style={styles.centerLabel}>{tab === 'expense' ? 'Spent' : 'Earned'}</Text>
                      <Text style={styles.centerVal}>{formatMoney(sym, total)}</Text>
                    </View>
                  )}
                />
              </View>
            )}
          </GlassCard>

          {/* Insights */}
          <GlassCard style={styles.insightCard} radius={RADIUS.xl}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Sparkles size={18} color={COLORS.cream} />
              <Text style={styles.insightTitle}>Smart Insights</Text>
            </View>
            {loadingInsights ? (
              <ActivityIndicator color={COLORS.cream} />
            ) : insights ? (
              <View>
                <Text style={styles.insightSummary}>{insights.summary}</Text>
                {insights.tips.map((t, i) => (
                  <View key={i} style={styles.tipRow}>
                    <View style={styles.tipDot} />
                    <Text style={styles.tipText}>{t}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <TouchableOpacity testID="get-insights" onPress={fetchInsights} style={styles.aiBtn} activeOpacity={0.85}>
                <Text style={styles.aiBtnText}>Get AI insights</Text>
              </TouchableOpacity>
            )}
          </GlassCard>

          {/* Breakdown list */}
          {breakdown.map((b, i) => {
            const pct = total > 0 ? (b.amount / total) * 100 : 0;
            return (
              <GlassCard key={b.id} style={styles.bRow} radius={RADIUS.lg}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <IconCircle iconKey={b.iconKey} size={40} color={SLICE_COLORS[i % SLICE_COLORS.length]} bg={`${SLICE_COLORS[i % SLICE_COLORS.length]}22`} />
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <Text style={styles.bName}>{b.name}</Text>
                      <Text style={styles.bAmount}>{formatMoney(sym, b.amount)}</Text>
                    </View>
                    <View style={styles.barBg}>
                      <View style={[styles.barFill, { width: `${Math.max(pct, 4)}%`, backgroundColor: SLICE_COLORS[i % SLICE_COLORS.length] }]} />
                    </View>
                    <Text style={styles.bPct}>{pct.toFixed(1)}%</Text>
                  </View>
                </View>
              </GlassCard>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: SPACE.lg, paddingTop: 6, paddingBottom: SPACE.xs },
  title: { color: COLORS.cream, fontSize: 24, fontWeight: '700' },
  monthBar: { marginHorizontal: SPACE.lg, marginVertical: SPACE.sm, padding: 4 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 10 },
  monthText: { color: COLORS.text, fontSize: 16, fontWeight: '600' },
  iconBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 16 },
  tabsCard: { padding: 4, marginBottom: SPACE.md },
  tabsRow: { flexDirection: 'row' },
  tabBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 9999 },
  tabBtnActive: { backgroundColor: 'rgba(239,232,165,0.18)' },
  tabText: { color: COLORS.textMuted, fontSize: 14, fontWeight: '600' },
  tabTextActive: { color: COLORS.cream },
  chartCard: { padding: SPACE.md, marginBottom: SPACE.md, alignItems: 'center' },
  centerLabel: { color: COLORS.textMuted, fontSize: 12 },
  centerVal: { color: COLORS.text, fontSize: 18, fontWeight: '700', marginTop: 4 },
  emptyT: { color: COLORS.text, fontSize: 16, fontWeight: '600' },
  emptyS: { color: COLORS.textMuted, marginTop: 6, textAlign: 'center' },
  insightCard: { padding: SPACE.md, marginBottom: SPACE.md },
  insightTitle: { color: COLORS.cream, fontSize: 15, fontWeight: '700' },
  insightSummary: { color: COLORS.text, fontSize: 14, lineHeight: 20 },
  tipRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  tipDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.cream, marginTop: 7 },
  tipText: { color: COLORS.textMuted, fontSize: 13, flex: 1, lineHeight: 19 },
  aiBtn: { backgroundColor: 'rgba(239,232,165,0.18)', borderRadius: 9999, paddingVertical: 10, paddingHorizontal: 18, alignSelf: 'flex-start' },
  aiBtnText: { color: COLORS.cream, fontWeight: '700' },
  bRow: { padding: SPACE.sm, marginBottom: 10 },
  bName: { color: COLORS.text, fontSize: 14, fontWeight: '600' },
  bAmount: { color: COLORS.text, fontSize: 14, fontWeight: '700' },
  barBg: { height: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 3, marginTop: 8, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
  bPct: { color: COLORS.textDim, fontSize: 11, marginTop: 6 },
});
