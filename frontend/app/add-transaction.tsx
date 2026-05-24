import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Pressable, FlatList, Platform, KeyboardAvoidingView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { X, Check, Calendar, ArrowDownRight, ArrowUpRight, ArrowLeftRight, ChevronRight, ChevronLeft } from '../src/components/SmoothIcons';
import { formatMoney, monthLabel } from '../src/utils';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import IconCircle from '../src/components/IconCircle';
import { RADIUS, SPACE, FONT } from '../src/theme';
import { Account, Category, addTransaction, getAccounts, getCategories, getSettings, Settings, TxType, getTransaction, updateTransaction } from '../src/storage';
import { useTheme } from '../src/ThemeContext';

type Mode = 'expense' | 'income' | 'transfer';

function safeEval(expr: string): number | null {
  let cleaned = expr.trim();
  // Strip trailing operators and dots recursively
  while (cleaned && ['+', '-', '×', '÷', '.'].includes(cleaned.slice(-1))) {
    cleaned = cleaned.slice(0, -1);
  }
  
  const parsed = cleaned
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/[^\d.+\-*/() ]/g, '');
    
  if (!parsed.trim()) return null;
  try {
    const v = Function(`"use strict"; return (${parsed})`)();
    if (typeof v === 'number' && isFinite(v)) return v;
    return null;
  } catch { return null; }
}

