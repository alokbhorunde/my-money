import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Search, X, ArrowDownRight, ArrowUpRight, ArrowLeftRight } from '../src/components/SmoothIcons';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import IconCircle from '../src/components/IconCircle';
import { RADIUS, SPACE, FONT } from '../src/theme';
import { Account, Category, Transaction, getAccounts, getCategories, getSettings, getTransactions, Settings } from '../src/storage';
import { dayLabel, formatMoney } from '../src/utils';
import { useTheme } from '../src/ThemeContext';

export default function SearchScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    (async () => {
      const [t, a, c, s] = await Promise.all([getTransactions(), getAccounts(), getCategories(), getSettings()]);
      setTransactions(t); setAccounts(a); setCategories(c); setSettings(s);
    })();
  }, []);

  const sym = settings?.currencySymbol ?? '$';
  const accById = (id: string) => accounts.find((a) => a.id === id);
  const catById = (id?: string) => categories.find((c) => c.id === id);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();
    return transactions
      .filter((t) => {
        const cat = catById(t.categoryId);
        const acc = accById(t.accountId);
        const note = t.note?.toLowerCase() || '';
        const catName = cat?.name?.toLowerCase() || '';
        const accName = acc?.name?.toLowerCase() || '';
        const amount = String(t.amount);
        const type = t.type.toLowerCase();
        return note.includes(q) || catName.includes(q) || accName.includes(q) || amount.includes(q) || type.includes(q);
      })
      .sort((a, b) => +new Date(b.date) - +new Date(a.date))
      .slice(0, 50);
  }, [query, transactions, accounts, categories]);

  const grouped = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    for (const t of results) {
      const key = t.date.slice(0, 10);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(t);
    }
    return Array.from(map.entries());
  }, [results]);

  return (
    <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={() => router.back()}>
      <Pressable onPress={(e) => e.stopPropagation()} style={styles.sheetWrap}>
        <GlassBackground style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1 }}>
            {/* Search header */}
            <View style={styles.searchHeader}>
              <TouchableOpacity testID="search-back" onPress={() => router.back()} style={styles.backBtn}>
                <ArrowLeft size={22} color={colors.primary} />
              </TouchableOpacity>
              <View style={[styles.searchBox, { backgroundColor: colors.keyBg, borderColor: colors.glassBorder }]}>
                <Search size={18} color={colors.textDim} />
                <TextInput
                  testID="search-input"
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search transactions..."
                  placeholderTextColor={colors.textDim}
                  style={[styles.searchInput, { color: colors.text }]}
                  autoFocus
                  returnKeyType="search"
                />
                {query.length > 0 && (
                  <TouchableOpacity onPress={() => setQuery('')} style={styles.clearBtn}>
                    <X size={16} color={colors.textDim} />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: SPACE.lg }} showsVerticalScrollIndicator={false}>
              {/* No query state */}
              {!query.trim() && (
                <View style={styles.emptyState}>
                  <Search size={40} color={colors.textDim} strokeWidth={1} />
                  <Text style={[styles.emptyTitle, { color: colors.textMuted }]}>Search records</Text>
                  <Text style={[styles.emptySub, { color: colors.textDim }]}>
                    Find transactions by category, account, note, or amount.
                  </Text>
                </View>
              )}

              {/* No results */}
              {query.trim() && results.length === 0 && (
                <View style={styles.emptyState}>
                  <Text style={[styles.emptyTitle, { color: colors.textMuted }]}>No results</Text>
                  <Text style={[styles.emptySub, { color: colors.textDim }]}>
                    Try a different search term.
                  </Text>
                </View>
              )}

              {/* Results count */}
              {results.length > 0 && (
                <Text style={[styles.resultCount, { color: colors.textDim }]}>
                  {results.length} result{results.length !== 1 ? 's' : ''} found
                </Text>
              )}

              {/* Grouped results */}
              {grouped.map(([key, items]) => {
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
                            <View style={styles.txRow}>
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
                            {idx < items.length - 1 && <View style={[styles.txSep, { backgroundColor: colors.glassBorder }]} />}
                          </View>
                        );
                      })}
                    </GlassCard>
                  </View>
                );
              })}
            </ScrollView>
          </SafeAreaView>
        </GlassBackground>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1 },
  sheetWrap: { flex: 1 },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACE.md,
    paddingVertical: SPACE.sm,
    gap: 8,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    gap: 10,
  },
  searchInput: { flex: 1, fontSize: 14, ...FONT.semibold, paddingVertical: 0 },
  clearBtn: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', borderRadius: 14 },
  emptyState: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyTitle: { fontSize: 18, ...FONT.headingBold },
  emptySub: { fontSize: 14, ...FONT.body, textAlign: 'center', maxWidth: 240 },
  resultCount: { fontSize: 11, ...FONT.bold, letterSpacing: 1, textTransform: 'uppercase', marginTop: SPACE.md, marginLeft: 4 },
  dayHeader: { paddingHorizontal: 8, paddingBottom: 10, paddingTop: 12 },
  dayLabel: { fontSize: 12, ...FONT.semibold },
  dayCard: { padding: SPACE.sm },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8, paddingVertical: 14 },
  txTitle: { fontSize: 15, ...FONT.semibold },
  txSub: { fontSize: 12, ...FONT.body, marginTop: 4 },
  txAmount: { fontSize: 15, ...FONT.monoSemibold },
  txSep: { height: 1, marginHorizontal: 12 },
});
