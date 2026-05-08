import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Plus, MoreHorizontal } from 'lucide-react-native';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import IconCircle from '../../src/components/IconCircle';
import { COLORS, RADIUS, SPACE } from '../../src/theme';
import { Account, Transaction, getAccounts, getSettings, getTransactions, saveAccounts, Settings } from '../../src/storage';
import { formatMoney } from '../../src/utils';

export default function AccountsScreen() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);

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
    Alert.alert(a.name, undefined, [
      { text: 'Edit', onPress: () => router.push({ pathname: '/account-edit', params: { id: a.id } }) },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          const left = accounts.filter((x) => x.id !== a.id);
          await saveAccounts(left);
          load();
        }
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Accounts</Text>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 140, paddingHorizontal: SPACE.lg }}>
          <GlassCard style={styles.summary} radius={RADIUS.xl}>
            <Text style={styles.sumLabel}>Total Balance</Text>
            <Text style={[styles.sumVal, { color: total >= 0 ? COLORS.cream : COLORS.red }]}>{formatMoney(sym, total, true)}</Text>
            <Text style={styles.sumSub}>{accounts.length} account{accounts.length === 1 ? '' : 's'}</Text>
          </GlassCard>

          {accounts.map((a) => {
            const bal = balances.get(a.id) || 0;
            return (
              <GlassCard key={a.id} style={styles.row} radius={RADIUS.lg}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                  <IconCircle iconKey={a.iconKey} size={52} iconSize={24} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowName}>{a.name}</Text>
                    <Text style={[styles.rowBal, { color: bal >= 0 ? COLORS.text : COLORS.red }]}>{formatMoney(sym, bal, true)}</Text>
                  </View>
                  <TouchableOpacity testID={`account-more-${a.id}`} onPress={() => onMore(a)} style={styles.moreBtn}>
                    <MoreHorizontal size={20} color={COLORS.textMuted} />
                  </TouchableOpacity>
                </View>
              </GlassCard>
            );
          })}

          <TouchableOpacity testID="add-account-btn" style={styles.addBtn} onPress={() => router.push('/account-edit')} activeOpacity={0.85}>
            <Plus size={20} color={COLORS.cream} />
            <Text style={styles.addText}>Add new account</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: SPACE.lg, paddingTop: 6, paddingBottom: SPACE.xs },
  title: { color: COLORS.cream, fontSize: 24, fontWeight: '700' },
  summary: { padding: SPACE.lg, marginVertical: SPACE.md },
  sumLabel: { color: COLORS.textDim, fontSize: 12, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' },
  sumVal: { fontSize: 30, fontWeight: '700', marginTop: 6 },
  sumSub: { color: COLORS.textMuted, fontSize: 13, marginTop: 4 },
  row: { padding: SPACE.md, marginBottom: 10 },
  rowName: { color: COLORS.text, fontSize: 15, fontWeight: '600' },
  rowBal: { fontSize: 14, marginTop: 4, fontWeight: '700' },
  moreBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 16, marginTop: SPACE.sm, borderRadius: RADIUS.lg,
    borderWidth: 1, borderColor: COLORS.glassBorder, backgroundColor: 'rgba(239,232,165,0.08)',
  },
  addText: { color: COLORS.cream, fontSize: 15, fontWeight: '700' },
});
