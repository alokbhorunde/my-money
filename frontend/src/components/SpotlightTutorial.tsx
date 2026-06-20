import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  Animated, Dimensions, Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Plus, Receipt, PieChart, Cash, Tags, ArrowRight } from './SmoothIcons';
import { RADIUS, SPACE, FONT } from '../theme';
import { useTheme } from '../ThemeContext';

const { width: SW, height: SH } = Dimensions.get('window');
const TUTORIAL_KEY = 'mm.tutorialCompleted';

/* ── Tab bar constants (must match _layout.tsx) ── */
const BAR_H = 60;
const FAB_SIZE = 54;
const CUTOUT_SIZE = 70;
const BOTTOM_OFFSET = 46;
const BAR_W = SW * 0.88;
const BAR_LEFT = (SW - BAR_W) / 2;

/* ── Compute positions for each spotlight ── */
function getSpotlightTargets() {
  // Tab bar position
  const barBottom = BOTTOM_OFFSET;
  const barTop = SH - barBottom - BAR_H;

  // FAB center
  const fabCenterX = SW / 2;
  const fabBottom = barBottom + BAR_H / 2 + CUTOUT_SIZE / 2;
  const fabTop = SH - fabBottom;

  // Tab positions: the bar has left 2 tabs, spacer, right 2 tabs
  // Each side takes roughly (BAR_W - CUTOUT_SIZE) / 2 width
  const sideW = (BAR_W - CUTOUT_SIZE) / 2;
  const tabW = sideW / 2;

  // Left tabs: Records, Analysis
  const recordsX = BAR_LEFT + 6 + tabW / 2;
  const analysisX = BAR_LEFT + 6 + tabW + tabW / 2;

  // Right tabs: Accounts, Categories
  const rightStart = BAR_LEFT + sideW + CUTOUT_SIZE;
  const accountsX = rightStart + tabW / 2;
  const categoriesX = rightStart + tabW + tabW / 2;

  const tabCenterY = barTop + BAR_H / 2;

  return {
    fab: { x: fabCenterX - FAB_SIZE / 2, y: fabTop, w: FAB_SIZE, h: FAB_SIZE, round: true },
    records: { x: recordsX - tabW / 2, y: tabCenterY - 26, w: tabW, h: 52, round: false },
    analysis: { x: analysisX - tabW / 2, y: tabCenterY - 26, w: tabW, h: 52, round: false },
    accounts: { x: accountsX - tabW / 2, y: tabCenterY - 26, w: tabW, h: 52, round: false },
    categories: { x: categoriesX - tabW / 2, y: tabCenterY - 26, w: tabW, h: 52, round: false },
  };
}

interface TutorialStep {
  key: string;
  target: keyof ReturnType<typeof getSpotlightTargets>;
  Icon: any;
  iconColor: string;
  title: string;
  description: string;
  tooltipPosition: 'above' | 'below';
}

const STEPS: TutorialStep[] = [
  {
    key: 'fab',
    target: 'fab',
    Icon: Plus,
    iconColor: '#CDF348',
    title: 'Add Transaction',
    description: 'Tap the + button to quickly add an expense, income, or transfer between your accounts.',
    tooltipPosition: 'above',
  },
  {
    key: 'records',
    target: 'records',
    Icon: Receipt,
    iconColor: '#CDF348',
    title: 'Records',
    description: 'View all your transactions organized by date. Track your daily spending and income at a glance.',
    tooltipPosition: 'above',
  },
  {
    key: 'analysis',
    target: 'analysis',
    Icon: PieChart,
    iconColor: '#CDF348',
    title: 'Analysis',
    description: 'Visualize your spending with charts and breakdowns. See where your money goes each month.',
    tooltipPosition: 'above',
  },
  {
    key: 'accounts',
    target: 'accounts',
    Icon: Cash,
    iconColor: '#CDF348',
    title: 'Accounts',
    description: 'Manage your cash, bank, and card accounts. Track balances across all your money sources.',
    tooltipPosition: 'above',
  },
  {
    key: 'categories',
    target: 'categories',
    Icon: Tags,
    iconColor: '#CDF348',
    title: 'Categories',
    description: 'Organize transactions with custom categories. Create and edit categories to match your lifestyle.',
    tooltipPosition: 'above',
  },
];

interface Props {
  visible: boolean;
  onComplete: () => void;
}

