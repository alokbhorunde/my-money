import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Search, ChevronLeft, ChevronRight, Receipt, Sparkles, Menu } from '../../src/components/SmoothIcons';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import IconCircle from '../../src/components/IconCircle';
import TxDetailsModal from '../../src/components/TxDetailsModal';
import SpotlightTutorial, { shouldShowTutorial } from '../../src/components/SpotlightTutorial';
import { RADIUS, SPACE, FONT } from '../../src/theme';
import { Account, Category, Transaction, HomePeriod, deleteTransaction, getAccounts, getCategories, getSettings, getTransactions, Settings } from '../../src/storage';
import { abbreviateMoney, formatMoney } from '../../src/utils';
import { useTheme } from '../../src/ThemeContext';

// ── Home-screen period helpers (day / week / month) ──
function rangeFor(date: Date, p: HomePeriod) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  if (p === 'day') {
    end.setDate(end.getDate() + 1);
  } else if (p === 'week') {
    start.setDate(start.getDate() - start.getDay()); // back to Sunday
    end.setTime(start.getTime());
    end.setDate(end.getDate() + 7);
  } else {
    start.setDate(1);
    end.setTime(start.getTime());
    end.setMonth(end.getMonth() + 1);
  }
  return { start, end };
}

function shiftPeriod(date: Date, p: HomePeriod, delta: number) {
  const d = new Date(date);
  if (p === 'day') d.setDate(d.getDate() + delta);
  else if (p === 'week') d.setDate(d.getDate() + 7 * delta);
  else d.setMonth(d.getMonth() + delta);
  return d;
}

const MON = (d: Date) => d.toLocaleString(undefined, { month: 'short' }).toUpperCase();

function periodLabel(date: Date, p: HomePeriod) {
  if (p === 'day') {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const d0 = new Date(date); d0.setHours(0, 0, 0, 0);
    if (d0.getTime() === t.getTime()) return 'TODAY';
    return `${date.getDate()} ${MON(date)} ${date.getFullYear()}`;
  }
  if (p === 'week') {
    const { start, end } = rangeFor(date, 'week');
    const last = new Date(end); last.setDate(last.getDate() - 1);
    if (start.getMonth() === last.getMonth()) return `${start.getDate()}–${last.getDate()} ${MON(start)}`;
    return `${start.getDate()} ${MON(start)} – ${last.getDate()} ${MON(last)}`;
  }
  return `${MON(date)} ${date.getFullYear()}`;
}