export default function AddTransaction() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors, isDark } = useTheme();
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

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickerDate, setPickerDate] = useState(new Date());

  const openDatePicker = () => {
    setPickerDate(new Date(date));
    setShowDatePicker(true);
  };

  const onSelectDate = (selected: Date) => {
    const updated = new Date(selected);
    updated.setHours(date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());
    setDate(updated);
    setShowDatePicker(false);
  };

  const selectToday = () => {
    const today = new Date();
    today.setHours(date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());
    setDate(today);
    setShowDatePicker(false);
  };

  const calendarDays = useMemo(() => {
    const year = pickerDate.getFullYear();
    const month = pickerDate.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const prevTotalDays = new Date(year, month, 0).getDate();
    
    const days: { date: Date; isCurrentMonth: boolean }[] = [];
    
    // Prev month days padding
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevTotalDays - i),
        isCurrentMonth: false,
      });
    }
    
    // Current month days
    for (let i = 1; i <= totalDays; i++) {
      days.push({
        date: new Date(year, month, i),
        isCurrentMonth: true,
      });
    }
    
    // Next month days padding
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false,
      });
    }
    
    return days;
  }, [pickerDate]);

  const shiftMonthLocal = (d: Date, delta: number) => {
    const n = new Date(d);
    n.setMonth(n.getMonth() + delta);
    return n;
  };

  useEffect(() => {
    (async () => {
      const [a, c, s] = await Promise.all([getAccounts(), getCategories(), getSettings()]);
      setAccounts(a); setCategories(c); setSettings(s);
      
      let defAcc = a[0]?.id || null;
      let defToAcc = a[1]?.id || null;
      let defCat = c[0]?.id || null;
      
      if (id) {
        const t = await getTransaction(id);
        if (t) {
          setMode(t.type);
          setExpr(String(t.amount));
          setAccountId(t.accountId);
          if (t.toAccountId) setToAccountId(t.toAccountId);
          if (t.categoryId) setCategoryId(t.categoryId);
          if (t.note) setNote(t.note);
          if (t.date) setDate(new Date(t.date));
          return;
        }
      }
      
      if (a[0]) setAccountId(a[0].id);
      if (a[1]) setToAccountId(a[1].id);
    })();
  }, [id]);

  const filteredCats = useMemo(() => categories.filter((c) => (mode === 'income' ? c.type === 'income' : c.type === 'expense')), [categories, mode]);

  useEffect(() => {
    const first = filteredCats[0]?.id || null;
    if (!categoryId || !filteredCats.find(c => c.id === categoryId)) {
      setCategoryId(first);
    }
  }, [mode, filteredCats, categoryId]);

  const sym = settings?.currencySymbol ?? '$';
  const evaluated = safeEval(expr);

  const display = useMemo(() => {
    if (!expr) return '0';
    let formatted = expr.replace(/([+\-×÷])/g, ' $1 ');
    if (formatted.startsWith(' - ')) {
      formatted = '-' + formatted.slice(3);
    }
    return formatted;
  }, [expr]);

  const hasOperators = useMemo(() => {
    const withoutLeadingMinus = expr.startsWith('-') ? expr.slice(1) : expr;
    return /[+\-×÷]/.test(withoutLeadingMinus);
  }, [expr]);

  function press(k: string) {
    setExpr((prev) => {
      if (k === 'C') return '';
      if (k === '⌫') return prev.slice(0, -1);
      if (k === '=') {
        const v = safeEval(prev);
        return v == null ? prev : String(Math.round(v * 100) / 100);
      }
      
      // Prevent consecutive operators and decimal points
      if (['+', '-', '×', '÷'].includes(k)) {
        if (!prev) {
          if (k === '-') return '-'; // allow starting with negative
          return '';
        }
        const last = prev.slice(-1);
        if (['+', '-', '×', '÷'].includes(last)) {
          // Replace last operator
          return prev.slice(0, -1) + k;
        }
      }
      
      if (k === '.') {
        const parts = prev.split(/[+\-×÷]/);
        const lastPart = parts[parts.length - 1];
        if (lastPart.includes('.')) return prev;
        if (!lastPart) return prev + '0.';
      }
      
      return prev + k;
    });
  }

  async function save() {
    const amt = evaluated ?? Number(expr);
    if (!amt || amt <= 0 || !accountId) return;
    if (mode === 'transfer' && (!toAccountId || toAccountId === accountId)) return;
    
    const txData = {
      type: mode as TxType,
      amount: Math.round(amt * 100) / 100,
      accountId,
      toAccountId: mode === 'transfer' ? (toAccountId || undefined) : undefined,
      categoryId: mode === 'transfer' ? undefined : (categoryId || undefined),
      note: note.trim() || undefined,
      date: date.toISOString(),
    };
    
    if (id) {
      await updateTransaction(id, txData);
    } else {
      await addTransaction(txData);
    }
    router.back();
  }

  const account = accounts.find((a) => a.id === accountId);
  const toAccount = accounts.find((a) => a.id === toAccountId);
  const category = categories.find((c) => c.id === categoryId);

  const accentColor = mode === 'expense' ? colors.red : mode === 'income' ? colors.income : colors.primary;

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.top}>
          <TouchableOpacity testID="cancel-add-tx" onPress={() => router.back()} style={styles.iconBtn}>
            <X size={24} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.topTitle, { color: colors.primary }]}>{id ? 'Edit transaction' : 'New transaction'}</Text>
          <TouchableOpacity testID="save-tx" onPress={save} style={styles.iconBtn}>
            <Check size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <View style={{ paddingHorizontal: SPACE.lg, marginBottom: 16 }}>
          <GlassCard radius={RADIUS.pill} intensity={60} style={{ padding: 6 }}>
            <View style={{ flexDirection: 'row' }}>
              {(['expense', 'income', 'transfer'] as Mode[]).map((m) => {
                const Ico = m === 'expense' ? ArrowDownRight : m === 'income' ? ArrowUpRight : ArrowLeftRight;
                const active = mode === m;
                return (
                  <TouchableOpacity
                    key={m}
                    testID={`mode-${m}`}
                    onPress={() => setMode(m)}
                    style={[styles.tab, active && { backgroundColor: colors.primary }]}
                    activeOpacity={0.85}
                  >
                    <Ico size={16} color={active ? colors.bg : colors.primary} />
                    <Text style={[styles.tabText, { color: active ? colors.bg : colors.primary }]}>{m[0].toUpperCase() + m.slice(1)}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </GlassCard>
        </View>

        <View style={{ paddingHorizontal: SPACE.lg, gap: 12 }}>
          <Pressable testID="pick-account" onPress={() => setPicker('account')}>
            <GlassCard radius={RADIUS.lg} style={styles.selector}>
              <View style={styles.selectorRow}>
                <Text style={[styles.selectorLabel, { color: colors.textMuted }]}>{mode === 'transfer' ? 'From account' : 'Account'}</Text>
                <View style={styles.selectorVal}>
                  <Text style={[styles.selectorValText, { color: colors.text }]}>{account?.name || 'Select'}</Text>
                  <ChevronRight size={18} color={colors.textDim} />
                </View>
              </View>
            </GlassCard>
          </Pressable>

          {mode === 'transfer' ? (
            <Pressable testID="pick-to-account" onPress={() => setPicker('toAccount')}>
              <GlassCard radius={RADIUS.lg} style={styles.selector}>
                <View style={styles.selectorRow}>
                  <Text style={[styles.selectorLabel, { color: colors.textMuted }]}>To account</Text>
                  <View style={styles.selectorVal}>
                    <Text style={[styles.selectorValText, { color: colors.text }]}>{toAccount?.name || 'Select'}</Text>
                    <ChevronRight size={18} color={colors.textDim} />
                  </View>
                </View>
              </GlassCard>
            </Pressable>
          ) : (
            <Pressable testID="pick-category" onPress={() => setPicker('category')}>
              <GlassCard radius={RADIUS.lg} style={styles.selector}>
                <View style={styles.selectorRow}>
                  <Text style={[styles.selectorLabel, { color: colors.textMuted }]}>Category</Text>
                  <View style={styles.selectorVal}>
                    <Text style={[styles.selectorValText, { color: colors.text }]}>{category?.name || 'Select'}</Text>
                    <ChevronRight size={18} color={colors.textDim} />
                  </View>
                </View>
              </GlassCard>
            </Pressable>
          )}

          <GlassCard radius={RADIUS.lg} style={styles.selector}>
            <View style={[styles.selectorRow, { alignItems: 'center' }]}>
              <TextInput
                testID="note-input"
                style={[styles.noteInput, { color: colors.text }]}
                placeholder="Add a note (optional)"
                placeholderTextColor={colors.textDim}
                value={note}
                onChangeText={setNote}
                returnKeyType="done"
              />
            </View>
          </GlassCard>
        </View>

        <View style={styles.amountWrap}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <Text style={[styles.symbol, { color: accentColor }]}>{sym}</Text>
            <Text style={[styles.amount, { color: accentColor }]} numberOfLines={1} testID="amount-display">{display}</Text>
          </View>
          {hasOperators && evaluated !== null && String(Math.round(evaluated * 100) / 100) !== expr && (
            <Text style={[styles.previewText, { color: colors.textDim, marginTop: 4 }]}>
              = {formatMoney(sym, evaluated, false)}
            </Text>
          )}
        </View>

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <View style={styles.keypad}>
            {[
              ['1', '2', '3', '÷'],
              ['4', '5', '6', '×'],
              ['7', '8', '9', '-'],
              ['.', '0', '⌫', '+'],
              ['C', '=', 'date', 'save'],
            ].map((row, ri) => (
              <View key={ri} style={styles.keyRow}>
                {row.map((k) => {
                  if (k === 'date') {
                    return (
                      <TouchableOpacity key={k} style={[styles.key, { backgroundColor: colors.keyAction, borderColor: colors.glassBorder }]} onPress={openDatePicker}>
                        <Calendar size={18} color={colors.primary} />
                        <Text style={[styles.keyText, { color: colors.primary, fontSize: 12, marginTop: 2 }]}>{date.toLocaleDateString(undefined, { month: 'short', day: '2-digit' })}</Text>
                      </TouchableOpacity>
                    );
                  }
                  if (k === 'save') {
                    return (
                      <TouchableOpacity key={k} testID="keypad-save" style={[styles.key, { backgroundColor: colors.primary, borderColor: colors.primary }]} onPress={save} activeOpacity={0.85}>
                        <Check size={26} color={colors.bg} />
                      </TouchableOpacity>
                    );
                  }
                  const isOp = ['÷', '×', '-', '+', '=', 'C', '⌫'].includes(k);
                  return (
                    <TouchableOpacity
                      key={k}
                      testID={`key-${k}`}
                      style={[styles.key, { backgroundColor: colors.keyBg, borderColor: colors.glassBorder }, isOp && { backgroundColor: colors.keyAction }]}
                      onPress={() => press(k)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.keyText, { color: isOp ? colors.primary : colors.text }]}>{k}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}
          </View>
        </KeyboardAvoidingView>

        {picker && (
          <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={() => setPicker(null)}>
            <Pressable onPress={(e) => e.stopPropagation()}>
              <GlassCard style={styles.sheet} radius={RADIUS.xl} intensity={80}>
                <Text style={[styles.sheetTitle, { color: colors.primary }]}>
                  {picker === 'account' ? 'Select account' : picker === 'toAccount' ? 'Transfer to' : 'Select category'}
                </Text>
                <FlatList
                  data={picker === 'category' ? filteredCats : accounts}
                  keyExtractor={(i: any) => i.id}
                  ItemSeparatorComponent={() => <View style={[styles.sep, { backgroundColor: colors.glassBorder }]} />}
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
                        <IconCircle iconKey={item.iconKey} size={44} />
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.pickerName, { color: colors.text }]}>{item.name}</Text>
                          {isAcc && <Text style={[styles.pickerSub, { color: colors.textDim }]}>{(settings?.currencySymbol || '$') + (item.balance?.toFixed?.(2) ?? '0.00')}</Text>}
                        </View>
                      </TouchableOpacity>
                    );
                  }}
                  style={{ maxHeight: 400 }}
                />
              </GlassCard>
            </Pressable>
          </Pressable>
        )}

        {showDatePicker && (
          <Modal visible={showDatePicker} transparent animationType="fade" onRequestClose={() => setShowDatePicker(false)}>
            <View style={styles.pickerBackdrop}>
              <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setShowDatePicker(false)} />
              <GlassCard style={styles.calendarCard} radius={RADIUS.xl} strong>
                <View style={styles.calendarHeader}>
                  <TouchableOpacity onPress={() => setPickerDate(shiftMonthLocal(pickerDate, -1))} style={styles.calNavBtn}>
                    <ChevronLeft size={20} color={colors.primary} />
                  </TouchableOpacity>
                  <Text style={[styles.calendarTitle, { color: colors.primary }]}>
                    {monthLabel(pickerDate)}
                  </Text>
                  <TouchableOpacity onPress={() => setPickerDate(shiftMonthLocal(pickerDate, 1))} style={styles.calNavBtn}>
                    <ChevronRight size={20} color={colors.primary} />
                  </TouchableOpacity>
                </View>

                <View style={styles.weekLabels}>
                  {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
                    <Text key={day} style={[styles.weekLabelText, { color: colors.textDim }]}>
                      {day}
                    </Text>
                  ))}
                </View>

                <View style={styles.daysGrid}>
                  {calendarDays.map((d, index) => {
                    const isSelected = d.date.getDate() === date.getDate() && 
                                       d.date.getMonth() === date.getMonth() && 
                                       d.date.getFullYear() === date.getFullYear();
                    const isToday = d.date.getDate() === new Date().getDate() && 
                                    d.date.getMonth() === new Date().getMonth() && 
                                    d.date.getFullYear() === new Date().getFullYear();
                    return (
                      <TouchableOpacity
                        key={index}
                        style={styles.dayCell}
                        onPress={() => onSelectDate(d.date)}
                      >
                        <View
                          style={[
                            styles.dayCellInner,
                            isSelected && { backgroundColor: colors.primary },
                            isToday && !isSelected && { borderWidth: 1, borderColor: colors.glassBorder }
                          ]}
                        >
                          <Text
                            style={[
                              styles.dayCellText,
                              { color: d.isCurrentMonth ? colors.text : colors.textDim },
                              isSelected && { color: colors.bg, ...FONT.bold },
                              isToday && !isSelected && { color: colors.primary }
                            ]}
                          >
                            {d.date.getDate()}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.calendarFooter}>
                  <TouchableOpacity onPress={() => setShowDatePicker(false)} style={[styles.calBtn, { backgroundColor: colors.keyBg, borderColor: colors.glassBorder }]}>
                    <Text style={[styles.calBtnText, { color: colors.text }]}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={selectToday} style={[styles.calBtn, { backgroundColor: colors.keyAction, borderColor: colors.glassBorder }]}>
                    <Text style={[styles.calBtnText, { color: colors.primary }]}>Today</Text>
                  </TouchableOpacity>
                </View>
              </GlassCard>
            </View>
          </Modal>
        )}
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACE.md, paddingVertical: SPACE.sm },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  topTitle: { fontSize: 18, ...FONT.headingBold },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, gap: 6, borderRadius: 9999 },
  tabText: { fontSize: 13, ...FONT.bold },
  selector: { padding: SPACE.md },
  selectorRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  selectorLabel: { fontSize: 14, ...FONT.semibold },
  selectorVal: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  selectorValText: { fontSize: 14, ...FONT.bold },
  noteInput: { flex: 1, fontSize: 14, ...FONT.body, paddingVertical: 4 },
  amountWrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: SPACE.lg },
  symbol: { fontSize: 22, ...FONT.semibold },
  amount: { fontSize: 48, ...FONT.headingBold, letterSpacing: -1 },
  previewText: { fontSize: 18, ...FONT.semibold },
  keypad: { paddingHorizontal: SPACE.md, paddingBottom: 16, gap: 8 },
  keyRow: { flexDirection: 'row', gap: 8 },
  key: { flex: 1, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  keyText: { fontSize: 20, ...FONT.semibold },
  pickerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACE.lg,
  },
  calendarCard: {
    width: '100%',
    maxWidth: 340,
    padding: SPACE.lg,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACE.md,
  },
  calendarTitle: {
    fontSize: 16,
    ...FONT.headingBold,
  },
  calNavBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  weekLabelText: {
    width: '14%',
    textAlign: 'center',
    fontSize: 12,
    ...FONT.bold,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  dayCell: {
    width: '14%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCellInner: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCellText: {
    fontSize: 13,
    ...FONT.semibold,
  },
  calendarFooter: {
    flexDirection: 'row',
    gap: 12,
    marginTop: SPACE.md,
  },
  calBtn: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  calBtnText: {
    fontSize: 14,
    ...FONT.bold,
  },
  backdrop: { ...StyleSheet.absoluteFillObject, justifyContent: 'flex-end' },
  sheet: { padding: SPACE.lg, marginHorizontal: 0, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  sheetTitle: { fontSize: 16, ...FONT.headingBold, marginBottom: 12, paddingHorizontal: 6 },
  pickerRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 6 },
  pickerName: { fontSize: 15, ...FONT.semibold },
  pickerSub: { fontSize: 12, ...FONT.body, marginTop: 2 },
  sep: { height: 1, marginHorizontal: 6 },
});
