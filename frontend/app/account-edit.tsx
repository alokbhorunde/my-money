import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Pressable, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { X, Check } from 'lucide-react-native';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import IconCircle from '../src/components/IconCircle';
import { COLORS, RADIUS, SPACE } from '../src/theme';
import { Account, getAccounts, newId, saveAccounts } from '../src/storage';
import { ICON_KEYS } from '../src/icons';

const ACC_ICONS = ['wallet', 'landmark', 'credit-card', 'piggy-bank', 'trending', 'building', 'coffee'];

export default function AccountEdit() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = !!id;
  const [name, setName] = useState('');
  const [balance, setBalance] = useState('0');
  const [iconKey, setIconKey] = useState('wallet');

  useEffect(() => {
    (async () => {
      if (!id) return;
      const all = await getAccounts();
      const a = all.find((x) => x.id === id);
      if (a) { setName(a.name); setBalance(String(a.balance)); setIconKey(a.iconKey); }
    })();
  }, [id]);

  async function save() {
    if (!name.trim()) return;
    const bal = Number(balance) || 0;
    const all = await getAccounts();
    if (editing) {
      const next = all.map((x) => x.id === id ? { ...x, name: name.trim(), balance: bal, iconKey } : x);
      await saveAccounts(next);
    } else {
      const a: Account = { id: newId(), name: name.trim(), balance: bal, iconKey };
      await saveAccounts([a, ...all]);
    }
    router.back();
  }

  return (
    <Pressable style={styles.backdrop} onPress={() => router.back()}>
      <Pressable onPress={(e) => e.stopPropagation()} style={styles.sheetWrap}>
        <GlassBackground style={{ flex: 1 }}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1 }}>
            <View style={styles.top}>
              <TouchableOpacity testID="acc-cancel" onPress={() => router.back()} style={styles.iconBtn}><X size={22} color={COLORS.cream} /></TouchableOpacity>
              <Text style={styles.title}>{editing ? 'Edit account' : 'Add account'}</Text>
              <TouchableOpacity testID="acc-save" onPress={save} style={styles.iconBtn}><Check size={22} color={COLORS.cream} /></TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ padding: SPACE.lg, gap: 12 }}>
              <GlassCard style={styles.field} radius={RADIUS.lg}>
                <Text style={styles.label}>Name</Text>
                <TextInput testID="acc-name" value={name} onChangeText={setName} placeholder="e.g. Cash" placeholderTextColor={COLORS.textDim} style={styles.input} />
              </GlassCard>
              <GlassCard style={styles.field} radius={RADIUS.lg}>
                <Text style={styles.label}>Initial balance</Text>
                <TextInput testID="acc-balance" value={balance} onChangeText={setBalance} keyboardType="decimal-pad" placeholder="0" placeholderTextColor={COLORS.textDim} style={styles.input} />
              </GlassCard>
              <GlassCard style={styles.field} radius={RADIUS.lg}>
                <Text style={styles.label}>Icon</Text>
                <View style={styles.iconGrid}>
                  {ACC_ICONS.map((k) => (
                    <TouchableOpacity key={k} testID={`acc-icon-${k}`} onPress={() => setIconKey(k)} activeOpacity={0.85}>
                      <IconCircle iconKey={k} size={48} color={iconKey === k ? '#3F3E3B' : COLORS.cream} bg={iconKey === k ? COLORS.cream : undefined} />
                    </TouchableOpacity>
                  ))}
                </View>
              </GlassCard>
            </ScrollView>
          </SafeAreaView>
          </KeyboardAvoidingView>
        </GlassBackground>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheetWrap: { height: '80%', borderTopLeftRadius: 32, borderTopRightRadius: 32, overflow: 'hidden' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACE.md, paddingTop: 6 },
  iconBtn: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 21 },
  title: { color: COLORS.cream, fontSize: 16, fontWeight: '700' },
  field: { padding: SPACE.md, gap: 8 },
  label: { color: COLORS.textMuted, fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  input: { color: COLORS.text, fontSize: 18, fontWeight: '600', paddingVertical: 4 },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 4 },
});