export default function RecordsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [anchor, setAnchor] = useState(new Date());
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
      // Delay opening the spotlight so it mounts AFTER the navigation transition
      // settles (a Modal opened mid-transition is silently dropped on Android).
      let timer: ReturnType<typeof setTimeout> | undefined;
      shouldShowTutorial().then((show) => {
        if (show) timer = setTimeout(() => setShowTutorial(true), 650);
      });
      return () => { if (timer) clearTimeout(timer); };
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

  const period: HomePeriod = settings?.homePeriod ?? 'month';

  const periodTx = useMemo(() => {
    const { start, end } = rangeFor(anchor, period);
    return transactions.filter((t) => {
      const d = new Date(t.date);
      return d >= start && d < end;
    });
  }, [transactions, anchor, period]);

  const totals = useMemo(() => {
    let inc = 0, exp = 0;
    for (const t of periodTx) {
      if (t.type === 'income') inc += t.amount;
      else if (t.type === 'expense') exp += t.amount;
    }
    return { inc, exp, total: inc - exp };
  }, [periodTx]);

  // Previous-period expense for the "vs last" delta badge.
  const prevExp = useMemo(() => {
    const { start, end } = rangeFor(shiftPeriod(anchor, period, -1), period);
    let exp = 0;
    for (const t of transactions) {
      if (t.type !== 'expense') continue;
      const d = new Date(t.date);
      if (d >= start && d < end) exp += t.amount;
    }
    return exp;
  }, [transactions, anchor, period]);
  const deltaPct = prevExp > 0 ? Math.round(((totals.exp - prevExp) / prevExp) * 100) : null;

  const grouped = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    const sorted = [...periodTx].sort((a, b) => +new Date(b.date) - +new Date(a.date));
    for (const t of sorted) {
      const key = t.date.slice(0, 10);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(t);
    }
    return Array.from(map.entries());
  }, [periodTx]);

  const sym = settings?.currencySymbol ?? '$';
  const accById = (id: string) => accounts.find((a) => a.id === id);
  const catById = (id?: string) => categories.find((c) => c.id === id);

  const today = new Date();
  const dateLine = today.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  const heroPeriod = periodLabel(anchor, period);

  const relativeDayLabel = (iso: string) => {
    const d = new Date(iso);
    const t = new Date();
    const yest = new Date(); yest.setDate(t.getDate() - 1);
    if (d.toDateString() === t.toDateString()) return 'Today';
    if (d.toDateString() === yest.toDateString()) return 'Yesterday';
    return d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });
  };
  const timeLabel = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false });

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {/* Header: hamburger on the left, date + title, search on the right */}
        <View style={styles.topNav}>
          <TouchableOpacity testID="open-settings" onPress={() => router.push('/settings')} style={[styles.headerChip, { backgroundColor: colors.keyAction }]} activeOpacity={0.85}>
            <Menu size={28} color={colors.text} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={[styles.dateLine, { color: colors.textMuted, textAlign: 'center' }]}>{dateLine}</Text>
            <Text style={[styles.screenTitle, { color: colors.text, textAlign: 'center' }]}>Overview</Text>
          </View>
          <TouchableOpacity testID="search-btn" onPress={() => router.push('/search')} style={[styles.headerChip, { backgroundColor: colors.keyAction }]} activeOpacity={0.8}>
            <Search size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Compact period switcher (day / week / month — keeps past periods reachable) */}
        <View style={styles.monthSwitch}>
          <TouchableOpacity testID="prev-period" onPress={() => setAnchor(shiftPeriod(anchor, period, -1))} style={[styles.monthArrow, { backgroundColor: colors.keyAction }]}>
            <ChevronLeft size={16} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.monthChipText, { color: colors.textMuted }]}>{heroPeriod}</Text>
          <TouchableOpacity testID="next-period" onPress={() => setAnchor(shiftPeriod(anchor, period, 1))} style={[styles.monthArrow, { backgroundColor: colors.keyAction }]}>
            <ChevronRight size={16} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={{ paddingBottom: 160, paddingHorizontal: SPACE.lg }}
          refreshControl={<RefreshControl tintColor={colors.primary} refreshing={refreshing} onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}
          showsVerticalScrollIndicator={false}
        >
          {/* Hero spent card */}
          <GlassCard style={styles.hero} radius={RADIUS.screen} strong>
            <View style={styles.heroTop}>
              <Text style={[styles.heroLabel, { color: colors.textMuted }]}>SPENT · {heroPeriod}</Text>
              {deltaPct !== null && (
                <View style={[styles.deltaBadge, { backgroundColor: deltaPct <= 0 ? colors.limeDim : colors.coralDim }]}>
                  <Text style={[styles.deltaText, { color: deltaPct <= 0 ? colors.accent : colors.coral }]}>
                    {deltaPct <= 0 ? '↓' : '↑'} {Math.abs(deltaPct)}% vs last
                  </Text>
                </View>
              )}
            </View>
            <Text style={[styles.heroAmount, { color: colors.text }]} numberOfLines={1} adjustsFontSizeToFit>{formatMoney(sym, totals.exp, false, true)}</Text>
          </GlassCard>

          {/* Income / Balance bento */}
          <View style={styles.bento}>
            <GlassCard style={styles.bentoCard} radius={RADIUS.card}>
              <Text style={[styles.bentoLabel, { color: colors.textMuted }]}>INCOME</Text>
              <Text style={[styles.bentoVal, { color: colors.income }]} numberOfLines={1} adjustsFontSizeToFit>{abbreviateMoney(sym, totals.inc)}</Text>
            </GlassCard>
            <GlassCard style={styles.bentoCard} radius={RADIUS.card}>
              <Text style={[styles.bentoLabel, { color: colors.textMuted }]}>BALANCE</Text>
              <Text style={[styles.bentoVal, { color: totals.total >= 0 ? colors.text : colors.red }]} numberOfLines={1} adjustsFontSizeToFit>{abbreviateMoney(sym, totals.total, true)}</Text>
            </GlassCard>
          </View>

          {/* Transactions */}
          {grouped.length === 0 ? (
            <GlassCard style={styles.empty} radius={RADIUS.screen}>
              <View style={styles.emptyIconWrap}>
                <Receipt size={48} color={colors.textDim} strokeWidth={1} />
                <Sparkles size={24} color={colors.green} style={styles.emptySparkle} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No transactions yet</Text>
              <Text style={[styles.emptySub, { color: colors.textMuted }]}>Tap the + button to add your first transaction.</Text>
            </GlassCard>
          ) : (
            grouped.map(([key, items]) => (
              <View key={key} style={{ marginTop: SPACE.lg }}>
                <Text style={[styles.sectionTitle, { color: colors.textMuted }]}>{relativeDayLabel(items[0].date).toUpperCase()}</Text>
                <View style={{ gap: 10 }}>
                  {items.map((t) => {
                    const cat = catById(t.categoryId);
                    const acc = accById(t.accountId);
                    const isExp = t.type === 'expense';
                    const isInc = t.type === 'income';
                    const color = isExp ? colors.red : isInc ? colors.income : colors.primary;
                    return (
                      <TouchableOpacity key={t.id} onPress={() => setSelectedTx(t)} activeOpacity={0.7}>
                        <GlassCard style={styles.txRow} radius={RADIUS.lg} testID={`tx-row-${t.id}`}>
                          <IconCircle iconKey={cat?.iconKey || (isInc ? 'briefcase' : 'circle')} size={42} color={color} bg={`${color}29`} iconSize={20} />
                          <View style={{ flex: 1, minWidth: 0 }}>
                            <Text style={[styles.txTitle, { color: colors.text }]} numberOfLines={1}>{t.type === 'transfer' ? 'Transfer' : (cat?.name || 'Other')}</Text>
                            <Text style={[styles.txSub, { color: colors.textMuted }]} numberOfLines={1}>
                              {acc?.name || 'Account'}{t.note ? ` · ${t.note}` : ''}
                            </Text>
                          </View>
                          <View style={{ alignItems: 'flex-end' }}>
                            <Text style={[styles.txAmount, { color }]}>{formatMoney(sym, t.amount, isInc, true)}</Text>
                            <Text style={[styles.txTime, { color: colors.textDim }]}>{timeLabel(t.date)}</Text>
                          </View>
                        </GlassCard>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            ))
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
  topNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: SPACE.lg, paddingTop: 12, paddingBottom: 14 },
  dateLine: { fontSize: 13, ...FONT.medium },
  screenTitle: { fontSize: 22, ...FONT.headingBold, letterSpacing: -0.4, marginTop: 2 },
  headerChip: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  monthSwitch: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingBottom: 14 },
  monthArrow: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  monthChipText: { fontSize: 12, ...FONT.monoSemibold, letterSpacing: 1, minWidth: 96, textAlign: 'center' },
  // Hero
  hero: { padding: SPACE.lg },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  heroLabel: { fontSize: 11, ...FONT.monoSemibold, letterSpacing: 1 },
  deltaBadge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  deltaText: { fontSize: 12, ...FONT.monoSemibold },
  heroAmount: { fontSize: 42, ...FONT.monoBold, letterSpacing: -1.5 },
  // Bento
  bento: { flexDirection: 'row', gap: 14, marginTop: 14 },
  bentoCard: { flex: 1, padding: SPACE.md },
  bentoLabel: { fontSize: 11, ...FONT.monoSemibold, letterSpacing: 0.8, marginBottom: 8 },
  bentoVal: { fontSize: 19, ...FONT.monoBold },
  // Sections / rows
  sectionTitle: { fontSize: 11, ...FONT.monoSemibold, letterSpacing: 1, marginLeft: 4, marginBottom: 12 },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13 },
  txTitle: { fontSize: 15, ...FONT.semibold },
  txSub: { fontSize: 13, ...FONT.body, marginTop: 2 },
  txAmount: { fontSize: 15, ...FONT.monoSemibold },
  txTime: { fontSize: 11, ...FONT.mono, marginTop: 3 },
  // Empty
  empty: { padding: SPACE.xxl, marginTop: SPACE.lg, alignItems: 'center' },
  emptyIconWrap: { width: 96, height: 96, borderRadius: 48, backgroundColor: 'rgba(0,0,0,0.05)', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  emptySparkle: { position: 'absolute', top: 12, right: 12 },
  emptyTitle: { fontSize: 18, ...FONT.headingBold, textAlign: 'center' },
  emptySub: { marginTop: 8, textAlign: 'center', fontSize: 14, ...FONT.body },
});
