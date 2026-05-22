import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../ThemeContext';

export default function GlassBackground({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { colors, isDark } = useTheme();

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }, style]}>
      <LinearGradient colors={[colors.bg, colors.bgDeep]} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
      
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg height="100%" width="100%">
          <Defs>
            <RadialGradient id="blob1" cx="80%" cy="10%" r="60%">
              <Stop offset="0%" stopColor={colors.red} stopOpacity={0.12} />
              <Stop offset="100%" stopColor={colors.red} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="blob2" cx="10%" cy="60%" r="70%">
              <Stop offset="0%" stopColor={colors.primary} stopOpacity={isDark ? 0.04 : 0.08} />
              <Stop offset="100%" stopColor={colors.primary} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="blob3" cx="90%" cy="90%" r="50%">
              <Stop offset="0%" stopColor={colors.primary} stopOpacity={isDark ? 0.03 : 0.06} />
              <Stop offset="100%" stopColor={colors.primary} stopOpacity={0} />
            </RadialGradient>
            <RadialGradient id="blob4" cx="30%" cy="20%" r="50%">
              <Stop offset="0%" stopColor={colors.primary} stopOpacity={isDark ? 0.04 : 0.05} />
              <Stop offset="100%" stopColor={colors.primary} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#blob1)" />
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#blob2)" />
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#blob3)" />
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#blob4)" />
        </Svg>
      </View>

      <View style={styles.children}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  children: { flex: 1 },
});
