import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { X, Check, Trash2 } from '../src/components/SmoothIcons';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import { RADIUS, SPACE, FONT } from '../src/theme';
import { setBudget, getSettings } from '../src/storage';
import { useTheme } from '../src/ThemeContext';

export default function BudgetEdit() {
  const router = useRouter();
  const { colors } = useTheme();
  const { categoryId, month, current } = useLocalSearchParams<{ categoryId: string; month: string; current?: string }>();
  const [amount, setAmount] = useState(current && current !== '0' ? current : '');
  const [sym, setSym] = useState('$');

  useEffect(() => {
    (async () => {
      const s = await getSettings();
      if (s?.currencySymbol) setSym(s.currencySymbol);
    })();
  }, []);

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

  function press(k: string) {
    setAmount((prev) => {
      if (k === 'C') return '';
      if (k === '⌫') return prev.slice(0, -1);
      if (k === '.') {
        if (prev.includes('.')) return prev;
        if (!prev) return '0.';
      }
      if (k === '0') {
        if (prev === '0') return prev;
        if (!prev) return '0';
      }
      return prev + k;
    });
  }

  return (
    <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={() => router.back()}>
      <Pressable onPress={(e) => e.stopPropagation()} style={styles.sheetWrap}>
        <GlassBackground style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
            <View style={styles.top}>
              <TouchableOpacity testID="bud-cancel" onPress={() => router.back()} style={styles.iconBtn}>
                <X size={24} color={colors.primary} />
              </TouchableOpacity>
              <Text style={[styles.title, { color: colors.primary }]}>Set budget</Text>
              <TouchableOpacity testID="bud-save" onPress={save} style={styles.iconBtn}>
                <Check size={24} color={colors.primary} />
              </TouchableOpacity>
            </View>

            <View style={{ paddingHorizontal: SPACE.lg, paddingTop: 10, gap: 12 }}>
              <GlassCard style={styles.field} radius={RADIUS.lg}>
                <Text style={[styles.label, { color: colors.textMuted }]}>Monthly budget</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
                  <Text style={{ fontSize: 28, ...FONT.headingBold, color: colors.primary }}>{sym}</Text>
                  <Text style={[styles.amountText, { color: colors.text }]} numberOfLines={1}>
                    {amount || '0'}
                  </Text>
                </View>
              </GlassCard>

              <TouchableOpacity testID="bud-clear" onPress={clear} style={styles.delBtn}>
                <Trash2 size={16} color={colors.red} />
                <Text style={[styles.delText, { color: colors.red }]}>Remove budget</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.keypad}>
              {[
                ['1', '2', '3', '⌫'],
                ['4', '5', '6', 'C'],
                ['7', '8', '9', '.'],
                ['0', 'save']
              ].map((row, ri) => (
                <View key={ri} style={styles.keyRow}>
                  {row.map((k) => {
                    if (k === 'save') {
                      return (
                        <TouchableOpacity
                          key={k}
                          testID="keypad-save"
                          style={[styles.key, { backgroundColor: colors.primary, borderColor: colors.primary, flex: 2 }]}
                          onPress={save}
                          activeOpacity={0.85}
                        >
                          <Check size={24} color={colors.bg} />
                        </TouchableOpacity>
                      );
                    }
                    const isOp = ['⌫', 'C', '.'].includes(k);
                    const isZero = k === '0';
                    return (
                      <TouchableOpacity
                        key={k}
                        testID={`key-${k}`}
                        style={[
                          styles.key,
                          { backgroundColor: colors.keyBg, borderColor: colors.glassBorder },
                          isOp && { backgroundColor: colors.keyAction },
                          isZero && { flex: 2 }
                        ]}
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
          </SafeAreaView>
        </GlassBackground>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end' },
  sheetWrap: { height: '70%', borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl, overflow: 'hidden' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACE.md, paddingTop: 10, paddingBottom: 6 },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  title: { fontSize: 16, ...FONT.headingBold },
  field: { padding: SPACE.md, gap: 4 },
  label: { fontSize: 11, ...FONT.bold, letterSpacing: 1.2, textTransform: 'uppercase' },
  amountText: { fontSize: 28, ...FONT.headingBold, flex: 1 },
  delBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 10 },
  delText: { fontSize: 13, ...FONT.bold },
  keypad: { paddingHorizontal: SPACE.md, marginTop: 'auto', marginBottom: 16, gap: 8 },
  keyRow: { flexDirection: 'row', gap: 8 },
  key: { flex: 1, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  keyText: { fontSize: 18, ...FONT.semibold },
});
