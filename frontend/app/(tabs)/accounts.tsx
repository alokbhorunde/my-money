import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import { ChevronLeft, Plus, MoreHorizontal, Pencil, Trash2 } from '../../src/components/SmoothIcons';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import IconCircle from '../../src/components/IconCircle';
import BottomActionSheet from '../../src/components/BottomActionSheet';
import { RADIUS, SPACE, FONT } from '../../src/theme';
import { Account, Transaction, getAccounts, getSettings, getTransactions, saveAccounts, Settings } from '../../src/storage';
import { abbreviateMoney, formatMoney } from '../../src/utils';
import { useTheme } from '../../src/ThemeContext';

// Human-readable label derived from the account's iconKey (presentational only).
function accountTypeLabel(iconKey?: string): string {
  switch (iconKey) {
    case 'bank':
    case 'building':
    case 'landmark': return 'Bank account';
    case 'cash':
    case 'wallet':
    case 'banknote': return 'Cash wallet';
    case 'card':
    case 'credit-card': return 'Card';
    case 'piggy-bank':
    case 'savings': return 'Savings';
    default: return 'Account';
  }
}

export default function AccountsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [selectedAcc, setSelectedAcc] = useState<Account | null>(null);
  const [sheetVisible, setSheetVisible] = useState(false);

  const load = useCallback(async () => {
    const [a, t, s] = await Promise.all([getAccounts(), getTransactions(), getSettings()]);
    setAccounts(a); setTransactions(t); setSettings(s);
  }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const sym = settings?.currencySymbol ?? '$';

  const balances = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of accounts) map.set(a.id, a.balance);
    for (const t of transactions) {
      if (t.type === 'income') map.set(t.accountId, (map.get(t.accountId) || 0) + t.amount);
      else if (t.type === 'expense') map.set(t.accountId, (map.get(t.accountId) || 0) - t.amount);
      else if (t.type === 'transfer') {
        map.set(t.accountId, (map.get(t.accountId) || 0) - t.amount);
        if (t.toAccountId) map.set(t.toAccountId, (map.get(t.toAccountId) || 0) + t.amount);
      }
    }
    return map;
  }, [accounts, transactions]);

  const total = useMemo(() => Array.from(balances.values()).reduce((a, v) => a + v, 0), [balances]);

  function onMore(a: Account) {
    setSelectedAcc(a);
    setSheetVisible(true);
  }

  const handleDelete = async (a: Account) => {
    Alert.alert(
      'Delete Account',
      `Are you sure you want to delete "${a.name}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const left = accounts.filter((x) => x.id !== a.id);
            await saveAccounts(left);
            load();
          }
        }
      ]
    );
  };

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ChevronLeft size={26} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>Accounts</Text>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 160, paddingHorizontal: SPACE.lg }} showsVerticalScrollIndicator={false}>
          {/* Total balance — lime gradient hero */}
          <View style={[styles.summaryWrap, { borderColor: `${colors.accent}30` }]}>
            <LinearGradient
              colors={[colors.limeDim, colors.glassFill]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Text style={[styles.sumLabel, { color: colors.accent }]}>TOTAL BALANCE</Text>
            <Text style={[styles.sumVal, { color: total >= 0 ? colors.text : colors.red }]} numberOfLines={1} adjustsFontSizeToFit>{abbreviateMoney(sym, total, true)}</Text>
            <Text style={[styles.sumSub, { color: colors.textMuted }]}>across {accounts.length} account{accounts.length === 1 ? '' : 's'}</Text>
          </View>

          <View style={{ gap: 12, marginTop: SPACE.lg }}>
            {accounts.map((a) => {
              const bal = balances.get(a.id) || 0;
              return (
                <GlassCard key={a.id} style={styles.row} radius={RADIUS.lg}>
                  <TouchableOpacity testID={`account-row-${a.id}`} onPress={() => onMore(a)} activeOpacity={0.7} style={styles.rowInner}>
                    <IconCircle iconKey={a.iconKey} size={46} iconSize={22} />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={[styles.rowName, { color: colors.text }]} numberOfLines={1}>{a.name}</Text>
                      <Text style={[styles.rowSub, { color: colors.textMuted }]} numberOfLines={1}>{accountTypeLabel(a.iconKey)}</Text>
                    </View>
                    <Text style={[styles.rowBal, { color: bal >= 0 ? colors.text : colors.red }]}>{formatMoney(sym, bal, true, true)}</Text>
                    <TouchableOpacity onPress={() => onMore(a)} style={styles.moreBtn} hitSlop={8}>
                      <MoreHorizontal size={20} color={colors.textMuted} />
                    </TouchableOpacity>
                  </TouchableOpacity>
                </GlassCard>
              );
            })}
          </View>

          <TouchableOpacity testID="add-account-btn" style={[styles.addBtn, { borderColor: colors.glassBorder }]} onPress={() => router.push('/account-edit')} activeOpacity={0.85}>
            <Plus size={20} color={colors.accent} />
            <Text style={[styles.addText, { color: colors.accent }]}>Add new account</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>

      <BottomActionSheet
        visible={sheetVisible}
        onClose={() => setSheetVisible(false)}
        title={selectedAcc?.name || ''}
        subtitle={selectedAcc ? `Balance: ${formatMoney(sym, balances.get(selectedAcc.id) || 0, true)}` : ''}
        options={[
          {
            label: 'Edit',
            icon: (color) => <Pencil size={20} color={color} />,
            onPress: () => {
              if (selectedAcc) {
                router.push({ pathname: '/account-edit', params: { id: selectedAcc.id } });
              }
            }
          },
          {
            label: 'Delete',
            icon: (color) => <Trash2 size={20} color={color} />,
            onPress: () => {
              if (selectedAcc) {
                handleDelete(selectedAcc);
              }
            },
            isDestructive: true
          }
        ]}
      />
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: SPACE.lg, paddingTop: 12, paddingBottom: 16 },
  backBtn: { width: 32, height: 40, alignItems: 'flex-start', justifyContent: 'center' },
  title: { fontSize: 24, ...FONT.headingBold, letterSpacing: -0.4 },
  summaryWrap: { padding: SPACE.xl, borderRadius: RADIUS.screen, borderWidth: 1, overflow: 'hidden' },
  sumLabel: { fontSize: 11, ...FONT.monoSemibold, letterSpacing: 1, marginBottom: 12 },
  sumVal: { fontSize: 38, ...FONT.monoBold, letterSpacing: -1 },
  sumSub: { fontSize: 14, ...FONT.body, marginTop: 8 },
  row: { },
  rowInner: { flexDirection: 'row', alignItems: 'center', gap: 15, padding: SPACE.md },
  rowName: { fontSize: 16, ...FONT.semibold },
  rowSub: { fontSize: 13, ...FONT.mono, marginTop: 2 },
  rowBal: { fontSize: 16, ...FONT.monoSemibold },
  moreBtn: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    paddingVertical: 18, marginTop: SPACE.md, borderRadius: RADIUS.lg,
    borderWidth: 1.5, borderStyle: 'dashed',
  },
  addText: { fontSize: 15, ...FONT.bold },
});
