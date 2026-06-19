import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, Wallet, Plus } from '../../src/components/SmoothIcons';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import IconCircle from '../../src/components/IconCircle';
import { RADIUS, SPACE, FONT } from '../../src/theme';
import { Budget, Category, Transaction, getBudgets, getCategories, getSettings, getTransactions, Settings } from '../../src/storage';
import { abbreviateMoney, formatMoney, isSameMonth, monthKey, monthLabel, shiftMonth } from '../../src/utils';
import { useTheme } from '../../src/ThemeContext';

export default function BudgetsScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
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
          <Text style={[styles.title, { color: colors.primary, flex: 1 }]}>Budgets</Text>
          <TouchableOpacity testID="add-budget-category-btn" onPress={() => router.push({ pathname: '/category-edit', params: { defaultType: 'expense' } })} style={styles.addBtn}>
            <Plus size={22} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={{ paddingHorizontal: SPACE.lg, marginBottom: SPACE.md, alignItems: 'center' }}>
          <GlassCard radius={RADIUS.pill} intensity={60} style={{ padding: 6 }}>
            <View style={styles.monthRow}>
              <TouchableOpacity testID="bud-prev" onPress={() => setMonth(shiftMonth(month, -1))} style={[styles.iconBtn, { backgroundColor: colors.keyAction }]}>
                <ChevronLeft size={18} color={colors.primary} />
              </TouchableOpacity>
              <Text style={[styles.monthText, { color: colors.text }]}>{monthLabel(month)}</Text>
              <TouchableOpacity testID="bud-next" onPress={() => setMonth(shiftMonth(month, 1))} style={[styles.iconBtn, { backgroundColor: colors.keyAction }]}>
                <ChevronRight size={18} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </GlassCard>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 160, paddingHorizontal: SPACE.lg }} showsVerticalScrollIndicator={false}>
          <GlassCard style={styles.summary} radius={RADIUS.xl} strong>
            <Text style={[styles.sumLabel, { color: colors.textDim }]}>Monthly budget</Text>
            <Text style={[styles.sumVal, { color: colors.primary }]} numberOfLines={1} adjustsFontSizeToFit>{abbreviateMoney(sym, totalBudget)}</Text>
            <View style={styles.sumRow}>
              <Text style={[styles.spentLabel, { color: colors.textMuted }]}>Spent</Text>
              <Text style={[styles.spentVal, { color: totalSpent > totalBudget ? colors.red : colors.green }]}>
                {formatMoney(sym, totalSpent)}
              </Text>
            </View>
            {totalBudget > 0 && (
              <View style={[styles.barBg, { backgroundColor: colors.glassBorder }]}>
                <View style={[styles.barFill, { width: `${Math.min(100, (totalSpent / totalBudget) * 100)}%`, backgroundColor: totalSpent > totalBudget ? colors.red : colors.green }]} />
              </View>
            )}
          </GlassCard>

          {expenseCats.length === 0 ? (
            <GlassCard style={styles.empty} radius={RADIUS.xl}>
              <Wallet size={48} color={colors.textDim} strokeWidth={1} style={{ marginBottom: 16 }} />
              <Text style={[styles.emptyT, { color: colors.text }]}>No expense categories</Text>
              <Text style={[styles.emptyS, { color: colors.textMuted }]}>Add categories first to set budgets.</Text>
            </GlassCard>
          ) : (
            <View style={{ marginTop: SPACE.lg }}>
              <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>Category Budgets</Text>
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
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}
                      activeOpacity={0.85}
                    >
                      <IconCircle iconKey={c.iconKey} size={44} bg={colors.keyAction} iconSize={20} />
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                          <Text style={[styles.rowName, { color: colors.text }]}>{c.name}</Text>
                          {b ? (
                            <Text style={[styles.rowAmount, { color: over ? colors.red : colors.text }]}>
                              {formatMoney(sym, spent)} / {formatMoney(sym, b.amount)}
                            </Text>
                          ) : (
                            <Text style={[styles.setBtn, { color: colors.primary }]}>Set budget</Text>
                          )}
                        </View>
                        {b && (
                          <View style={[styles.barBgSmall, { backgroundColor: colors.glassBorder }]}>
                            <View style={[styles.barFillSmall, { width: `${Math.max(pct, 2)}%`, backgroundColor: over ? colors.red : colors.green }]} />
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACE.lg, paddingTop: 12, paddingBottom: 16 },
  addBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  title: { fontSize: 22, ...FONT.headingBold },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6, paddingVertical: 6, minWidth: 200 },
  monthText: { fontSize: 15, ...FONT.semibold, paddingHorizontal: 16 },
  iconBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 16 },
  summary: { padding: SPACE.lg, marginTop: SPACE.xs },
  sumLabel: { fontSize: 11, ...FONT.bold, letterSpacing: 1.2, textTransform: 'uppercase' },
  sumVal: { fontSize: 30, ...FONT.monoBold, marginTop: 8, letterSpacing: -1 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16, alignItems: 'center' },
  spentLabel: { fontSize: 12, ...FONT.semibold },
  spentVal: { fontSize: 14, ...FONT.monoSemibold },
  barBg: { height: 8, borderRadius: 4, marginTop: 10, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: 4 },
  sectionTitle: { fontSize: 12, letterSpacing: 1.2, ...FONT.bold, textTransform: 'uppercase', marginBottom: 12, marginLeft: 4 },
  empty: { padding: SPACE.xxl, marginTop: SPACE.lg, alignItems: 'center' },
  emptyT: { fontSize: 18, ...FONT.headingBold, textAlign: 'center' },
  emptyS: { marginTop: 6, textAlign: 'center', fontSize: 14, ...FONT.body },
  row: { padding: SPACE.sm, marginBottom: 10 },
  rowName: { fontSize: 15, ...FONT.semibold },
  rowAmount: { fontSize: 14, ...FONT.monoSemibold },
  setBtn: { fontSize: 14, ...FONT.bold },
  barBgSmall: { height: 6, borderRadius: 3, marginTop: 8, overflow: 'hidden' },
  barFillSmall: { height: 6, borderRadius: 3 },
});
