import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { X, Check, Trash2 } from 'lucide-react-native';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import { COLORS, RADIUS, SPACE } from '../src/theme';
import { setBudget } from '../src/storage';

export default function BudgetEdit() {
  const router = useRouter();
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
    <Pressable style={styles.backdrop} onPress={() => router.back()}>
      <Pressable onPress={(e) => e.stopPropagation()} style={styles.sheetWrap}>
        <GlassBackground style={{ flex: 1 }}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1 }}>
            <View style={styles.top}>
              <TouchableOpacity testID="bud-cancel" onPress={() => router.back()} style={styles.iconBtn}><X size={22} color={COLORS.cream} /></TouchableOpacity>
              <Text style={styles.title}>Set budget</Text>
              <TouchableOpacity testID="bud-save" onPress={save} style={styles.iconBtn}><Check size={22} color={COLORS.cream} /></TouchableOpacity>
            </View>

            <View style={{ padding: SPACE.lg, gap: 12 }}>
              <GlassCard style={styles.field} radius={RADIUS.lg}>
                <Text style={styles.label}>Monthly budget</Text>
                <TextInput
                  testID="bud-amount"
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor={COLORS.textDim}
                  style={styles.input}
                  autoFocus
                />
              </GlassCard>
              <TouchableOpacity testID="bud-clear" onPress={clear} style={styles.delBtn}>
                <Trash2 size={16} color={COLORS.red} />
                <Text style={styles.delText}>Remove budget</Text>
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
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheetWrap: { height: '50%', borderTopLeftRadius: 32, borderTopRightRadius: 32, overflow: 'hidden' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACE.md, paddingTop: 6 },
  iconBtn: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 21 },
  title: { color: COLORS.cream, fontSize: 16, fontWeight: '700' },
  field: { padding: SPACE.md, gap: 8 },
  label: { color: COLORS.textMuted, fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  input: { color: COLORS.text, fontSize: 28, fontWeight: '700', paddingVertical: 4 },
  delBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, marginTop: 6 },
  delText: { color: COLORS.red, fontWeight: '700' },
});
