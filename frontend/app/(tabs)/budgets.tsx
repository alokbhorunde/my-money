import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { Wallet, Plus, ChevronLeft } from '../../src/components/SmoothIcons';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import IconCircle from '../../src/components/IconCircle';
import { RADIUS, SPACE, FONT, categoryHue } from '../../src/theme';
import { Budget, Category, Transaction, getBudgets, getCategories, getSettings, getTransactions, Settings } from '../../src/storage';
import { formatMoney, isSameMonth, monthKey } from '../../src/utils';
import { useTheme } from '../../src/ThemeContext';

export default function BudgetsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [month] = useState(new Date());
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
  const totalPct = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
  const totalLeft = totalBudget - totalSpent;
  const monShort = month.toLocaleString(undefined, { month: 'short' }).toUpperCase();
  const pctColor = totalPct > 100 ? colors.red : totalPct >= 80 ? colors.amber : colors.green;

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity testID="budget-back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/records'))} style={styles.backBtn}>
            <ChevronLeft size={26} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text, flex: 1 }]}>Budgets</Text>
          <TouchableOpacity testID="add-budget-category-btn" onPress={() => router.push({ pathname: '/category-edit', params: { defaultType: 'expense' } })} style={[styles.addBtn, { backgroundColor: colors.keyAction }]}>
            <Plus size={20} color={colors.accent} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 160, paddingHorizontal: SPACE.lg }} showsVerticalScrollIndicator={false}>
          {/* Monthly budget hero */}
          <GlassCard style={styles.hero} radius={RADIUS.screen} strong>
            <View style={styles.heroTop}>
              <View>
                <Text style={[styles.heroLabel, { color: colors.textMuted }]}>MONTHLY BUDGET · {monShort}</Text>
                <Text style={[styles.heroVal, { color: colors.text }]} numberOfLines={1} adjustsFontSizeToFit>{formatMoney(sym, totalBudget, false, true)}</Text>
              </View>
              {totalBudget > 0 && (
                <View style={[styles.pctBadge, { backgroundColor: `${pctColor}22` }]}>
                  <Text style={[styles.pctText, { color: pctColor }]}>{totalPct}%</Text>
                </View>
              )}
            </View>
            <View style={[styles.barBg, { backgroundColor: colors.glassBorder }]}>
              <LinearGradient
                colors={totalPct > 100 ? [colors.red, colors.red] : [colors.accentFill, colors.amber]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={[styles.barFill, { width: `${Math.min(100, totalPct)}%` }]}
              />
            </View>
            <View style={styles.heroFoot}>
              <Text style={[styles.footSpent, { color: colors.textMuted }]}>Spent {formatMoney(sym, totalSpent, false, true)}</Text>
              <Text style={[styles.footLeft, { color: totalLeft >= 0 ? colors.accent : colors.red }]}>
                {totalLeft >= 0 ? `${formatMoney(sym, totalLeft, false, true)} left` : `${formatMoney(sym, Math.abs(totalLeft), false, true)} over`}
              </Text>
            </View>
          </GlassCard>

          {expenseCats.length === 0 ? (
            <GlassCard style={styles.empty} radius={RADIUS.screen}>
              <Wallet size={48} color={colors.textDim} strokeWidth={1} style={{ marginBottom: 16 }} />
              <Text style={[styles.emptyT, { color: colors.text }]}>No expense categories</Text>
              <Text style={[styles.emptyS, { color: colors.textMuted }]}>Add categories first to set budgets.</Text>
            </GlassCard>
          ) : (
            <View style={{ marginTop: SPACE.xl }}>
              <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>CATEGORY BUDGETS</Text>
              <View style={{ gap: 12 }}>
                {expenseCats.map((c) => {
                  const b = monthBudgets.find((x) => x.categoryId === c.id);
                  const spent = spentByCat.get(c.id) || 0;
                  const pct = b ? Math.min(100, (spent / b.amount) * 100) : 0;
                  const ratio = b ? spent / b.amount : 0;
                  const hue = categoryHue(colors, c.iconKey);
                  const barColor = ratio >= 0.9 ? colors.red : colors.accentFill;

                  if (!b) {
                    return (
                      <TouchableOpacity
                        key={c.id}
                        testID={`budget-row-${c.id}`}
                        onPress={() => router.push({ pathname: '/budget-edit', params: { categoryId: c.id, month: mKey, current: '0' } })}
                        activeOpacity={0.85}
                        style={[styles.unsetRow, { borderColor: colors.glassBorder }]}
                      >
                        <IconCircle iconKey={c.iconKey} size={34} color={hue} bg={`${hue}29`} iconSize={17} />
                        <Text style={[styles.rowName, { flex: 1, color: colors.text }]}>{c.name}</Text>
                        <Text style={[styles.setBtn, { color: colors.accent }]}>Set budget +</Text>
                      </TouchableOpacity>
                    );
                  }

                  return (
                    <TouchableOpacity
                      key={c.id}
                      testID={`budget-row-${c.id}`}
                      onPress={() => router.push({ pathname: '/budget-edit', params: { categoryId: c.id, month: mKey, current: String(b.amount || 0) } })}
                      activeOpacity={0.85}
                    >
                      <GlassCard style={styles.row} radius={RADIUS.lg}>
                        <View style={styles.rowTop}>
                          <IconCircle iconKey={c.iconKey} size={34} color={hue} bg={`${hue}29`} iconSize={17} />
                          <Text style={[styles.rowName, { flex: 1, color: colors.text }]}>{c.name}</Text>
                          <Text style={[styles.rowAmount, { color: colors.textMuted }]}>
                            {formatMoney(sym, spent, false, true)} <Text style={{ color: colors.textDim }}>/ {formatMoney(sym, b.amount, false, true).replace(sym, '')}</Text>
                          </Text>
                        </View>
                        <View style={[styles.barBgSmall, { backgroundColor: colors.glassBorder }]}>
                          <View style={[styles.barFillSmall, { width: `${Math.max(pct, 2)}%`, backgroundColor: barColor }]} />
                        </View>
                      </GlassCard>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: SPACE.lg, paddingTop: 12, paddingBottom: 16 },
  backBtn: { width: 32, height: 40, alignItems: 'flex-start', justifyContent: 'center' },
  addBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 13 },
  title: { fontSize: 24, ...FONT.headingBold, letterSpacing: -0.4 },
  // Hero
  hero: { padding: SPACE.lg, marginTop: SPACE.xs },
  heroTop: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 16 },
  heroLabel: { fontSize: 11, ...FONT.monoSemibold, letterSpacing: 1, marginBottom: 8 },
  heroVal: { fontSize: 34, ...FONT.monoBold, letterSpacing: -1 },
  pctBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 9 },
  pctText: { fontSize: 13, ...FONT.monoSemibold },
  barBg: { height: 10, borderRadius: 6, overflow: 'hidden', marginBottom: 12 },
  barFill: { height: 10, borderRadius: 6 },
  heroFoot: { flexDirection: 'row', justifyContent: 'space-between' },
  footSpent: { fontSize: 13, ...FONT.mono },
  footLeft: { fontSize: 13, ...FONT.monoSemibold },
  // Section
  sectionTitle: { fontSize: 11, ...FONT.monoSemibold, letterSpacing: 1, marginBottom: 14, marginLeft: 2 },
  // Rows
  row: { padding: 15 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 11 },
  rowName: { fontSize: 15, ...FONT.semibold },
  rowAmount: { fontSize: 13, ...FONT.mono },
  barBgSmall: { height: 7, borderRadius: 5, overflow: 'hidden' },
  barFillSmall: { height: 7, borderRadius: 5 },
  unsetRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 15, borderRadius: RADIUS.lg, borderWidth: 1.5, borderStyle: 'dashed' },
  setBtn: { fontSize: 13, ...FONT.bold },
  // Empty
  empty: { padding: SPACE.xxl, marginTop: SPACE.lg, alignItems: 'center' },
  emptyT: { fontSize: 18, ...FONT.headingBold, textAlign: 'center' },
  emptyS: { marginTop: 6, textAlign: 'center', fontSize: 14, ...FONT.body },
});
