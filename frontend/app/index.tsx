import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, withSpring } from 'react-native-reanimated';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import Logo from '../src/components/Logo';
import { RADIUS, FONT } from '../src/theme';
import { getSettings } from '../src/storage';
import { useTheme } from '../src/ThemeContext';

export default function Splash() {
  const router = useRouter();
  const { colors } = useTheme();
  const scale = useSharedValue(0.85);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(1, { damping: 14, stiffness: 110 });
    opacity.value = withTiming(1, { duration: 600 });
    const t = setTimeout(async () => {
      const s = await getSettings();
      if (s.onboarded) router.replace('/(tabs)/records');
      else router.replace('/onboarding/currency');
    }, 1400);
    return () => clearTimeout(t);
  }, []);

  const aStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }], opacity: opacity.value }));
  const tStyle = useAnimatedStyle(() => ({ opacity: withDelay(400, withTiming(1, { duration: 600 })) }));

  return (
    <GlassBackground>
      <View style={styles.center} testID="splash-screen">
        <Animated.View style={[aStyle]}>
          <GlassCard style={styles.logoWrap} radius={RADIUS.xl} intensity={70}>
            <Logo size={80} style={{ borderRadius: 20, overflow: 'hidden' }} />
          </GlassCard>
        </Animated.View>
        <Animated.View style={[tStyle, { alignItems: 'center', marginTop: 28 }]}>
          <Text style={[styles.title, { color: colors.primary }]}>Myfin</Text>
          <Text style={[styles.tagline, { color: colors.textMuted }]}>Luxury expense tracking</Text>
        </Animated.View>
      </View>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logoWrap: { padding: 24 },
  logoInner: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 36, ...FONT.headingBold, letterSpacing: 0.5 },
  tagline: { fontSize: 15, ...FONT.body, marginTop: 8 },
});
