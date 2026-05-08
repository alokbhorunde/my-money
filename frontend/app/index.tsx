import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, withSpring } from 'react-native-reanimated';
import { Wallet } from 'lucide-react-native';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import { COLORS, RADIUS } from '../src/theme';
import { getSettings } from '../src/storage';

export default function Splash() {
  const router = useRouter();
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
            <View style={styles.logoInner}>
              <Wallet size={56} color={COLORS.cream} strokeWidth={1.6} />
            </View>
          </GlassCard>
        </Animated.View>
        <Animated.View style={[tStyle, { alignItems: 'center', marginTop: 28 }]}>
          <Text style={styles.title}>MyMoney</Text>
          <Text style={styles.tagline}>Calm, cozy expense tracking</Text>
        </Animated.View>
      </View>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logoWrap: { padding: 28 },
  logoInner: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center' },
  title: { color: COLORS.text, fontSize: 38, fontWeight: '700', letterSpacing: 0.5 },
  tagline: { color: COLORS.textMuted, fontSize: 14, marginTop: 6 },
});
