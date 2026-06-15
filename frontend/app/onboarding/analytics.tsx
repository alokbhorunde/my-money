import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch, Linking } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ShieldCheck, ArrowRight, ArrowLeft } from '../../src/components/SmoothIcons';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import Brand from '../../src/components/Brand';
import { RADIUS, SPACE, FONT } from '../../src/theme';
import { patchSettings } from '../../src/storage';
import { useTheme } from '../../src/ThemeContext';

export default function AnalyticsScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [on, setOn] = useState(true);
  const [agree, setAgree] = useState(true);

  async function next() {
    await patchSettings({ analyticsEnabled: on });
    router.push('/onboarding/tutorial');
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
            Your data stays on this device. Optional anonymous analytics help us improve the app.
          </Text>

          <GlassCard style={styles.toggleCard} radius={RADIUS.lg}>
            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.toggleTitle, { color: colors.text }]}>Anonymous usage analytics</Text>
                <Text style={[styles.toggleSub, { color: colors.textDim }]}>No personal data, ever.</Text>
              </View>
              <Switch
                testID="analytics-toggle"
                value={on}
                onValueChange={setOn}
                trackColor={{ true: colors.primary, false: colors.glassBorder }}
                thumbColor={on ? colors.bg : colors.textDim}
              />
            </View>
          </GlassCard>

          <View style={styles.checkRow}>
            <TouchableOpacity testID="analytics-agree" onPress={() => setAgree((v) => !v)} style={{ padding: 4 }}>
              <View style={[styles.checkbox, agree && { backgroundColor: colors.primary, borderColor: colors.primary }, !agree && { borderColor: colors.textMuted }]}>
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
            style={[styles.cta, { backgroundColor: colors.primary, shadowColor: isDark ? colors.primary : 'rgba(0,0,0,0.3)' }, !agree && { opacity: 0.45 }]}
            disabled={!agree}
            activeOpacity={0.85}
          >
            <Text style={[styles.ctaText, { color: isDark ? colors.bgDeep : colors.bg }]}>Continue</Text>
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
  toggleCard: { marginTop: 40, alignSelf: 'stretch', padding: SPACE.md },
  toggleRow: { flexDirection: 'row', alignItems: 'center', padding: 8, gap: 14 },
  toggleTitle: { fontSize: 18, ...FONT.semibold },
  toggleSub: { fontSize: 14, ...FONT.body, marginTop: 4 },
  checkRow: { flexDirection: 'row', alignItems: 'center', marginTop: 24, gap: 12, alignSelf: 'flex-start' },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 2 },
  checkText: { fontSize: 15, ...FONT.body },
  footer: { flexDirection: 'row', padding: SPACE.xl, gap: 12, alignItems: 'center' },
  ghost: { paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', gap: 6, alignItems: 'center' },
  ghostText: { fontSize: 16, ...FONT.semibold },
  cta: { flex: 1, borderRadius: RADIUS.pill, paddingVertical: 18, paddingHorizontal: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, shadowOpacity: 0.4, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 8 },
  ctaText: { fontSize: 18, ...FONT.bold },
});
