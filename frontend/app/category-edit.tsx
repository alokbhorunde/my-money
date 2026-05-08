import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Pressable, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { X, Check } from 'lucide-react-native';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import IconCircle from '../src/components/IconCircle';
import { COLORS, RADIUS, SPACE } from '../src/theme';
import { Category, getCategories, newId, saveCategories } from '../src/storage';
import { ICON_KEYS } from '../src/icons';

export default function CategoryEdit() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = !!id;
  const [name, setName] = useState('');
  const [type, setType] = useState<'expense' | 'income'>('expense');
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
    <Pressable style={styles.backdrop} onPress={() => router.back()}>
      <Pressable onPress={(e) => e.stopPropagation()} style={styles.sheetWrap}>
        <GlassBackground style={{ flex: 1 }}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1 }}>
            <View style={styles.top}>
              <TouchableOpacity testID="cat-cancel" onPress={() => router.back()} style={styles.iconBtn}><X size={22} color={COLORS.cream} /></TouchableOpacity>
              <Text style={styles.title}>{editing ? 'Edit category' : 'Add category'}</Text>
              <TouchableOpacity testID="cat-save" onPress={save} style={styles.iconBtn}><Check size={22} color={COLORS.cream} /></TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ padding: SPACE.lg, gap: 12 }}>
              <GlassCard style={styles.field} radius={RADIUS.lg}>
                <Text style={styles.label}>Name</Text>
                <TextInput testID="cat-name" value={name} onChangeText={setName} placeholder="e.g. Coffee" placeholderTextColor={COLORS.textDim} style={styles.input} />
              </GlassCard>

              <GlassCard style={styles.field} radius={RADIUS.lg}>
                <Text style={styles.label}>Type</Text>
                <View style={styles.typeRow}>
                  {(['expense', 'income'] as const).map((t) => (
                    <TouchableOpacity
                      key={t}
                      testID={`cat-type-${t}`}
                      onPress={() => setType(t)}
                      style={[styles.typeBtn, type === t && { backgroundColor: t === 'expense' ? COLORS.red : COLORS.green }]}
                      activeOpacity={0.85}
                    >
                      <Text style={[styles.typeText, type === t && { color: '#3F3E3B' }]}>{t === 'expense' ? 'Expense' : 'Income'}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </GlassCard>

              <GlassCard style={styles.field} radius={RADIUS.lg}>
                <Text style={styles.label}>Icon</Text>
                <View style={styles.iconGrid}>
                  {ICON_KEYS.map((k) => (
                    <TouchableOpacity key={k} testID={`cat-icon-${k}`} onPress={() => setIconKey(k)} activeOpacity={0.85}>
                      <IconCircle iconKey={k} size={44} color={iconKey === k ? '#3F3E3B' : COLORS.cream} bg={iconKey === k ? COLORS.cream : undefined} />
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
  sheetWrap: { height: '85%', borderTopLeftRadius: 32, borderTopRightRadius: 32, overflow: 'hidden' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACE.md, paddingTop: 6 },
  iconBtn: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 21 },
  title: { color: COLORS.cream, fontSize: 16, fontWeight: '700' },
  field: { padding: SPACE.md, gap: 8 },
  label: { color: COLORS.textMuted, fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  input: { color: COLORS.text, fontSize: 18, fontWeight: '600', paddingVertical: 4 },
  typeRow: { flexDirection: 'row', gap: 10 },
  typeBtn: { flex: 1, paddingVertical: 10, borderRadius: 9999, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)' },
  typeText: { color: COLORS.text, fontWeight: '700' },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
});
