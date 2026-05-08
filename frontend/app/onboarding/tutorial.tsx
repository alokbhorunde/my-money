import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Tags, Wallet, Receipt, ArrowRight, Sparkles } from 'lucide-react-native';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import { COLORS, RADIUS, SPACE } from '../../src/theme';
import { patchSettings } from '../../src/storage';

const SLIDES = [
  { key: 'cat', Icon: Tags, title: 'Categories', body: 'Organize spend with playful, customisable categories.' },
  { key: 'acc', Icon: Wallet, title: 'Accounts', body: 'Track cash, bank, card — every money source in one place.' },
  { key: 'rec', Icon: Receipt, title: 'Records', body: 'Log a transaction in seconds with the smart calculator keypad.' },
  { key: 'ai',  Icon: Sparkles, title: 'AI Magic', body: 'Voice entry, smart category guesses, monthly insights.' },
];

export default function TutorialScreen() {
  const router = useRouter();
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
        <View style={styles.center}>
          <GlassCard style={styles.iconCard} radius={RADIUS.xl}>
            <slide.Icon size={56} color={COLORS.cream} strokeWidth={1.6} />
          </GlassCard>
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.body}>{slide.body}</Text>

          <View style={styles.dots}>
            {SLIDES.map((s, idx) => (
              <View key={s.key} style={[styles.dot, idx === i && styles.dotActive]} />
            ))}
          </View>
        </View>

        <View style={styles.footer}>
          {!last ? (
            <TouchableOpacity testID="tutorial-skip" style={styles.ghost} onPress={async () => { await patchSettings({ onboarded: true }); router.replace('/(tabs)/records'); }}>
              <Text style={styles.ghostText}>Skip</Text>
            </TouchableOpacity>
          ) : <View style={{ width: 80 }} />}
          <TouchableOpacity testID="tutorial-next" onPress={next} style={styles.cta} activeOpacity={0.85}>
            <Text style={styles.ctaText}>{last ? 'Start' : 'Next'}</Text>
            <ArrowRight size={20} color="#3F3E3B" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, padding: SPACE.lg, alignItems: 'center', justifyContent: 'center' },
  iconCard: { padding: 32, marginBottom: 28 },
  title: { color: COLORS.text, fontSize: 30, fontWeight: '700', textAlign: 'center' },
  body: { color: COLORS.textMuted, fontSize: 15, textAlign: 'center', marginTop: 10, paddingHorizontal: SPACE.lg },
  dots: { flexDirection: 'row', gap: 8, marginTop: 28 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(239,232,165,0.25)' },
  dotActive: { backgroundColor: COLORS.cream, width: 22 },
  footer: { flexDirection: 'row', padding: SPACE.lg, gap: 12, alignItems: 'center' },
  ghost: { paddingVertical: 14, paddingHorizontal: 18 },
  ghostText: { color: COLORS.textMuted, fontSize: 15, fontWeight: '600' },
  cta: { flex: 1, backgroundColor: COLORS.cream, borderRadius: RADIUS.pill, paddingVertical: 16, paddingHorizontal: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  ctaText: { color: '#3F3E3B', fontSize: 16, fontWeight: '700' },
});
