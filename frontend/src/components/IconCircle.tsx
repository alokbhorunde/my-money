import React from 'react';
import { View, StyleSheet } from 'react-native';
import { getIcon } from '../icons';
import { useTheme } from '../ThemeContext';

export default function IconCircle({
  iconKey,
  size = 44,
  color,
  bg,
  iconSize,
}: { iconKey?: string; size?: number; color?: string; bg?: string; iconSize?: number }) {
  const { colors } = useTheme();
  const Ico = getIcon(iconKey);
  const iconColor = color || colors.primary;
  // Rounded-square chip: background = category tint, full-color stroked icon on top.
  const radius = size <= 50 ? 13 : Math.round(size * 0.28);

  return (
    <View
      style={[
        styles.box,
        {
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: bg || colors.surface2,
        },
      ]}
    >
      <Ico size={iconSize ?? Math.round(size * 0.5)} color={iconColor} strokeWidth={1.8} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' },
});
