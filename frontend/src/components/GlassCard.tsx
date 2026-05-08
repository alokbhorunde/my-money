import React from 'react';
import { View, ViewStyle, StyleSheet, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { COLORS, RADIUS } from '../theme';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  intensity?: number;
  radius?: number;
  testID?: string;
}

export default function GlassCard({ children, style, intensity = 60, radius = RADIUS.lg, testID }: Props) {
  return (
    <View
      testID={testID}
      style={[styles.outer, { borderRadius: radius }, style]}
    >
      {Platform.OS === 'web' ? (
        <View style={[StyleSheet.absoluteFill, styles.webBg, { borderRadius: radius }]} />
      ) : (
        <BlurView intensity={intensity} tint="dark" style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]} />
      )}
      <View style={[StyleSheet.absoluteFill, styles.tint, { borderRadius: radius }]} />
      <View style={{ borderRadius: radius, overflow: 'hidden' }}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    overflow: 'hidden',
    backgroundColor: 'transparent',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  tint: {
    backgroundColor: COLORS.glassFill,
  },
  webBg: {
    backgroundColor: 'rgba(63, 62, 59, 0.55)',
    // @ts-ignore
    backdropFilter: 'blur(18px)',
  },
});
