import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Tags, Receipt, ArrowRight, Cash } from '../../src/components/SmoothIcons';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import Brand from '../../src/components/Brand';
import { RADIUS, SPACE, FONT } from '../../src/theme';
import { patchSettings } from '../../src/storage';
import { useTheme } from '../../src/ThemeContext';

const SLIDES = [
  { key: 'cat', Icon: Tags, title: 'Categories', body: 'Organize spend with playful, customisable categories.' },
  { key: 'acc', Icon: Cash, title: 'Accounts', body: 'Track cash, bank, card — every money source in one place.' },
  { key: 'rec', Icon: Receipt, title: 'Records', body: 'Log a transaction in seconds with the smart calculator keypad.' },
];

export default function TutorialScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [i, setI] = useState(0);
  const slide = SLIDES[i];
  const last = i === SLIDES.length - 1;

  async function next() {
    if (!last) { setI(i + 1); return; }
    await patchSettings({ onboarded: true });
    router.replace('/(tabs)/records');
  }

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.brandTop}>
          <Brand size={28} fontSize={18} />
        </View>
        <View style={styles.center}>
          <GlassCard style={styles.iconCard} radius={RADIUS.xl}>
            <slide.Icon size={56} color={colors.primary} strokeWidth={1.4} />
          </GlassCard>
          <Text style={[styles.title, { color: colors.text }]}>{slide.title}</Text>
          <Text style={[styles.body, { color: colors.textMuted }]}>{slide.body}</Text>

          <View style={styles.dots}>
            {SLIDES.map((s, idx) => (
              <View key={s.key} style={[styles.dot, { backgroundColor: colors.glassBorder }, idx === i && [styles.dotActive, { backgroundColor: colors.primary }]]} />
            ))}
          </View>
        </View>

        <View style={styles.footer}>
          {!last ? (
            <TouchableOpacity testID="tutorial-skip" style={styles.ghost} onPress={async () => { await patchSettings({ onboarded: true }); router.replace('/(tabs)/records'); }}>
              <Text style={[styles.ghostText, { color: colors.textMuted }]}>Skip</Text>
            </TouchableOpacity>
          ) : <View style={{ width: 80 }} />}
          <TouchableOpacity testID="tutorial-next" onPress={next} style={[styles.cta, { backgroundColor: colors.primary, shadowColor: isDark ? colors.primary : 'rgba(0,0,0,0.3)' }]} activeOpacity={0.85}>
            <Text style={[styles.ctaText, { color: isDark ? colors.bgDeep : colors.bg }]}>{last ? 'Start' : 'Next'}</Text>
            <ArrowRight size={20} color={isDark ? colors.bgDeep : colors.bg} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  brandTop: { alignItems: 'center', paddingTop: SPACE.lg },
  center: { flex: 1, padding: SPACE.lg, alignItems: 'center', justifyContent: 'center' },
  iconCard: { padding: 32, marginBottom: 32 },
  title: { fontSize: 30, ...FONT.headingBold, textAlign: 'center' },
  body: { fontSize: 16, ...FONT.body, textAlign: 'center', marginTop: 12, paddingHorizontal: SPACE.lg },
  dots: { flexDirection: 'row', gap: 10, marginTop: 36 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dotActive: { width: 24 },
  footer: { flexDirection: 'row', padding: SPACE.xl, gap: 12, alignItems: 'center' },
  ghost: { paddingVertical: 14, paddingHorizontal: 16 },
  ghostText: { fontSize: 16, ...FONT.semibold },
  cta: { flex: 1, borderRadius: RADIUS.pill, paddingVertical: 18, paddingHorizontal: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, shadowOpacity: 0.4, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 8 },
  ctaText: { fontSize: 18, ...FONT.bold },
});
