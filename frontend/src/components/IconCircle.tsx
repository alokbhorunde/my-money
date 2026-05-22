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
  
  return (
    <View
      style={[
        styles.box,
        { 
          width: size, 
          height: size, 
          borderRadius: size / 2, 
          backgroundColor: bg || colors.keyAction,
          borderColor: colors.glassBorder
        },
      ]}
    >
      <Ico size={iconSize ?? Math.round(size * 0.5)} color={iconColor} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
});
