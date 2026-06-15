import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Menu, Search, ChevronLeft, ChevronRight, ArrowDownRight, ArrowUpRight, ArrowLeftRight, Sparkles, Receipt, Wallet } from '../../src/components/SmoothIcons';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import IconCircle from '../../src/components/IconCircle';
import TxDetailsModal from '../../src/components/TxDetailsModal';
import SpotlightTutorial, { shouldShowTutorial } from '../../src/components/SpotlightTutorial';
import { RADIUS, SPACE, FONT } from '../../src/theme';
import { Account, Category, Transaction, deleteTransaction, getAccounts, getCategories, getSettings, getTransactions, Settings } from '../../src/storage';
import { dayLabel, formatMoney, isSameMonth, monthLabel, shiftMonth } from '../../src/utils';
import { useTheme } from '../../src/ThemeContext';

export default function RecordsScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [month, setMonth] = useState(new Date());
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [showTutorial, setShowTutorial] = useState(false);

  const load = useCallback(async () => {
    const [t, a, c, s] = await Promise.all([getTransactions(), getAccounts(), getCategories(), getSettings()]);
    setTransactions(t); setAccounts(a); setCategories(c); setSettings(s);
  }, []);
  useFocusEffect(
    useCallback(() => {
      load();
      shouldShowTutorial().then((show) => {
        if (show) setShowTutorial(true);
      });
    }, [load])
  );

  async function handleDelete() {
    if (!selectedTx) return;
    await deleteTransaction(selectedTx.id);
    setSelectedTx(null);
    load();
  }

  function handleEdit() {
    if (!selectedTx) return;
    const id = selectedTx.id;
    setSelectedTx(null);
    router.push(`/add-transaction?id=${id}`);
  }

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
            <Menu size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.brand, { color: colors.primary }]}>Myfin</Text>
          <TouchableOpacity testID="search-btn" onPress={() => router.push('/search')} style={styles.navBtn}>
            <Search size={22} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Month navigator */}
        <View style={{ paddingHorizontal: SPACE.lg, marginBottom: SPACE.md, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <GlassCard radius={RADIUS.pill} intensity={60} style={{ padding: 6, flex: 1 }}>
            <View style={styles.monthRow}>
              <TouchableOpacity testID="prev-month" onPress={() => setMonth(shiftMonth(month, -1))} style={[styles.iconBtn, { backgroundColor: colors.keyAction }]}>
                <ChevronLeft size={18} color={colors.primary} />
              </TouchableOpacity>
              <Text style={[styles.monthText, { color: colors.text }]}>{monthLabel(month)}</Text>
              <TouchableOpacity testID="next-month" onPress={() => setMonth(shiftMonth(month, 1))} style={[styles.iconBtn, { backgroundColor: colors.keyAction }]}>
                <ChevronRight size={18} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </GlassCard>
          <TouchableOpacity onPress={() => router.push('/budgets')} style={[styles.filterBtn, { backgroundColor: colors.keyAction, borderColor: colors.glassBorder }]} activeOpacity={0.8}>
            <Wallet size={18} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={{ paddingBottom: 160, paddingHorizontal: SPACE.lg }}
          refreshControl={<RefreshControl tintColor={colors.primary} refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
          showsVerticalScrollIndicator={false}
        >
          {/* Summary card */}
          <GlassCard style={styles.summary} radius={RADIUS.xl} strong>
            <View style={styles.summaryRow}>
              <View style={styles.summaryCol}>
                <Text style={[styles.summaryLabel, { color: colors.textDim }]}>Expense</Text>
                <Text style={[styles.summaryVal, { color: colors.red }]} testID="sum-expense" numberOfLines={1}>
                  {formatMoney(sym, totals.exp, false, true)}
                </Text>
              </View>
              <View style={[styles.summaryDivider, { backgroundColor: colors.glassBorder }]} />
              <View style={styles.summaryCol}>
                <Text style={[styles.summaryLabel, { color: colors.textDim }]}>Income</Text>
                <Text style={[styles.summaryVal, { color: colors.income }]} testID="sum-income" numberOfLines={1}>
                  {formatMoney(sym, totals.inc, false, true)}
                </Text>
              </View>
              <View style={[styles.summaryDivider, { backgroundColor: colors.glassBorder }]} />
              <View style={styles.summaryCol}>
                <Text style={[styles.summaryLabel, { color: colors.textDim }]}>Total</Text>
                <Text style={[styles.summaryVal, { color: totals.total >= 0 ? colors.primary : colors.red }]} testID="sum-total" numberOfLines={1}>
                  {formatMoney(sym, totals.total, true, true)}
                </Text>
              </View>
            </View>
          </GlassCard>


          {/* Empty / List */}
          <Text style={[styles.sectionTitle, { color: colors.textMuted, marginTop: SPACE.md }]}>Recent Activity</Text>
          {grouped.length === 0 ? (
            <GlassCard style={styles.empty} radius={RADIUS.xl}>
              <View style={styles.emptyIconWrap}>
                <Receipt size={48} color={colors.textDim} strokeWidth={1} />
                <Sparkles size={24} color={colors.green} style={styles.emptySparkle} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No transactions yet</Text>
              <Text style={[styles.emptySub, { color: colors.textMuted }]}>Tap the + button to add your first transaction.</Text>
            </GlassCard>
          ) : (
            grouped.map(([key, items]) => {
              return (
                <View key={key} style={{ marginTop: SPACE.sm }}>
                  <View style={styles.dayHeader}>
                    <Text style={[styles.dayLabel, { color: colors.textDim }]}>{dayLabel(items[0].date)}</Text>
                  </View>
                  <GlassCard style={styles.dayCard} radius={RADIUS.lg}>
                    {items.map((t, idx) => {
                      const cat = catById(t.categoryId);
                      const acc = accById(t.accountId);
                      const isExp = t.type === 'expense';
                      const isInc = t.type === 'income';
                      const ArrowI = isExp ? ArrowDownRight : isInc ? ArrowUpRight : ArrowLeftRight;
                      const color = isExp ? colors.red : isInc ? colors.income : colors.primary;
                      return (
                        <View key={t.id}>
                          <TouchableOpacity onPress={() => setSelectedTx(t)} activeOpacity={0.7}>
                            <View style={styles.txRow} testID={`tx-row-${t.id}`}>
                              <IconCircle iconKey={cat?.iconKey || (isInc ? 'briefcase' : 'circle')} size={44} color={color} bg={`${color}15`} iconSize={20} />
                              <View style={{ flex: 1, paddingHorizontal: 4 }}>
                                <Text style={[styles.txTitle, { color: colors.text }]}>{t.type === 'transfer' ? 'Transfer' : (cat?.name || 'Other')}</Text>
                                <Text style={[styles.txSub, { color: colors.textDim }]}>
                                  {acc?.name || 'Account'}{t.note ? ` · ${t.note}` : ''}
                                </Text>
                              </View>
                              <View style={{ alignItems: 'flex-end' }}>
                                <Text style={[styles.txAmount, { color }]}>{formatMoney(sym, t.amount, isInc)}</Text>
                                <ArrowI size={14} color={color} style={{ marginTop: 4 }} />
                              </View>
                            </View>
                          </TouchableOpacity>
                          {idx < items.length - 1 && <View style={[styles.txSep, { backgroundColor: colors.glassBorder }]} />}
                        </View>
                      );
                    })}
                  </GlassCard>
                </View>
              );
            })
          )}
        </ScrollView>
      </SafeAreaView>

      <TxDetailsModal
        visible={!!selectedTx}
        transaction={selectedTx}
        account={selectedTx ? accById(selectedTx.accountId) || null : null}
        category={selectedTx && selectedTx.categoryId ? catById(selectedTx.categoryId) || null : null}
        currencySymbol={sym}
        onClose={() => setSelectedTx(null)}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <SpotlightTutorial
        visible={showTutorial}
        onComplete={() => setShowTutorial(false)}
      />
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  topNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACE.lg, paddingTop: 12, paddingBottom: 16 },
  navBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  brand: { fontSize: 22, ...FONT.headingBold },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6, paddingVertical: 6, minWidth: 200 },
  monthText: { fontSize: 15, ...FONT.semibold, paddingHorizontal: 16 },
  iconBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 16 },
  summary: { padding: SPACE.lg },
  summaryRow: { flexDirection: 'row', alignItems: 'center' },
  summaryCol: { flex: 1, alignItems: 'center', paddingHorizontal: 4 },
  summaryLabel: { fontSize: 11, ...FONT.bold, letterSpacing: 1.2, textTransform: 'uppercase' },
  summaryVal: { fontSize: 13, ...FONT.headingBold, marginTop: 6 },
  summaryDivider: { width: 1, height: 40, marginHorizontal: 4 },
  sectionTitle: { fontSize: 12, ...FONT.semibold, letterSpacing: 0.5, textTransform: 'uppercase', marginLeft: 4, marginBottom: 8 },
  filterBtn: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center', borderRadius: 28, borderWidth: 1 },
  empty: { padding: SPACE.xxl, marginTop: SPACE.sm, alignItems: 'center' },
  emptyIconWrap: { width: 96, height: 96, borderRadius: 48, backgroundColor: 'rgba(0,0,0,0.05)', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  emptySparkle: { position: 'absolute', top: 12, right: 12 },
  emptyTitle: { fontSize: 18, ...FONT.headingBold, textAlign: 'center' },
  emptySub: { marginTop: 8, textAlign: 'center', fontSize: 14, ...FONT.body },
  dayHeader: { paddingHorizontal: 8, paddingBottom: 10, paddingTop: 12 },
  dayLabel: { fontSize: 12, ...FONT.semibold },
  dayCard: { padding: SPACE.sm },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8, paddingVertical: 14 },
  txTitle: { fontSize: 15, ...FONT.semibold },
  txSub: { fontSize: 12, ...FONT.body, marginTop: 4 },
  txAmount: { fontSize: 15, ...FONT.semibold },
  txSep: { height: 1, marginHorizontal: 12 },
});
