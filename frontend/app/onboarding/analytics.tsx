import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useNavigation } from 'expo-router';
import { ShieldCheck, ArrowRight, ArrowLeft } from '../../src/components/SmoothIcons';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import Brand from '../../src/components/Brand';
import { RADIUS, SPACE, FONT } from '../../src/theme';
import { patchSettings } from '../../src/storage';
import { resetTutorial } from '../../src/components/SpotlightTutorial';
import { useTheme } from '../../src/ThemeContext';

export default function AnalyticsScreen() {
  const router = useRouter();
  const navigation = useNavigation<any>();
  const { colors } = useTheme();
  const [agree, setAgree] = useState(true);

  // Final onboarding step → enter the app. Clear the spotlight flag so the
  // coach-mark guide always runs on first onboard (and again after reset).
  async function next() {
    await patchSettings({ analyticsEnabled: false, onboarded: true });
    await resetTutorial();
    navigation.reset({ index: 0, routes: [{ name: '(tabs)' }] });
  }

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.brandTop}>
          <Brand size={28} fontSize={18} />
        </View>
        <View style={styles.center}>
          <GlassCard style={styles.iconCard} radius={RADIUS.xl}>
            <ShieldCheck size={56} color={colors.primary} strokeWidth={1.4} />
          </GlassCard>
          <Text style={[styles.title, { color: colors.text }]}>Privacy first</Text>
          <Text style={[styles.body, { color: colors.textMuted }]}>
            Everything you track stays on this device. We don&apos;t collect any analytics or personal data — ever.
          </Text>

          <View style={styles.checkRow}>
            <TouchableOpacity testID="analytics-agree" onPress={() => setAgree((v) => !v)} style={{ padding: 4 }}>
              <View style={[styles.checkbox, agree && { backgroundColor: colors.accentFill, borderColor: colors.accentFill }, !agree && { borderColor: colors.textMuted }]}>
                {agree && <View style={[styles.dot, { backgroundColor: colors.bg }]} />}
              </View>
            </TouchableOpacity>
            <Text style={[styles.checkText, { color: colors.text, flex: 1 }]}>
              I agree to the{' '}
              <Text
                style={{ color: colors.primary, textDecorationLine: 'underline' }}
                onPress={async () => {
                  try {
                    await WebBrowser.openBrowserAsync('https://htmlpreview.github.io/?https://github.com/alokbhorunde/Myfin/blob/main/index.html');
                  } catch {
                    Linking.openURL('https://htmlpreview.github.io/?https://github.com/alokbhorunde/Myfin/blob/main/index.html');
                  }
                }}
              >
                Terms & Privacy Policy
              </Text>
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity testID="analytics-back" style={styles.ghost} onPress={() => router.back()}>
            <ArrowLeft size={20} color={colors.primary} />
            <Text style={[styles.ghostText, { color: colors.primary }]}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity
            testID="onboarding-analytics-next"
            onPress={next}
            style={[styles.cta, { backgroundColor: colors.accentFill, shadowColor: colors.accentFill }, !agree && { opacity: 0.45 }]}
            disabled={!agree}
            activeOpacity={0.85}
          >
            <Text style={[styles.ctaText, { color: colors.accentOn }]}>Get Started</Text>
            <ArrowRight size={20} color={colors.accentOn} />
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
  checkRow: { flexDirection: 'row', alignItems: 'center', marginTop: 40, gap: 12, alignSelf: 'flex-start' },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 2 },
  checkText: { fontSize: 15, ...FONT.body },
  footer: { flexDirection: 'row', padding: SPACE.xl, gap: 12, alignItems: 'center' },
  ghost: { height: 56, paddingHorizontal: 16, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  ghostText: { fontSize: 16, ...FONT.semibold },
  cta: { flex: 1, height: 56, borderRadius: RADIUS.pill, paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 8 },
  ctaText: { fontSize: 17, ...FONT.bold },
});
