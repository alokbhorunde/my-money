import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { X, Check, Trash2 } from '../src/components/SmoothIcons';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import { RADIUS, SPACE, FONT } from '../src/theme';
import { setBudget } from '../src/storage';
import { useTheme } from '../src/ThemeContext';

export default function BudgetEdit() {
  const router = useRouter();
  const { colors } = useTheme();
  const { categoryId, month, current } = useLocalSearchParams<{ categoryId: string; month: string; current?: string }>();
  const [amount, setAmount] = useState(current && current !== '0' ? current : '');

  async function save() {
    const v = Number(amount);
    if (!isFinite(v) || v < 0) return;
    await setBudget(categoryId, month, v);
    router.back();
  }
  async function clear() {
    await setBudget(categoryId, month, 0);
    router.back();
  }

  return (
    <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={() => router.back()}>
      <Pressable onPress={(e) => e.stopPropagation()} style={styles.sheetWrap}>
        <GlassBackground style={{ flex: 1 }}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1 }}>
            <View style={styles.top}>
              <TouchableOpacity testID="bud-cancel" onPress={() => router.back()} style={styles.iconBtn}><X size={24} color={colors.primary} /></TouchableOpacity>
              <Text style={[styles.title, { color: colors.primary }]}>Set budget</Text>
              <TouchableOpacity testID="bud-save" onPress={save} style={styles.iconBtn}><Check size={24} color={colors.primary} /></TouchableOpacity>
            </View>

            <View style={{ padding: SPACE.lg, gap: 14 }}>
              <GlassCard style={styles.field} radius={RADIUS.lg}>
                <Text style={[styles.label, { color: colors.textMuted }]}>Monthly budget</Text>
                <TextInput
                  testID="bud-amount"
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor={colors.textDim}
                  style={[styles.input, { color: colors.text }]}
                  autoFocus
                />
              </GlassCard>
              <TouchableOpacity testID="bud-clear" onPress={clear} style={styles.delBtn}>
                <Trash2 size={18} color={colors.red} />
                <Text style={[styles.delText, { color: colors.red }]}>Remove budget</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
          </KeyboardAvoidingView>
        </GlassBackground>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end' },
  sheetWrap: { height: '50%', borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl, overflow: 'hidden' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACE.md, paddingTop: 10, paddingBottom: 6 },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  title: { fontSize: 16, ...FONT.headingBold },
  field: { padding: SPACE.md, gap: 8 },
  label: { fontSize: 12, ...FONT.bold, letterSpacing: 1.2, textTransform: 'uppercase' },
  input: { fontSize: 28, ...FONT.headingBold, paddingVertical: 4 },
  delBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 14, marginTop: 8 },
  delText: { fontSize: 14, ...FONT.bold },
});