export default function SpotlightTutorial({ visible, onComplete }: Props) {
  const { colors, isDark } = useTheme();
  const [step, setStep] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const tooltipAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const targets = getSpotlightTargets();

  useEffect(() => {
    if (visible) {
      setStep(0);
      setShowModal(true);
      fadeAnim.setValue(0);
      tooltipAnim.setValue(0);
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
      Animated.spring(tooltipAnim, { toValue: 1, damping: 14, stiffness: 120, useNativeDriver: true }).start();
      // Start pulse
      startPulse();
    } else {
      Animated.timing(fadeAnim, { toValue: 0, duration: 250, useNativeDriver: true }).start(() => {
        setShowModal(false);
      });
    }
  }, [visible]);

  function startPulse() {
    pulseAnim.setValue(1);
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.15, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ]),
    ).start();
  }

  function animateToStep(nextStep: number) {
    Animated.timing(tooltipAnim, { toValue: 0, duration: 150, useNativeDriver: true }).start(() => {
      setStep(nextStep);
      tooltipAnim.setValue(0);
      Animated.spring(tooltipAnim, { toValue: 1, damping: 14, stiffness: 120, useNativeDriver: true }).start();
    });
  }

  async function handleNext() {
    if (step < STEPS.length - 1) {
      animateToStep(step + 1);
    } else {
      await finish();
    }
  }

  async function handleSkip() {
    await finish();
  }

  async function finish() {
    await AsyncStorage.setItem(TUTORIAL_KEY, 'true');
    Animated.timing(fadeAnim, { toValue: 0, duration: 250, useNativeDriver: true }).start(() => {
      setShowModal(false);
      onComplete();
    });
  }

  if (!showModal) return null;

  const currentStep = STEPS[step];
  const target = targets[currentStep.target];
  const isLast = step === STEPS.length - 1;

  // Spotlight padding around target
  const pad = 10;
  const spotX = target.x - pad;
  const spotY = target.y - pad;
  const spotW = target.w + pad * 2;
  const spotH = target.h + pad * 2;
  const spotR = target.round ? spotW / 2 : RADIUS.lg;

  // Tooltip position
  const tooltipW = SW * 0.85;
  const tooltipLeft = (SW - tooltipW) / 2;
  const tooltipTop = currentStep.tooltipPosition === 'above'
    ? spotY - 220
    : spotY + spotH + 20;

  const tooltipScale = tooltipAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });

  return (
    <Modal visible={showModal} transparent animationType="none" statusBarTranslucent>
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        {/* Dark overlay with cutout - using 4 rectangles */}
        {/* Top section */}
        <View style={[styles.overlaySection, { top: 0, left: 0, right: 0, height: spotY }]} />
        {/* Bottom section */}
        <View style={[styles.overlaySection, { top: spotY + spotH, left: 0, right: 0, bottom: 0 }]} />
        {/* Left section */}
        <View style={[styles.overlaySection, { top: spotY, left: 0, width: spotX, height: spotH }]} />
        {/* Right section */}
        <View style={[styles.overlaySection, { top: spotY, left: spotX + spotW, right: 0, height: spotH }]} />

        {/* Spotlight ring glow */}
        <Animated.View
          style={[
            styles.spotlightRing,
            {
              top: spotY - 3,
              left: spotX - 3,
              width: spotW + 6,
              height: spotH + 6,
              borderRadius: spotR + 3,
              borderColor: colors.accent,
              transform: [{ scale: pulseAnim }],
            },
          ]}
        />

        {/* Tooltip card */}
        <Animated.View
          style={[
            styles.tooltip,
            {
              top: Math.max(60, Math.min(tooltipTop, SH - 280)),
              left: tooltipLeft,
              width: tooltipW,
              backgroundColor: isDark ? 'rgba(25, 25, 28, 0.97)' : 'rgba(253, 251, 247, 0.97)',
              borderColor: colors.glassBorder,
              transform: [{ scale: tooltipScale }],
              opacity: tooltipAnim,
            },
          ]}
        >
          {/* Step icon */}
          <View style={[styles.tooltipIconWrap, { backgroundColor: currentStep.iconColor + '18' }]}>
            <currentStep.Icon size={28} color={currentStep.iconColor} />
          </View>

          {/* Title & description */}
          <Text style={[styles.tooltipTitle, { color: colors.text }]}>{currentStep.title}</Text>
          <Text style={[styles.tooltipDesc, { color: colors.textMuted }]}>{currentStep.description}</Text>

          {/* Step dots */}
          <View style={styles.dots}>
            {STEPS.map((s, idx) => (
              <View
                key={s.key}
                style={[
                  styles.dot,
                  { backgroundColor: idx === step ? colors.accent : colors.glassBorder },
                  idx === step && styles.dotActive,
                ]}
              />
            ))}
          </View>

          {/* Buttons */}
          <View style={styles.btnRow}>
            <TouchableOpacity onPress={handleSkip} style={styles.skipBtn} activeOpacity={0.7}>
              <Text style={[styles.skipText, { color: colors.textDim }]}>Skip</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleNext}
              style={[styles.nextBtn, { backgroundColor: colors.accentFill }]}
              activeOpacity={0.85}
            >
              <Text style={[styles.nextText, { color: colors.accentOn }]}>{isLast ? 'Got it!' : 'Next'}</Text>
              {!isLast && <ArrowRight size={16} color={colors.accentOn} />}
            </TouchableOpacity>
          </View>

          {/* Step counter */}
          <Text style={[styles.stepCounter, { color: colors.textDim }]}>
            {step + 1} of {STEPS.length}
          </Text>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

/* ── Check if tutorial needs to be shown ── */
export async function shouldShowTutorial(): Promise<boolean> {
  try {
    const val = await AsyncStorage.getItem(TUTORIAL_KEY);
    return val !== 'true';
  } catch {
    return true;
  }
}

export async function resetTutorial() {
  await AsyncStorage.removeItem(TUTORIAL_KEY);
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  overlaySection: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
  },
  spotlightRing: {
    position: 'absolute',
    borderWidth: 2.5,
    backgroundColor: 'transparent',
  },
  tooltip: {
    position: 'absolute',
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    padding: SPACE.lg,
    alignItems: 'center',
    elevation: 20,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 15 },
  },
  tooltipIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  tooltipTitle: {
    fontSize: 22,
    ...FONT.headingBold,
    textAlign: 'center',
    marginBottom: 8,
  },
  tooltipDesc: {
    fontSize: 14,
    ...FONT.body,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: SPACE.sm,
    marginBottom: 16,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 20,
    borderRadius: 4,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  skipBtn: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: RADIUS.lg,
  },
  skipText: {
    fontSize: 15,
    ...FONT.semibold,
  },
  nextBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: RADIUS.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  nextText: {
    fontSize: 15,
    ...FONT.bold,
    color: '#fff',
  },
  stepCounter: {
    fontSize: 11,
    ...FONT.body,
    marginTop: 10,
  },
});
