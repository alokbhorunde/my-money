import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Menu, Search, ChevronLeft, ChevronRight, Plus, Mic, ArrowDownRight, ArrowUpRight, ArrowLeftRight } from 'lucide-react-native';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import IconCircle from '../../src/components/IconCircle';
import { COLORS, RADIUS, SPACE } from '../../src/theme';
import { Account, Category, Transaction, getAccounts, getCategories, getSettings, getTransactions, Settings } from '../../src/storage';
import { dayLabel, formatMoney, isSameMonth, monthLabel, shiftMonth } from '../../src/utils';

export default function RecordsScreen() {
  const router = useRouter();
  const [month, setMonth] = useState(new Date());
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const [t, a, c, s] = await Promise.all([getTransactions(), getAccounts(), getCategories(), getSettings()]);
    setTransactions(t); setAccounts(a); setCategories(c); setSettings(s);
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const monthTx = useMemo(() => transactions.filter((t) => isSameMonth(t.date, month)), [transactions, month]);
  const totals = useMemo(() => {
    let inc = 0, exp = 0;
    for (const t of monthTx) {
      if (t.type === 'income') inc += t.amount;
      else if (t.type === 'expense') exp += t.amount;
    }
    return { inc, exp, total: inc - exp };
  }, [monthTx]);

  const grouped = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    const sorted = [...monthTx].sort((a, b) => +new Date(b.date) - +new Date(a.date));
    for (const t of sorted) {
      const key = t.date.slice(0, 10);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(t);
    }
    return Array.from(map.entries());
  }, [monthTx]);

  const sym = settings?.currencySymbol ?? '$';
  const accById = (id: string) => accounts.find((a) => a.id === id);
  const catById = (id?: string) => categories.find((c) => c.id === id);

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {/* Top nav */}
        <View style={styles.topNav}>
          <TouchableOpacity testID="open-drawer" onPress={() => router.push('/drawer')} style={styles.navBtn}>
            <Menu size={22} color={COLORS.cream} />
          </TouchableOpacity>
          <Text style={styles.brand}>MyMoney</Text>
          <TouchableOpacity testID="search-btn" onPress={() => {}} style={styles.navBtn}>
            <Search size={22} color={COLORS.cream} />
          </TouchableOpacity>
        </View>

        {/* Month navigator */}
        <GlassCard style={styles.monthBar} radius={RADIUS.pill} intensity={50}>
          <View style={styles.monthRow}>
            <TouchableOpacity testID="prev-month" onPress={() => setMonth(shiftMonth(month, -1))} style={styles.iconBtn}>
              <ChevronLeft size={20} color={COLORS.cream} />
            </TouchableOpacity>
            <Text style={styles.monthText}>{monthLabel(month)}</Text>
            <TouchableOpacity testID="next-month" onPress={() => setMonth(shiftMonth(month, 1))} style={styles.iconBtn}>
              <ChevronRight size={20} color={COLORS.cream} />
            </TouchableOpacity>
          </View>
        </GlassCard>

        <ScrollView
          contentContainerStyle={{ paddingBottom: 140, paddingHorizontal: SPACE.lg }}
          refreshControl={<RefreshControl tintColor={COLORS.cream} refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
        >
          {/* Summary card */}
          <GlassCard style={styles.summary} radius={RADIUS.xl}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryCol}>
                <Text style={styles.summaryLabel}>Expense</Text>
                <Text style={[styles.summaryVal, { color: COLORS.red }]} testID="sum-expense">
                  {formatMoney(sym, totals.exp)}
                </Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryCol}>
                <Text style={styles.summaryLabel}>Income</Text>
                <Text style={[styles.summaryVal, { color: COLORS.green }]} testID="sum-income">
                  {formatMoney(sym, totals.inc)}
                </Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryCol}>
                <Text style={styles.summaryLabel}>Total</Text>
                <Text style={[styles.summaryVal, { color: totals.total >= 0 ? COLORS.cream : COLORS.red }]} testID="sum-total">
                  {formatMoney(sym, totals.total, true)}
                </Text>
              </View>
            </View>
          </GlassCard>

          {/* Empty / List */}
          {grouped.length === 0 ? (
            <GlassCard style={styles.empty} radius={RADIUS.xl}>
              <Text style={styles.emptyTitle}>No transactions yet</Text>
              <Text style={styles.emptySub}>Tap the + button to add your first one.</Text>
            </GlassCard>
          ) : (
            grouped.map(([key, items]) => {
              const dateTotal = items.reduce((acc, t) => acc + (t.type === 'expense' ? -t.amount : t.type === 'income' ? t.amount : 0), 0);
              return (
                <View key={key} style={{ marginTop: SPACE.lg }}>
                  <View style={styles.dayHeader}>
                    <Text style={styles.dayLabel}>{dayLabel(items[0].date)}</Text>
                    <Text style={[styles.dayTotal, { color: dateTotal >= 0 ? COLORS.cream : COLORS.red }]}>
                      {formatMoney(sym, dateTotal, true)}
                    </Text>
                  </View>
                  <GlassCard style={styles.dayCard} radius={RADIUS.lg}>
                    {items.map((t, idx) => {
                      const cat = catById(t.categoryId);
                      const acc = accById(t.accountId);
                      const isExp = t.type === 'expense';
                      const isInc = t.type === 'income';
                      const ArrowI = isExp ? ArrowDownRight : isInc ? ArrowUpRight : ArrowLeftRight;
                      const color = isExp ? COLORS.red : isInc ? COLORS.green : COLORS.cream;
                      return (
                        <View key={t.id}>
                          <View style={styles.txRow} testID={`tx-row-${t.id}`}>
                            <IconCircle iconKey={cat?.iconKey || (isInc ? 'briefcase' : 'circle')} size={42} color={color} bg={`${color}1F`} />
                            <View style={{ flex: 1 }}>
                              <Text style={styles.txTitle}>{t.type === 'transfer' ? 'Transfer' : (cat?.name || 'Other')}</Text>
                              <Text style={styles.txSub}>
                                {acc?.name || 'Account'}{t.note ? ` · ${t.note}` : ''}
                              </Text>
                            </View>
                            <View style={{ alignItems: 'flex-end' }}>
                              <Text style={[styles.txAmount, { color }]}>{formatMoney(sym, t.amount, isInc)}</Text>
                              <ArrowI size={14} color={color} style={{ marginTop: 2 }} />
                            </View>
                          </View>
                          {idx < items.length - 1 && <View style={styles.txSep} />}
                        </View>
                      );
                    })}
                  </GlassCard>
                </View>
              );
            })
          )}
        </ScrollView>

        {/* FAB cluster */}
        <View style={styles.fabCluster} pointerEvents="box-none">
          <TouchableOpacity
            testID="voice-fab"
            onPress={() => router.push('/voice')}
            style={[styles.fabSmall]}
            activeOpacity={0.85}
          >
            <Mic size={20} color={COLORS.cream} />
          </TouchableOpacity>
          <TouchableOpacity
            testID="add-tx-fab"
            onPress={() => router.push('/add-transaction')}
            style={styles.fab}
            activeOpacity={0.9}
          >
            <Plus size={28} color="#3F3E3B" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  topNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACE.lg, paddingTop: 6, paddingBottom: 4 },
  navBtn: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 21 },
  brand: { color: COLORS.cream, fontSize: 20, fontWeight: '700', letterSpacing: 0.4 },
  monthBar: { marginHorizontal: SPACE.lg, marginTop: 4, marginBottom: SPACE.md, padding: 4 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 10 },
  monthText: { color: COLORS.text, fontSize: 16, fontWeight: '600' },
  iconBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 16 },
  summary: { padding: SPACE.lg },
  summaryRow: { flexDirection: 'row', alignItems: 'center' },
  summaryCol: { flex: 1, alignItems: 'center' },
  summaryLabel: { color: COLORS.textDim, fontSize: 11, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' },
  summaryVal: { fontSize: 18, fontWeight: '700', marginTop: 6 },
  summaryDivider: { width: 1, height: 36, backgroundColor: 'rgba(166,161,128,0.3)' },
  empty: { padding: SPACE.xxl, marginTop: SPACE.lg, alignItems: 'center' },
  emptyTitle: { color: COLORS.text, fontSize: 18, fontWeight: '600' },
  emptySub: { color: COLORS.textMuted, marginTop: 8, textAlign: 'center' },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 6, paddingBottom: 8 },
  dayLabel: { color: COLORS.textMuted, fontSize: 13, fontWeight: '600' },
  dayTotal: { fontSize: 13, fontWeight: '700' },
  dayCard: { padding: SPACE.sm },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8, paddingVertical: 12 },
  txTitle: { color: COLORS.text, fontSize: 15, fontWeight: '600' },
  txSub: { color: COLORS.textDim, fontSize: 12, marginTop: 2 },
  txAmount: { fontSize: 16, fontWeight: '700' },
  txSep: { height: 1, backgroundColor: 'rgba(166,161,128,0.16)', marginHorizontal: 8 },
  fabCluster: { position: 'absolute', right: 22, bottom: 96, alignItems: 'center', gap: 12 },
  fab: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.cream, alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.cream, shadowOpacity: 0.55, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 10,
  },
  fabSmall: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(63,62,59,0.85)', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(239,232,165,0.35)',
  },
});
