import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Pressable, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { X, Check } from '../src/components/SmoothIcons';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import IconCircle from '../src/components/IconCircle';
import { RADIUS, SPACE, FONT } from '../src/theme';
import { Account, getAccounts, newId, saveAccounts } from '../src/storage';
import { useTheme } from '../src/ThemeContext';

const ACC_ICONS = ['wallet', 'landmark', 'credit-card', 'piggy-bank', 'trending', 'building', 'coffee'];

export default function AccountEdit() {
  const router = useRouter();
  const { colors } = useTheme();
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
    <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={() => router.back()}>
      <Pressable onPress={(e) => e.stopPropagation()} style={styles.sheetWrap}>
        <GlassBackground style={{ flex: 1 }}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1 }}>
            <View style={styles.top}>
              <TouchableOpacity testID="acc-cancel" onPress={() => router.back()} style={styles.iconBtn}><X size={24} color={colors.primary} /></TouchableOpacity>
              <Text style={[styles.title, { color: colors.primary }]}>{editing ? 'Edit account' : 'Add account'}</Text>
              <TouchableOpacity testID="acc-save" onPress={save} style={styles.iconBtn}><Check size={24} color={colors.primary} /></TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ padding: SPACE.lg, gap: 14 }}>
              <GlassCard style={styles.field} radius={RADIUS.lg}>
                <Text style={[styles.label, { color: colors.textMuted }]}>Name</Text>
                <TextInput testID="acc-name" value={name} onChangeText={setName} placeholder="e.g. Cash" placeholderTextColor={colors.textDim} style={[styles.input, { color: colors.text }]} />
              </GlassCard>
              <GlassCard style={styles.field} radius={RADIUS.lg}>
                <Text style={[styles.label, { color: colors.textMuted }]}>Initial balance</Text>
                <TextInput testID="acc-balance" value={balance} onChangeText={setBalance} keyboardType="decimal-pad" placeholder="0" placeholderTextColor={colors.textDim} style={[styles.input, { color: colors.text }]} />
              </GlassCard>
              <GlassCard style={styles.field} radius={RADIUS.lg}>
                <Text style={[styles.label, { color: colors.textMuted }]}>Icon</Text>
                <View style={styles.iconGrid}>
                  {ACC_ICONS.map((k) => (
                    <TouchableOpacity key={k} testID={`acc-icon-${k}`} onPress={() => setIconKey(k)} activeOpacity={0.85}>
                      <IconCircle iconKey={k} size={48} color={iconKey === k ? colors.bg : colors.primary} bg={iconKey === k ? colors.primary : colors.keyAction} />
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
  backdrop: { flex: 1, justifyContent: 'flex-end' },
  sheetWrap: { height: '80%', borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl, overflow: 'hidden' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACE.md, paddingTop: 10, paddingBottom: 6 },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  title: { fontSize: 16, ...FONT.headingBold },
  field: { padding: SPACE.md, gap: 8 },
  label: { fontSize: 12, ...FONT.bold, letterSpacing: 1.2, textTransform: 'uppercase' },
  input: { fontSize: 15, ...FONT.semibold, paddingVertical: 4 },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 4 },
});
