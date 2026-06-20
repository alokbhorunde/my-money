import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, ChevronDown, ChevronRight } from '../src/components/SmoothIcons';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import { RADIUS, SPACE, FONT } from '../src/theme';
import { useTheme } from '../src/ThemeContext';

const FAQS: { q: string; a: string }[] = [
  {
    q: 'Is my data private?',
    a: 'Yes. Everything you track is stored locally on your device. Myfin does not collect analytics or personal data, and nothing is sent to any server.',
  },
  {
    q: 'How do I add a transaction?',
    a: 'Tap the lime + button in the center of the bottom bar. Choose Expense, Income, or Transfer, type the amount (the keypad also works as a calculator), pick an account and category, then save.',
  },
  {
    q: 'How do I edit or delete a transaction?',
    a: 'Tap any transaction on the Records screen to open its details, then choose Edit or Delete.',
  },
  {
    q: 'What is the Overview period?',
    a: 'In Settings → Overview period you can switch the home-screen summary between Day, Week, and Month. Use the ‹ › arrows on the home screen to move between periods.',
  },
  {
    q: 'How do budgets work?',
    a: 'Open the Budget tab and add a budget for a category. Myfin tracks your spending against it for the month and warns you as you approach the limit.',
  },
  {
    q: 'Can I use multiple accounts?',
    a: 'Yes. Add cash, bank, or card accounts in the Accounts tab and assign each transaction to one. Use a Transfer to move money between accounts.',
  },
  {
    q: 'How do I back up or restore my data?',
    a: 'Go to Settings → Backup & Restore to export your data to a file, then restore it later or on a new device. You can also export records from Settings → Export records.',
  },
  {
    q: 'How do I change the currency or theme?',
    a: 'Settings → Currency lets you pick your currency symbol, and Settings → Theme switches between Light, Dark, and System appearance.',
  },
  {
    q: 'How do daily reminders work?',
    a: 'Turn on "Remind everyday" in Settings to get a daily 8 PM nudge to log your expenses. Use "Notification settings" to manage system-level permission for Myfin.',
  },
];

export default function HelpScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => (router.canGoBack() ? router.back() : router.replace('/settings'))} style={styles.backBtn}>
            <ChevronLeft size={26} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>Help & FAQ</Text>
        </View>

        <ScrollView contentContainerStyle={{ paddingHorizontal: SPACE.lg, paddingBottom: 80, gap: 10 }} showsVerticalScrollIndicator={false}>
          <Text style={[styles.intro, { color: colors.textMuted }]}>
            Answers to common questions. Tap one to expand.
          </Text>

          {FAQS.map((item, idx) => {
            const expanded = open === idx;
            return (
              <TouchableOpacity key={idx} activeOpacity={0.85} onPress={() => setOpen(expanded ? null : idx)}>
                <GlassCard style={styles.item} radius={RADIUS.lg}>
                  <View style={styles.qRow}>
                    <Text style={[styles.q, { color: colors.text }]}>{item.q}</Text>
                    {expanded
                      ? <ChevronDown size={18} color={colors.textDim} />
                      : <ChevronRight size={18} color={colors.textDim} />}
                  </View>
                  {expanded && <Text style={[styles.a, { color: colors.textMuted }]}>{item.a}</Text>}
                </GlassCard>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: SPACE.lg, paddingTop: 12, paddingBottom: 16 },
  backBtn: { width: 32, height: 40, alignItems: 'flex-start', justifyContent: 'center' },
  title: { fontSize: 24, ...FONT.headingBold, letterSpacing: -0.4 },
  intro: { fontSize: 14, ...FONT.body, marginBottom: 4 },
  item: { padding: SPACE.md },
  qRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  q: { fontSize: 15, ...FONT.semibold, flex: 1 },
  a: { fontSize: 14, ...FONT.body, lineHeight: 20, marginTop: 10 },
});
