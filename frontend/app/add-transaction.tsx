import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Pressable, FlatList, Platform, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { X, Check, Calendar, ArrowDownRight, ArrowUpRight, ArrowLeftRight, ChevronRight, Sparkles } from 'lucide-react-native';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import IconCircle from '../src/components/IconCircle';
import { COLORS, RADIUS, SPACE } from '../src/theme';
import { Account, Category, addTransaction, getAccounts, getCategories, getSettings, Settings, TxType } from '../src/storage';
import { suggestCategory } from '../src/api';

type Mode = 'expense' | 'income' | 'transfer';

function safeEval(expr: string): number | null {
  // Allow only digits, dot, +, -, *, /, ×, ÷, parens
  const cleaned = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/[^\d.+\-*/() ]/g, '');
  if (!cleaned.trim()) return null;
  try {
    // eslint-disable-next-line no-new-func
    const v = Function(`"use strict"; return (${cleaned})`)();
    if (typeof v === 'number' && isFinite(v)) return v;
    return null;
  } catch { return null; }
}

export default function AddTransaction() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('expense');
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);

  const [accountId, setAccountId] = useState<string | null>(null);
  const [toAccountId, setToAccountId] = useState<string | null>(null);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [expr, setExpr] = useState('');
  const [date, setDate] = useState(new Date());
  const [picker, setPicker] = useState<null | 'account' | 'toAccount' | 'category'>(null);
  const [aiBusy, setAiBusy] = useState(false);

  useEffect(() => {
    (async () => {
      const [a, c, s] = await Promise.all([getAccounts(), getCategories(), getSettings()]);
      setAccounts(a); setCategories(c); setSettings(s);
      if (a[0]) setAccountId(a[0].id);
      if (a[1]) setToAccountId(a[1].id);
    })();
  }, []);

  const filteredCats = useMemo(() => categories.filter((c) => (mode === 'income' ? c.type === 'income' : c.type === 'expense')), [categories, mode]);

  useEffect(() => {
    // reset category when switching mode
    const first = filteredCats[0]?.id || null;
    setCategoryId(first);
  }, [mode]); // eslint-disable-line

  const sym = settings?.currencySymbol ?? '$';
  const evaluated = safeEval(expr);
  const display = expr ? expr : '0';

  function press(k: string) {
    setExpr((prev) => {
      if (k === 'C') return '';
      if (k === '⌫') return prev.slice(0, -1);
      if (k === '=') {
        const v = safeEval(prev);
        return v == null ? prev : String(Math.round(v * 100) / 100);
      }
      return prev + k;
    });
  }

  async function aiSuggest() {
    if (!note.trim() || filteredCats.length === 0) return;
    setAiBusy(true);
    try {
      const r = await suggestCategory(note, filteredCats.map((c) => c.name), mode === 'income' ? 'income' : 'expense');
      const match = filteredCats.find((c) => c.name.toLowerCase() === r.category.toLowerCase());
      if (match) setCategoryId(match.id);
    } catch {}
    finally { setAiBusy(false); }
  }

  async function save() {
    const amt = evaluated ?? Number(expr);
    if (!amt || amt <= 0 || !accountId) return;
    if (mode === 'transfer' && (!toAccountId || toAccountId === accountId)) return;
    await addTransaction({
      type: mode as TxType,
      amount: Math.round(amt * 100) / 100,
      accountId,
      toAccountId: mode === 'transfer' ? (toAccountId || undefined) : undefined,
      categoryId: mode === 'transfer' ? undefined : (categoryId || undefined),
      note: note.trim() || undefined,
      date: date.toISOString(),
    });
    router.back();
  }

  const account = accounts.find((a) => a.id === accountId);
  const toAccount = accounts.find((a) => a.id === toAccountId);
  const category = categories.find((c) => c.id === categoryId);

  const accentColor = mode === 'expense' ? COLORS.red : mode === 'income' ? COLORS.green : COLORS.cream;

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }}>
        {/* Top bar */}
        <View style={styles.top}>
          <TouchableOpacity testID="cancel-add-tx" onPress={() => router.back()} style={styles.iconBtn}>
            <X size={22} color={COLORS.cream} />
          </TouchableOpacity>
          <Text style={styles.topTitle}>New transaction</Text>
          <TouchableOpacity testID="save-tx" onPress={save} style={styles.iconBtn}>
            <Check size={22} color={COLORS.cream} />
          </TouchableOpacity>
        </View>

        {/* Mode switcher */}
        <GlassCard style={styles.tabs} radius={RADIUS.pill}>
          <View style={{ flexDirection: 'row' }}>
            {(['expense', 'income', 'transfer'] as Mode[]).map((m) => {
              const Ico = m === 'expense' ? ArrowDownRight : m === 'income' ? ArrowUpRight : ArrowLeftRight;
              const active = mode === m;
              return (
                <TouchableOpacity
                  key={m}
                  testID={`mode-${m}`}
                  onPress={() => setMode(m)}
                  style={[styles.tab, active && styles.tabActive]}
                  activeOpacity={0.85}
                >
                  <Ico size={16} color={active ? '#3F3E3B' : COLORS.cream} />
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>{m[0].toUpperCase() + m.slice(1)}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </GlassCard>

        {/* Selectors */}
        <View style={{ paddingHorizontal: SPACE.lg, gap: 10 }}>
          <Pressable testID="pick-account" onPress={() => setPicker('account')}>
            <GlassCard radius={RADIUS.lg} style={styles.selector}>
              <View style={styles.selectorRow}>
                <Text style={styles.selectorLabel}>{mode === 'transfer' ? 'From account' : 'Account'}</Text>
                <View style={styles.selectorVal}>
                  <Text style={styles.selectorValText}>{account?.name || 'Select'}</Text>
                  <ChevronRight size={18} color={COLORS.textMuted} />
                </View>
              </View>
            </GlassCard>
          </Pressable>

          {mode === 'transfer' ? (
            <Pressable testID="pick-to-account" onPress={() => setPicker('toAccount')}>
              <GlassCard radius={RADIUS.lg} style={styles.selector}>
                <View style={styles.selectorRow}>
                  <Text style={styles.selectorLabel}>To account</Text>
                  <View style={styles.selectorVal}>
                    <Text style={styles.selectorValText}>{toAccount?.name || 'Select'}</Text>
                    <ChevronRight size={18} color={COLORS.textMuted} />
                  </View>
                </View>
              </GlassCard>
            </Pressable>
          ) : (
            <Pressable testID="pick-category" onPress={() => setPicker('category')}>
              <GlassCard radius={RADIUS.lg} style={styles.selector}>
                <View style={styles.selectorRow}>
                  <Text style={styles.selectorLabel}>Category</Text>
                  <View style={styles.selectorVal}>
                    <Text style={styles.selectorValText}>{category?.name || 'Select'}</Text>
                    <ChevronRight size={18} color={COLORS.textMuted} />
                  </View>
                </View>
              </GlassCard>
            </Pressable>
          )}

          <GlassCard radius={RADIUS.lg} style={styles.selector}>
            <View style={[styles.selectorRow, { alignItems: 'center' }]}>
              <TextInput
                testID="note-input"
                style={styles.noteInput}
                placeholder="Add a note (optional)"
                placeholderTextColor={COLORS.textDim}
                value={note}
                onChangeText={setNote}
                returnKeyType="done"
              />
              {mode !== 'transfer' && (
                <TouchableOpacity testID="ai-suggest" onPress={aiSuggest} disabled={!note.trim() || aiBusy} style={[styles.aiPill, !note.trim() && { opacity: 0.4 }]}>
                  <Sparkles size={14} color={COLORS.cream} />
                  <Text style={styles.aiPillText}>{aiBusy ? '…' : 'AI'}</Text>
                </TouchableOpacity>
              )}
            </View>
          </GlassCard>
        </View>

        {/* Amount display */}
        <View style={styles.amountWrap}>
          <Text style={[styles.symbol, { color: accentColor }]}>{sym}</Text>
          <Text style={[styles.amount, { color: accentColor }]} numberOfLines={1} testID="amount-display">{display}</Text>
        </View>

        {/* Keypad */}
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <View style={styles.keypad}>
            {[
              ['7', '8', '9', '÷'],
              ['4', '5', '6', '×'],
              ['1', '2', '3', '-'],
              ['.', '0', '⌫', '+'],
              ['C', '=', 'date', 'save'],
            ].map((row, ri) => (
              <View key={ri} style={styles.keyRow}>
                {row.map((k) => {
                  if (k === 'date') {
                    return (
                      <TouchableOpacity key={k} style={[styles.key, styles.keyAction]} onPress={() => {}}>
                        <Calendar size={18} color={COLORS.cream} />
                        <Text style={[styles.keyText, { color: COLORS.cream, fontSize: 11 }]}>{date.toLocaleDateString(undefined, { month: 'short', day: '2-digit' })}</Text>
                      </TouchableOpacity>
                    );
                  }
                  if (k === 'save') {
                    return (
                      <TouchableOpacity key={k} testID="keypad-save" style={[styles.key, styles.keySave]} onPress={save} activeOpacity={0.85}>
                        <Check size={22} color="#3F3E3B" />
                      </TouchableOpacity>
                    );
                  }
                  const isOp = ['÷', '×', '-', '+', '=', 'C', '⌫'].includes(k);
                  return (
                    <TouchableOpacity
                      key={k}
                      testID={`key-${k}`}
                      style={[styles.key, isOp && styles.keyAction]}
                      onPress={() => press(k)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.keyText, isOp && { color: COLORS.cream }]}>{k}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </View>
        </KeyboardAvoidingView>

        {/* Picker bottom sheet */}
        {picker && (
          <Pressable style={styles.backdrop} onPress={() => setPicker(null)}>
            <Pressable onPress={(e) => e.stopPropagation()}>
              <GlassCard style={styles.sheet} radius={RADIUS.xl} intensity={80}>
                <Text style={styles.sheetTitle}>
                  {picker === 'account' ? 'Select account' : picker === 'toAccount' ? 'Transfer to' : 'Select category'}
                </Text>
                <FlatList
                  data={picker === 'category' ? filteredCats : accounts}
                  keyExtractor={(i: any) => i.id}
                  ItemSeparatorComponent={() => <View style={styles.sep} />}
                  renderItem={({ item }: any) => {
                    const isAcc = picker !== 'category';
                    return (
                      <TouchableOpacity
                        testID={`picker-row-${item.id}`}
                        style={styles.pickerRow}
                        onPress={() => {
                          if (picker === 'account') setAccountId(item.id);
                          if (picker === 'toAccount') setToAccountId(item.id);
                          if (picker === 'category') setCategoryId(item.id);
                          setPicker(null);
                        }}
                      >
                        <IconCircle iconKey={item.iconKey} size={40} />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.pickerName}>{item.name}</Text>
                          {isAcc && <Text style={styles.pickerSub}>{(settings?.currencySymbol || '$') + (item.balance?.toFixed?.(2) ?? '0.00')}</Text>}
                        </View>
                      </TouchableOpacity>
                    );
                  }}
                  style={{ maxHeight: 360 }}
                />
              </GlassCard>
            </Pressable>
          </Pressable>
        )}
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACE.md, paddingVertical: SPACE.xs },
  iconBtn: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 21 },
  topTitle: { color: COLORS.cream, fontSize: 16, fontWeight: '700' },
  tabs: { marginHorizontal: SPACE.lg, marginBottom: 10, padding: 4 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, gap: 6, borderRadius: 9999 },
  tabActive: { backgroundColor: COLORS.cream },
  tabText: { color: COLORS.cream, fontSize: 13, fontWeight: '700' },
  tabTextActive: { color: '#3F3E3B' },
  selector: { padding: SPACE.md },
  selectorRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  selectorLabel: { color: COLORS.textMuted, fontSize: 13, fontWeight: '600' },
  selectorVal: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  selectorValText: { color: COLORS.text, fontSize: 15, fontWeight: '600' },
  noteInput: { flex: 1, color: COLORS.text, fontSize: 15, paddingVertical: 4 },
  aiPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(239,232,165,0.2)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9999 },
  aiPillText: { color: COLORS.cream, fontSize: 12, fontWeight: '700' },
  amountWrap: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', paddingVertical: 22, gap: 6 },
  symbol: { fontSize: 22, fontWeight: '600' },
  amount: { fontSize: 56, fontWeight: '700', letterSpacing: -1 },
  keypad: { paddingHorizontal: SPACE.md, paddingBottom: 16, gap: 8 },
  keyRow: { flexDirection: 'row', gap: 8 },
  key: { flex: 1, height: 56, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.06)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  keyAction: { backgroundColor: 'rgba(239,232,165,0.14)', borderColor: 'rgba(239,232,165,0.25)' },
  keyText: { color: COLORS.text, fontSize: 22, fontWeight: '600' },
  keySave: { backgroundColor: COLORS.cream, borderColor: COLORS.cream },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheet: { padding: SPACE.md, marginHorizontal: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  sheetTitle: { color: COLORS.cream, fontSize: 16, fontWeight: '700', marginBottom: 8, paddingHorizontal: 6 },
  pickerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 6 },
  pickerName: { color: COLORS.text, fontSize: 15, fontWeight: '600' },
  pickerSub: { color: COLORS.textDim, fontSize: 12, marginTop: 2 },
  sep: { height: 1, backgroundColor: 'rgba(166,161,128,0.18)', marginHorizontal: 6 },
});
