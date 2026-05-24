import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Animated, Pressable } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../ThemeContext';
import { FONT, RADIUS, SPACE } from '../theme';

interface ActionOption {
  label: string;
  icon: (color: string) => React.ReactNode;
  onPress: () => void;
  isDestructive?: boolean;
}

interface BottomActionSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  options: ActionOption[];
}

export default function BottomActionSheet({ visible, onClose, title, subtitle, options }: BottomActionSheetProps) {
  const { colors, isDark } = useTheme();
  const [showModal, setShowModal] = useState(visible);
  const animValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setShowModal(true);
      Animated.timing(animValue, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(animValue, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }).start(() => {
        setShowModal(false);
      });
    }
  }, [visible, animValue]);

  const handleClose = () => {
    Animated.timing(animValue, {
      toValue: 0,
      duration: 180,
      useNativeDriver: true,
    }).start(() => {
      onClose();
    });
  };

  if (!showModal) return null;

  const backdropOpacity = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.45],
  });

  const sheetTranslateY = animValue.interpolate({
    inputRange: [0, 1],
    outputRange: [350, 0],
  });

  return (
    <Modal visible={showModal} transparent animationType="none" onRequestClose={handleClose}>
      <View style={styles.container}>
        {/* Backdrop */}
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity, backgroundColor: '#000' }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
        </Animated.View>

        {/* Action Sheet Container */}
        <Animated.View style={[
          styles.sheet, 
          { 
            transform: [{ translateY: sheetTranslateY }],
            backgroundColor: isDark ? 'rgba(25, 25, 25, 0.95)' : 'rgba(253, 251, 247, 0.95)',
            borderColor: colors.glassBorder,
          }
        ]}>
          <BlurView intensity={30} tint={isDark ? "dark" : "light"} style={StyleSheet.absoluteFill} />

          {/* Grab Handle */}
          <View style={[styles.handle, { backgroundColor: colors.textDim + '30' }]} />

          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>{title}</Text>
            {subtitle ? <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text> : null}
          </View>

          {/* Options */}
          <View style={[styles.optionsContainer, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' }]}>
            {options.map((opt, idx) => {
              const itemColor = opt.isDestructive ? colors.red : colors.text;
              return (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.optionBtn, 
                    { 
                      borderBottomColor: idx < options.length - 1 ? colors.divider : 'transparent',
                      borderBottomWidth: idx < options.length - 1 ? 1 : 0 
                    }
                  ]}
                  onPress={() => {
                    // Start close animation first, then run action
                    Animated.timing(animValue, {
                      toValue: 0,
                      duration: 180,
                      useNativeDriver: true,
                    }).start(() => {
                      onClose();
                      opt.onPress();
                    });
                  }}
                  activeOpacity={0.6}
                >
                  <View style={styles.optionIconContainer}>
                    {opt.icon(itemColor)}
                  </View>
                  <Text style={[
                    styles.optionText, 
                    { 
                      color: itemColor,
                      ...FONT.semibold
                    }
                  ]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          
          {/* Cancel Button */}
          <TouchableOpacity 
            style={[
              styles.cancelBtn, 
              { 
                backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                borderColor: colors.glassBorder 
              }
            ]} 
            onPress={handleClose}
            activeOpacity={0.7}
          >
            <Text style={[styles.cancelText, { color: colors.text }]}>Cancel</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingTop: SPACE.md,
    paddingHorizontal: SPACE.lg,
    paddingBottom: SPACE.xl + 10,
    overflow: 'hidden',
  },
  handle: {
    width: 38,
    height: 5,
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: SPACE.md,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACE.lg,
    paddingHorizontal: SPACE.sm,
  },
  title: {
    fontSize: 18,
    ...FONT.bold,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
    ...FONT.body,
    textAlign: 'center',
  },
  optionsContainer: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACE.md,
  },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: SPACE.md,
  },
  optionIconContainer: {
    marginRight: SPACE.md,
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    fontSize: 16,
  },
  cancelBtn: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACE.xs,
  },
  cancelText: {
    fontSize: 16,
    ...FONT.bold,
  },
});
