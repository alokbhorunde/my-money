import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react-native';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import { COLORS, RADIUS, SPACE } from '../../src/theme';
import { patchSettings } from '../../src/storage';

export default function AnalyticsScreen() {
  const router = useRouter();
  const [on, setOn] = useState(true);
  const [agree, setAgree] = useState(true);

  async function next() {
    await patchSettings({ analyticsEnabled: on });
    router.push('/onboarding/tutorial');
  }

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.center}>
          <GlassCard style={styles.iconCard} radius={RADIUS.xl}>
            <ShieldCheck size={56} color={COLORS.cream} strokeWidth={1.6} />
          </GlassCard>
          <Text style={styles.title}>Privacy first</Text>
          <Text style={styles.body}>
            Your data stays on this device. Optional anonymous analytics help us improve the app.
          </Text>

          <GlassCard style={styles.toggleCard} radius={RADIUS.lg}>
            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleTitle}>Anonymous usage analytics</Text>
                <Text style={styles.toggleSub}>No personal data, ever.</Text>
              </View>
              <Switch
                testID="analytics-toggle"
                value={on}
                onValueChange={setOn}
                trackColor={{ true: COLORS.cream, false: 'rgba(255,255,255,0.18)' }}
                thumbColor={on ? '#3F3E3B' : '#EFE8A5'}
              />
            </View>
          </GlassCard>

          <TouchableOpacity testID="analytics-agree" style={styles.checkRow} onPress={() => setAgree((v) => !v)}>
            <View style={[styles.checkbox, agree && styles.checkboxOn]}>
              {agree && <View style={styles.dot} />}
            </View>
            <Text style={styles.checkText}>I agree to the Terms & Privacy Policy</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity testID="analytics-back" style={styles.ghost} onPress={() => router.back()}>
            <ArrowLeft size={20} color={COLORS.cream} />
            <Text style={styles.ghostText}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity
            testID="onboarding-analytics-next"
            onPress={next}
            style={[styles.cta, !agree && { opacity: 0.45 }]}
            disabled={!agree}
            activeOpacity={0.85}
          >
            <Text style={styles.ctaText}>Continue</Text>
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
  checkRow: { flexDirection: 'row', alignItems: 'center', marginTop: 18, gap: 10, alignSelf: 'flex-start' },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: COLORS.cream, alignItems: 'center', justifyContent: 'center' },
  checkboxOn: { backgroundColor: COLORS.cream },
  dot: { width: 10, height: 10, borderRadius: 2, backgroundColor: '#3F3E3B' },
  checkText: { color: COLORS.text, fontSize: 14 },
  footer: { flexDirection: 'row', padding: SPACE.lg, gap: 12, alignItems: 'center' },
  ghost: { paddingVertical: 14, paddingHorizontal: 18, flexDirection: 'row', gap: 6, alignItems: 'center' },
  ghostText: { color: COLORS.cream, fontSize: 15, fontWeight: '600' },
  cta: { flex: 1, backgroundColor: COLORS.cream, borderRadius: RADIUS.pill, paddingVertical: 16, paddingHorizontal: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  ctaText: { color: '#3F3E3B', fontSize: 16, fontWeight: '700' },
});
