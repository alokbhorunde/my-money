import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react-native';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import IconCircle from '../../src/components/IconCircle';
import { COLORS, RADIUS, SPACE } from '../../src/theme';
import { Budget, Category, Transaction, getBudgets, getCategories, getSettings, getTransactions, Settings } from '../../src/storage';
import { formatMoney, isSameMonth, monthKey, monthLabel, shiftMonth } from '../../src/utils';

export default function BudgetsScreen() {
  const router = useRouter();
  const [month, setMonth] = useState(new Date());
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);

  const load = useCallback(async () => {
    const [b, c, t, s] = await Promise.all([getBudgets(), getCategories(), getTransactions(), getSettings()]);
    setBudgets(b); setCategories(c); setTransactions(t); setSettings(s);
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const sym = settings?.currencySymbol ?? '$';
  const mKey = monthKey(month);
  const monthBudgets = useMemo(() => budgets.filter((b) => b.month === mKey), [budgets, mKey]);
  const expenseCats = useMemo(() => categories.filter((c) => c.type === 'expense'), [categories]);

  const spentByCat = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of transactions) {
      if (t.type !== 'expense') continue;
      if (!isSameMonth(t.date, month)) continue;
      if (!t.categoryId) continue;
      map.set(t.categoryId, (map.get(t.categoryId) || 0) + t.amount);
    }
    return map;
  }, [transactions, month]);

  const totalBudget = monthBudgets.reduce((a, b) => a + b.amount, 0);
  const totalSpent = monthBudgets.reduce((a, b) => a + (spentByCat.get(b.categoryId) || 0), 0);

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Budgets</Text>
        </View>

        <GlassCard style={styles.monthBar} radius={RADIUS.pill}>
          <View style={styles.monthRow}>
            <TouchableOpacity testID="bud-prev" onPress={() => setMonth(shiftMonth(month, -1))} style={styles.iconBtn}>
              <ChevronLeft size={20} color={COLORS.cream} />
            </TouchableOpacity>
            <Text style={styles.monthText}>{monthLabel(month)}</Text>
            <TouchableOpacity testID="bud-next" onPress={() => setMonth(shiftMonth(month, 1))} style={styles.iconBtn}>
              <ChevronRight size={20} color={COLORS.cream} />
            </TouchableOpacity>
          </View>
        </GlassCard>

        <ScrollView contentContainerStyle={{ paddingBottom: 140, paddingHorizontal: SPACE.lg }}>
          <GlassCard style={styles.summary} radius={RADIUS.xl}>
            <Text style={styles.sumLabel}>Monthly budget</Text>
            <Text style={styles.sumVal}>{formatMoney(sym, totalBudget)}</Text>
            <View style={styles.sumRow}>
              <Text style={styles.spentLabel}>Spent</Text>
              <Text style={[styles.spentVal, { color: totalSpent > totalBudget ? COLORS.red : COLORS.green }]}>
                {formatMoney(sym, totalSpent)}
              </Text>
            </View>
            {totalBudget > 0 && (
              <View style={styles.barBg}>
                <View style={[styles.barFill, { width: `${Math.min(100, (totalSpent / totalBudget) * 100)}%`, backgroundColor: totalSpent > totalBudget ? COLORS.red : COLORS.green }]} />
              </View>
            )}
          </GlassCard>

          {expenseCats.length === 0 ? (
            <GlassCard style={styles.empty} radius={RADIUS.xl}>
              <Text style={styles.emptyT}>No expense categories</Text>
              <Text style={styles.emptyS}>Add categories first to set budgets.</Text>
            </GlassCard>
          ) : (
            <View style={{ marginTop: SPACE.md }}>
              {expenseCats.map((c) => {
                const b = monthBudgets.find((x) => x.categoryId === c.id);
                const spent = spentByCat.get(c.id) || 0;
                const pct = b ? Math.min(100, (spent / b.amount) * 100) : 0;
                const over = b && spent > b.amount;
                return (
                  <GlassCard key={c.id} style={styles.row} radius={RADIUS.lg}>
                    <TouchableOpacity
                      testID={`budget-row-${c.id}`}
                      onPress={() => router.push({ pathname: '/budget-edit', params: { categoryId: c.id, month: mKey, current: String(b?.amount || 0) } })}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
                      activeOpacity={0.85}
                    >
                      <IconCircle iconKey={c.iconKey} size={42} />
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                          <Text style={styles.rowName}>{c.name}</Text>
                          {b ? (
                            <Text style={[styles.rowAmount, { color: over ? COLORS.red : COLORS.text }]}>
                              {formatMoney(sym, spent)} / {formatMoney(sym, b.amount)}
                            </Text>
                          ) : (
                            <Text style={styles.setBtn}>Set budget</Text>
                          )}
                        </View>
                        {b && (
                          <View style={styles.barBgSmall}>
                            <View style={[styles.barFillSmall, { width: `${Math.max(pct, 2)}%`, backgroundColor: over ? COLORS.red : COLORS.green }]} />
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>
                  </GlassCard>
                );
              })}
            </View>
          )}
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
  summary: { padding: SPACE.lg, marginTop: SPACE.xs },
  sumLabel: { color: COLORS.textDim, fontSize: 12, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' },
  sumVal: { color: COLORS.cream, fontSize: 30, fontWeight: '700', marginTop: 6 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  spentLabel: { color: COLORS.textMuted, fontSize: 13 },
  spentVal: { fontSize: 14, fontWeight: '700' },
  barBg: { height: 8, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 4, marginTop: 10, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
  empty: { padding: SPACE.xxl, marginTop: SPACE.lg, alignItems: 'center' },
  emptyT: { color: COLORS.text, fontSize: 16, fontWeight: '600' },
  emptyS: { color: COLORS.textMuted, marginTop: 6, textAlign: 'center' },
  row: { padding: SPACE.sm, marginBottom: 10 },
  rowName: { color: COLORS.text, fontSize: 15, fontWeight: '600' },
  rowAmount: { fontSize: 13, fontWeight: '700' },
  setBtn: { color: COLORS.cream, fontSize: 13, fontWeight: '700' },
  barBgSmall: { height: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 3, marginTop: 8, overflow: 'hidden' },
  barFillSmall: { height: 6, borderRadius: 3 },
});
