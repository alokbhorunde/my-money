import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowRight, ArrowLeft, BellRing } from 'lucide-react-native';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import { COLORS, RADIUS, SPACE } from '../../src/theme';
import { getSettings, patchSettings } from '../../src/storage';

export default function ReminderScreen() {
  const router = useRouter();
  const [on, setOn] = useState(false);
  useEffect(() => { getSettings().then((s) => setOn(s.reminderEnabled)); }, []);

  async function next() {
    await patchSettings({ reminderEnabled: on });
    router.push('/onboarding/analytics');
  }

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.center}>
          <GlassCard style={styles.iconCard} radius={RADIUS.xl}>
            <BellRing size={56} color={COLORS.cream} strokeWidth={1.6} />
          </GlassCard>
          <Text style={styles.title}>Build a habit</Text>
          <Text style={styles.body}>Want a gentle daily nudge to log your expenses? It only takes 5 seconds.</Text>

          <GlassCard style={styles.toggleCard} radius={RADIUS.lg}>
            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>Daily reminder</Text>
                <Text style={styles.toggleSub}>We'll remind you each evening.</Text>
              </View>
              <Switch
                testID="onboarding-reminder-toggle"
                value={on}
                onValueChange={setOn}
                trackColor={{ true: COLORS.cream, false: 'rgba(255,255,255,0.18)' }}
                thumbColor={on ? '#3F3E3B' : '#EFE8A5'}
              />
            </View>
          </GlassCard>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity testID="reminder-back" style={styles.ghost} onPress={() => router.back()}>
            <ArrowLeft size={20} color={COLORS.cream} />
            <Text style={styles.ghostText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity testID="onboarding-reminder-next" onPress={next} style={styles.cta} activeOpacity={0.85}>
            <Text style={styles.ctaText}>Next</Text>
            <ArrowRight size={20} color="#3F3E3B" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, padding: SPACE.lg, alignItems: 'center', justifyContent: 'center' },
  iconCard: { padding: 28, marginBottom: 28 },
  title: { color: COLORS.text, fontSize: 30, fontWeight: '700', textAlign: 'center' },
  body: { color: COLORS.textMuted, fontSize: 15, textAlign: 'center', marginTop: 10, paddingHorizontal: SPACE.lg },
  toggleCard: { marginTop: 32, alignSelf: 'stretch', padding: SPACE.md },
  toggleRow: { flexDirection: 'row', alignItems: 'center', padding: 8, gap: 12 },
  toggleTitle: { color: COLORS.text, fontSize: 16, fontWeight: '600' },
  toggleSub: { color: COLORS.textDim, fontSize: 13, marginTop: 4 },
  footer: { flexDirection: 'row', padding: SPACE.lg, gap: 12, alignItems: 'center' },
  ghost: { paddingVertical: 14, paddingHorizontal: 18, flexDirection: 'row', gap: 6, alignItems: 'center' },
  ghostText: { color: COLORS.cream, fontSize: 15, fontWeight: '600' },
  cta: { flex: 1, backgroundColor: COLORS.cream, borderRadius: RADIUS.pill, paddingVertical: 16, paddingHorizontal: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  ctaText: { color: '#3F3E3B', fontSize: 16, fontWeight: '700' },
});
