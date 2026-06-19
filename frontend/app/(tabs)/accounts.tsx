import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { ArrowLeft, Plus, MoreHorizontal, Pencil, Trash2 } from '../../src/components/SmoothIcons';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import IconCircle from '../../src/components/IconCircle';
import BottomActionSheet from '../../src/components/BottomActionSheet';
import { RADIUS, SPACE, FONT } from '../../src/theme';
import { Account, Transaction, getAccounts, getSettings, getTransactions, saveAccounts, Settings } from '../../src/storage';
import { abbreviateMoney, formatMoney } from '../../src/utils';
import { useTheme } from '../../src/ThemeContext';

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
            <ArrowLeft size={22} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.primary }]}>Accounts</Text>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 160, paddingHorizontal: SPACE.lg }} showsVerticalScrollIndicator={false}>
          <GlassCard style={styles.summary} radius={RADIUS.xl} strong>
            <Text style={[styles.sumLabel, { color: colors.textDim }]}>Total Balance</Text>
            <Text style={[styles.sumVal, { color: total >= 0 ? colors.text : colors.red }]} numberOfLines={1} adjustsFontSizeToFit>{abbreviateMoney(sym, total, true)}</Text>
            <Text style={[styles.sumSub, { color: colors.textMuted }]}>{accounts.length} account{accounts.length === 1 ? '' : 's'}</Text>
          </GlassCard>

          {accounts.map((a) => {
            const bal = balances.get(a.id) || 0;
            return (
              <GlassCard key={a.id} style={styles.row} radius={RADIUS.lg}>
                <TouchableOpacity testID={`account-row-${a.id}`} onPress={() => onMore(a)} activeOpacity={0.7} style={{ padding: SPACE.sm }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                    <IconCircle iconKey={a.iconKey} size={44} iconSize={20} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.rowName, { color: colors.text }]}>{a.name}</Text>
                      <Text style={[styles.rowBal, { color: bal >= 0 ? colors.text : colors.red }]}>{formatMoney(sym, bal, true)}</Text>
                    </View>
                    <View style={styles.moreBtn}>
                      <MoreHorizontal size={22} color={colors.textMuted} />
                    </View>
                  </View>
                </TouchableOpacity>
              </GlassCard>
            );
          })}

          <TouchableOpacity testID="add-account-btn" style={[styles.addBtn, { borderColor: colors.glassBorder, backgroundColor: colors.keyAction }]} onPress={() => router.push('/account-edit')} activeOpacity={0.85}>
            <Plus size={20} color={colors.primary} />
            <Text style={[styles.addText, { color: colors.primary }]}>Add new account</Text>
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
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: SPACE.lg, paddingTop: 12, paddingBottom: 16 },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  title: { fontSize: 22, ...FONT.headingBold },
  summary: { padding: SPACE.lg, marginBottom: SPACE.md },
  sumLabel: { fontSize: 11, ...FONT.bold, letterSpacing: 1.2, textTransform: 'uppercase' },
  sumVal: { fontSize: 30, ...FONT.monoBold, marginTop: 8, letterSpacing: -1 },
  sumSub: { fontSize: 14, ...FONT.body, marginTop: 4 },
  row: { marginBottom: 10 },
  rowName: { fontSize: 15, ...FONT.semibold },
  rowBal: { fontSize: 15, marginTop: 4, ...FONT.monoSemibold },
  moreBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    paddingVertical: 14, marginTop: SPACE.sm, borderRadius: RADIUS.lg,
    borderWidth: 1,
  },
  addText: { fontSize: 15, ...FONT.bold },
});
