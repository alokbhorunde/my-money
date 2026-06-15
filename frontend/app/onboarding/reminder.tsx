import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowRight, ArrowLeft, BellRing } from '../../src/components/SmoothIcons';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import Brand from '../../src/components/Brand';
import { RADIUS, SPACE, FONT } from '../../src/theme';
import { getSettings, patchSettings } from '../../src/storage';
import { useTheme } from '../../src/ThemeContext';
import { requestNotificationPermissions, scheduleDailyReminder, cancelAllReminders } from '../../src/notifications';

export default function ReminderScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [on, setOn] = useState(true);

  useEffect(() => {
    (async () => {
      const granted = await requestNotificationPermissions();
      if (granted) {
        await scheduleDailyReminder();
        setOn(true);
        await patchSettings({ reminderEnabled: true });
      } else {
        setOn(false);
        await patchSettings({ reminderEnabled: false });
      }
    })();
  }, []);

  async function handleToggle(value: boolean) {
    if (value) {
      const granted = await requestNotificationPermissions();
      if (granted) {
        await scheduleDailyReminder();
        setOn(true);
      } else {
        setOn(false);
      }
    } else {
      await cancelAllReminders();
      setOn(false);
    }
  }

  async function next() {
    await patchSettings({ reminderEnabled: on });
    router.push('/onboarding/analytics');
  }

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.brandTop}>
          <Brand size={28} fontSize={18} />
        </View>
        <View style={styles.center}>
          <GlassCard style={styles.iconCard} radius={RADIUS.xl}>
            <BellRing size={56} color={colors.primary} strokeWidth={1.4} />
          </GlassCard>
          <Text style={[styles.title, { color: colors.text }]}>Build a habit</Text>
          <Text style={[styles.body, { color: colors.textMuted }]}>Want a gentle daily nudge to log your expenses? It only takes 5 seconds.</Text>

          <GlassCard style={styles.toggleCard} radius={RADIUS.lg}>
            <View style={styles.toggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.toggleTitle, { color: colors.text }]}>Daily reminder</Text>
              </View>
              <Switch
                testID="onboarding-reminder-toggle"
                value={on}
                onValueChange={handleToggle}
                trackColor={{ true: colors.primary, false: colors.glassBorder }}
                thumbColor={on ? colors.bg : colors.textDim}
              />
            </View>
          </GlassCard>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity testID="reminder-back" style={styles.ghost} onPress={() => router.back()}>
            <ArrowLeft size={20} color={colors.primary} />
            <Text style={[styles.ghostText, { color: colors.primary }]}>Back</Text>
          </TouchableOpacity>
          <TouchableOpacity testID="onboarding-reminder-next" onPress={next} style={[styles.cta, { backgroundColor: colors.primary, shadowColor: isDark ? colors.primary : 'rgba(0,0,0,0.3)' }]} activeOpacity={0.85}>
            <Text style={[styles.ctaText, { color: isDark ? colors.bgDeep : colors.bg }]}>Next</Text>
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
  footer: { flexDirection: 'row', padding: SPACE.xl, gap: 12, alignItems: 'center' },
  ghost: { paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', gap: 6, alignItems: 'center' },
  ghostText: { fontSize: 16, ...FONT.semibold },
  cta: { flex: 1, borderRadius: RADIUS.pill, paddingVertical: 18, paddingHorizontal: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, shadowOpacity: 0.4, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 8 },
  ctaText: { fontSize: 18, ...FONT.bold },
});
