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

  return (
    <View
      testID={testID}
      style={[
        styles.outer, 
        { 
          borderRadius: radius,
          borderColor: colors.glassBorder,
          shadowColor: isDark ? '#000' : 'rgba(0,0,0,0.15)',
        }, 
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
    shadowOpacity: 0.3,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 6,
  },
  webBg: {
    // @ts-ignore
    backdropFilter: 'blur(20px)',
  },
});
