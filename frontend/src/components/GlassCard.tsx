import React from 'react';
import { View, ViewStyle, StyleSheet, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { RADIUS } from '../theme';
import { useTheme } from '../ThemeContext';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  intensity?: number;
  radius?: number;
  testID?: string;
  strong?: boolean;
}

export default function GlassCard({ children, style, intensity = 80, radius = RADIUS.lg, testID, strong = false }: Props) {
  const { colors, isDark } = useTheme();

  // Elevation model: dark = translucent fill + hairline border, NO drop shadow.
  // light = solid white + hairline border + soft shadow (stronger when raised).
  const elevation = isDark
    ? { shadowOpacity: 0, elevation: 0 }
    : strong
      ? { shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 4 }
      : { shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 2 };

  return (
    <View
      testID={testID}
      style={[
        styles.outer,
        {
          borderRadius: radius,
          borderColor: colors.glassBorder,
        },
        elevation,
        style
      ]}
    >
      {Platform.OS === 'web' ? (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: strong ? colors.glassFillStrong : colors.glassFill, borderRadius: radius }, styles.webBg]} />
      ) : (
        <BlurView intensity={intensity} tint={isDark ? "dark" : "light"} style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]} />
      )}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: strong ? colors.glassFillStrong : colors.glassFill, borderRadius: radius }]} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderWidth: 1,
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  webBg: {
    // @ts-ignore
    backdropFilter: 'blur(20px)',
  },
});
