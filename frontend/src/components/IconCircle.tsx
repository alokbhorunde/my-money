import React from 'react';
import { View, StyleSheet } from 'react-native';
import { getIcon } from '../icons';
import { COLORS } from '../theme';

export default function IconCircle({
  iconKey,
  size = 44,
  color = COLORS.cream,
  bg,
  iconSize,
}: { iconKey?: string; size?: number; color?: string; bg?: string; iconSize?: number }) {
  const Ico = getIcon(iconKey);
  return (
    <View
      style={[
        styles.box,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: bg || 'rgba(239,232,165,0.12)' },
      ]}
    >
      <Ico size={iconSize ?? Math.round(size * 0.5)} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(239,232,165,0.18)' },
});
