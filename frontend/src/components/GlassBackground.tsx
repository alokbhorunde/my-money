import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GRADIENT_BG } from '../theme';

export default function GlassBackground({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.root, style]}>
      <LinearGradient colors={GRADIENT_BG} style={StyleSheet.absoluteFill} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
      {/* warm color blobs for depth */}
      <View style={[styles.blob, styles.blobOrange]} />
      <View style={[styles.blob, styles.blobCream]} />
      <View style={[styles.blob, styles.blobGreen]} />
      <View style={styles.children}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#3F3E3B', overflow: 'hidden' },
  children: { flex: 1 },
  blob: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 200,
    opacity: 0.25,
  },
  blobOrange: {
    top: -120,
    right: -100,
    backgroundColor: '#FF8B6E',
    opacity: 0.18,
  },
  blobCream: {
    top: 220,
    left: -120,
    backgroundColor: '#EFE8A5',
    opacity: 0.10,
  },
  blobGreen: {
    bottom: -120,
    right: -80,
    backgroundColor: '#7BE089',
    opacity: 0.10,
  },
});
