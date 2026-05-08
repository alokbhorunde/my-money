import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Plus, MoreHorizontal } from 'lucide-react-native';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import IconCircle from '../../src/components/IconCircle';
import { COLORS, RADIUS, SPACE } from '../../src/theme';
import { Category, getCategories, saveCategories } from '../../src/storage';

export default function CategoriesScreen() {
  const router = useRouter();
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
    return (
      <GlassCard key={c.id} style={styles.row} radius={RADIUS.lg}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconCircle iconKey={c.iconKey} size={42} color={c.type === 'expense' ? COLORS.red : COLORS.green} bg={`${c.type === 'expense' ? COLORS.red : COLORS.green}1F`} />
          <Text style={[styles.rowName, { flex: 1 }]}>{c.name}</Text>
          <TouchableOpacity testID={`category-more-${c.id}`} onPress={() => onMore(c)} style={styles.moreBtn}>
            <MoreHorizontal size={20} color={COLORS.textMuted} />
          </TouchableOpacity>
        </View>
      </GlassCard>
    );
  }

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Categories</Text>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 160, paddingHorizontal: SPACE.lg }}>
          <Text style={styles.section}>Expense</Text>
          {expense.map(renderRow)}
          {expense.length === 0 && <Text style={styles.empty}>No expense categories</Text>}

          <Text style={[styles.section, { marginTop: 18 }]}>Income</Text>
          {income.map(renderRow)}
          {income.length === 0 && <Text style={styles.empty}>No income categories</Text>}
        </ScrollView>

        <TouchableOpacity testID="add-category-fab" style={styles.fab} onPress={() => router.push('/category-edit')} activeOpacity={0.9}>
          <Plus size={26} color="#3F3E3B" />
        </TouchableOpacity>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: SPACE.lg, paddingTop: 6, paddingBottom: SPACE.sm },
  title: { color: COLORS.cream, fontSize: 24, fontWeight: '700' },
  section: { color: COLORS.textMuted, fontSize: 12, letterSpacing: 1.4, fontWeight: '700', textTransform: 'uppercase', marginVertical: 10 },
  row: { padding: SPACE.sm, marginBottom: 10 },
  rowName: { color: COLORS.text, fontSize: 15, fontWeight: '600' },
  moreBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  empty: { color: COLORS.textDim, paddingVertical: 8 },
  fab: {
    position: 'absolute', right: 22, bottom: 96,
    width: 60, height: 60, borderRadius: 30, backgroundColor: COLORS.cream, alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.cream, shadowOpacity: 0.55, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 10,
  },
});
