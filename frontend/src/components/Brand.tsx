import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import Logo from './Logo';
import { FONT } from '../theme';
import { useTheme } from '../ThemeContext';

interface Props {
  /** Size of the logo mark in px */
  size?: number;
  /** Font size of the "Myfin" wordmark */
  fontSize?: number;
  /** Whether to render the "Myfin" wordmark next to the logo */
  showWordmark?: boolean;
  /** Override the wordmark color (defaults to theme primary) */
  color?: string;
  style?: ViewStyle;
}

/**
 * App brand lockup: the Myfin logo mark with an optional "Myfin" wordmark.
 * Single source of truth so branding stays consistent across every screen.
 */
export default function Brand({ size = 28, fontSize = 20, showWordmark = true, color, style }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, style]}>
      <Logo size={size} style={{ borderRadius: size * 0.26, overflow: 'hidden' }} />
      {showWordmark && (
        <Text style={[styles.word, { color: color ?? colors.primary, fontSize }]}>Myfin</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  word: { ...FONT.headingBold, letterSpacing: 0.3 },
});
