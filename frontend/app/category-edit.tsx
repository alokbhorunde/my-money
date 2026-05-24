import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Pressable, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { X, Check } from '../src/components/SmoothIcons';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import IconCircle from '../src/components/IconCircle';
import { RADIUS, SPACE, FONT } from '../src/theme';
import { Category, getCategories, newId, saveCategories } from '../src/storage';
import { ICON_KEYS } from '../src/icons'; // Smooth rounded icons
import { useTheme } from '../src/ThemeContext';

export default function CategoryEdit() {
  const router = useRouter();
  const { colors } = useTheme();
  const { id, defaultType } = useLocalSearchParams<{ id?: string; defaultType?: 'expense' | 'income' }>();
  const editing = !!id;
  const [name, setName] = useState('');
  const [type, setType] = useState<'expense' | 'income'>(defaultType === 'income' ? 'income' : 'expense');
  const [iconKey, setIconKey] = useState('circle');

  useEffect(() => {
    (async () => {
      if (!id) return;
      const all = await getCategories();
      const c = all.find((x) => x.id === id);
      if (c) { setName(c.name); setType(c.type); setIconKey(c.iconKey); }
    })();
  }, [id]);

  async function save() {
    if (!name.trim()) return;
    const all = await getCategories();
    if (editing) {
      const next = all.map((x) => x.id === id ? { ...x, name: name.trim(), type, iconKey } : x);
      await saveCategories(next);
    } else {
      const c: Category = { id: newId(), name: name.trim(), type, iconKey };
      await saveCategories([c, ...all]);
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
              <TouchableOpacity testID="cat-cancel" onPress={() => router.back()} style={styles.iconBtn}><X size={24} color={colors.primary} /></TouchableOpacity>
              <Text style={[styles.title, { color: colors.primary }]}>{editing ? 'Edit category' : 'Add category'}</Text>
              <TouchableOpacity testID="cat-save" onPress={save} style={styles.iconBtn}><Check size={24} color={colors.primary} /></TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ padding: SPACE.lg, gap: 14 }}>
              <GlassCard style={styles.field} radius={RADIUS.lg}>
                <Text style={[styles.label, { color: colors.textMuted }]}>Name</Text>
                <TextInput testID="cat-name" value={name} onChangeText={setName} placeholder="e.g. Coffee" placeholderTextColor={colors.textDim} style={[styles.input, { color: colors.text }]} />
              </GlassCard>

              <GlassCard style={styles.field} radius={RADIUS.lg}>
                <Text style={[styles.label, { color: colors.textMuted }]}>Type</Text>
                <View style={styles.typeRow}>
                  {(['expense', 'income'] as const).map((t) => (
                    <TouchableOpacity
                      key={t}
                      testID={`cat-type-${t}`}
                      onPress={() => setType(t)}
                      style={[styles.typeBtn, type === t && { backgroundColor: t === 'expense' ? colors.red : colors.income }]}
                      activeOpacity={0.85}
                    >
                      <Text style={[styles.typeText, { color: type === t ? colors.bg : colors.text }]}>{t === 'expense' ? 'Expense' : 'Income'}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </GlassCard>

              <GlassCard style={styles.field} radius={RADIUS.lg}>
                <Text style={[styles.label, { color: colors.textMuted }]}>Icon</Text>
                <View style={styles.iconGrid}>
                  {ICON_KEYS.map((k) => (
                    <TouchableOpacity key={k} testID={`cat-icon-${k}`} onPress={() => setIconKey(k)} activeOpacity={0.85}>
                      <IconCircle iconKey={k} size={44} color={iconKey === k ? colors.bg : colors.primary} bg={iconKey === k ? colors.primary : colors.keyAction} iconSize={20} />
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
  sheetWrap: { height: '85%', borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl, overflow: 'hidden' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACE.md, paddingTop: 10, paddingBottom: 6 },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  title: { fontSize: 16, ...FONT.headingBold },
  field: { padding: SPACE.md, gap: 8 },
  label: { fontSize: 12, ...FONT.bold, letterSpacing: 1.2, textTransform: 'uppercase' },
  input: { fontSize: 15, ...FONT.semibold, paddingVertical: 4 },
  typeRow: { flexDirection: 'row', gap: 10 },
  typeBtn: { flex: 1, paddingVertical: 10, borderRadius: 9999, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)' },
  typeText: { fontSize: 13, ...FONT.bold },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 4 },
});
