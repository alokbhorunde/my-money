import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { ArrowLeft, MoreHorizontal } from '../../src/components/SmoothIcons';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import IconCircle from '../../src/components/IconCircle';
import { RADIUS, SPACE, FONT } from '../../src/theme';
import { Category, getCategories, saveCategories } from '../../src/storage';
import { useTheme } from '../../src/ThemeContext';

export default function CategoriesScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [cats, setCats] = useState<Category[]>([]);

  const load = useCallback(async () => { setCats(await getCategories()); }, []);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  function onMore(c: Category) {
    Alert.alert(c.name, undefined, [
      { text: 'Edit', onPress: () => router.push({ pathname: '/category-edit', params: { id: c.id } }) },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          await saveCategories(cats.filter((x) => x.id !== c.id));
          load();
        }
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  const expense = cats.filter((c) => c.type === 'expense');
  const income = cats.filter((c) => c.type === 'income');

  function renderRow(c: Category) {
    const isExp = c.type === 'expense';
    const cColor = isExp ? colors.red : colors.income;
    return (
      <GlassCard key={c.id} style={styles.row} radius={RADIUS.lg}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <IconCircle iconKey={c.iconKey} size={44} color={cColor} bg={`${cColor}15`} iconSize={20} />
          <Text style={[styles.rowName, { color: colors.text }]}>{c.name}</Text>
          <TouchableOpacity testID={`category-more-${c.id}`} onPress={() => onMore(c)} style={styles.moreBtn}>
            <MoreHorizontal size={22} color={colors.textMuted} />
          </TouchableOpacity>
        </View>
      </GlassCard>
    );
  }

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.primary }]}>Categories</Text>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 160, paddingHorizontal: SPACE.lg }} showsVerticalScrollIndicator={false}>
          <Text style={[styles.section, { color: colors.textMuted }]}>Expense</Text>
          {expense.map(renderRow)}
          {expense.length === 0 && <Text style={[styles.empty, { color: colors.textDim }]}>No expense categories</Text>}

          <Text style={[styles.section, { color: colors.textMuted, marginTop: 20 }]}>Income</Text>
          {income.map(renderRow)}
          {income.length === 0 && <Text style={[styles.empty, { color: colors.textDim }]}>No income categories</Text>}
        </ScrollView>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: SPACE.lg, paddingTop: 12, paddingBottom: 16 },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  title: { fontSize: 22, ...FONT.headingBold },
  section: { fontSize: 12, letterSpacing: 1.2, ...FONT.bold, textTransform: 'uppercase', marginVertical: 12, marginLeft: 4 },
  row: { padding: SPACE.sm, marginBottom: 10 },
  rowName: { flex: 1, fontSize: 15, ...FONT.semibold },
  moreBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  empty: { paddingVertical: 8, fontSize: 14, ...FONT.body, marginLeft: 4 },
});
