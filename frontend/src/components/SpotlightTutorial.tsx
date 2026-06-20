import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Modal,
  Animated, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Plus, Receipt, PieChart, Target, CreditCard, ArrowRight } from './SmoothIcons';
import { RADIUS, SPACE, FONT } from '../theme';
import { useTheme } from '../ThemeContext';

const { width: SW, height: SH } = Dimensions.get('window');
const TUTORIAL_KEY = 'mm.tutorialCompleted';

/* ── Tab bar constants (must match _layout.tsx) ── */
const BAR_H = 58;
const FAB_SIZE = 64;
const FAB_RAISE = 26;
const CENTER_GAP = FAB_SIZE + 24; // matches CENTER_GAP in _layout
const H_PAD = SPACE.lg;           // tabsRow horizontal padding

/* ── Compute positions for each spotlight (relative to the real tab bar) ── */
function getSpotlightTargets(insetBottom: number) {
  // Tab row vertical center, measured from the screen bottom.
  const tabCenterY = SH - (insetBottom + BAR_H / 2);

  // Horizontal layout: [pad][sideGroup][centerGap][sideGroup][pad]
  const innerW = SW - H_PAD * 2;
  const sideW = (innerW - CENTER_GAP) / 2;
  const tabW = sideW / 2;

  const leftStart = H_PAD;
  const recordsX = leftStart + tabW * 0.5;
  const analysisX = leftStart + tabW * 1.5;

  const rightStart = H_PAD + sideW + CENTER_GAP;
  const budgetsX = rightStart + tabW * 0.5;
  const accountsX = rightStart + tabW * 1.5;

  // FAB box (top-left origin)
  const fabBottomFromBottom = insetBottom + BAR_H - FAB_RAISE;
  const fabY = SH - (fabBottomFromBottom + FAB_SIZE);

  const tabH = 50;
  const tabTop = tabCenterY - tabH / 2;

  return {
    fab: { x: SW / 2 - FAB_SIZE / 2, y: fabY, w: FAB_SIZE, h: FAB_SIZE, round: false },
    records: { x: recordsX - tabW / 2, y: tabTop, w: tabW, h: tabH, round: false },
    analysis: { x: analysisX - tabW / 2, y: tabTop, w: tabW, h: tabH, round: false },
    budgets: { x: budgetsX - tabW / 2, y: tabTop, w: tabW, h: tabH, round: false },
    accounts: { x: accountsX - tabW / 2, y: tabTop, w: tabW, h: tabH, round: false },
  };
}

interface TutorialStep {
  key: string;
  target: keyof ReturnType<typeof getSpotlightTargets>;
  Icon: any;
  title: string;
  description: string;
}

const STEPS: TutorialStep[] = [
  {
    key: 'fab',
    target: 'fab',
    Icon: Plus,
    title: 'Add transaction',
    description: 'Tap the + button to quickly add an expense, income, or transfer between accounts.',
  },
  {
    key: 'records',
    target: 'records',
    Icon: Receipt,
    title: 'Records',
    description: 'See all your transactions grouped by date — daily spending and income at a glance.',
  },
  {
    key: 'analysis',
    target: 'analysis',
    Icon: PieChart,
    title: 'Analysis',
    description: 'Visualise spending with charts and breakdowns. See where your money goes each month.',
  },
  {
    key: 'budgets',
    target: 'budgets',
    Icon: Target,
    title: 'Budget',
    description: 'Set monthly limits per category and track how much you have spent against them.',
  },
  {
    key: 'accounts',
    target: 'accounts',
    Icon: CreditCard,
    title: 'Accounts',
    description: 'Manage cash, bank, and card accounts. Track balances across all your money sources.',
  },
];

interface Props {
  visible: boolean;
  onComplete: () => void;
}

const GAP = 18; // clearance between the spotlight and the tooltip card

export default function SpotlightTutorial({ visible, onComplete }: Props) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [tipH, setTipH] = useState(300); // measured tooltip height
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const tooltipAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const targets = getSpotlightTargets(insets.bottom);

  useEffect(() => {
    if (visible) {
      setStep(0);
      setShowModal(true);
      fadeAnim.setValue(0);
      tooltipAnim.setValue(0);
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
      Animated.spring(tooltipAnim, { toValue: 1, damping: 14, stiffness: 120, useNativeDriver: true }).start();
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
    if (step < STEPS.length - 1) animateToStep(step + 1);
    else await finish();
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

  // Spotlight box (padded around the target)
  const pad = 10;
  const spotX = target.x - pad;
  const spotY = target.y - pad;
  const spotW = target.w + pad * 2;
  const spotH = target.h + pad * 2;
  const spotR = target.round ? spotW / 2 : RADIUS.lg;

  // Tooltip: always placed fully ABOVE the spotlight (targets live at the bottom),
  // measured height keeps it from ever overlapping the highlighted item.
  const tooltipW = SW * 0.86;
  const tooltipLeft = (SW - tooltipW) / 2;
  const topMin = insets.top + 12;
  const desiredTop = spotY - GAP - tipH;
  // If there isn't room above, fall back to below the spotlight.
  const placeBelow = desiredTop < topMin;
  const tooltipTop = placeBelow ? spotY + spotH + GAP : desiredTop;

  const tooltipScale = tooltipAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });

  return (
    <Modal visible={showModal} transparent animationType="none" statusBarTranslucent onRequestClose={finish}>
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        {/* Dark overlay with a rectangular cutout around the target */}
        <View style={[styles.overlaySection, { top: 0, left: 0, right: 0, height: spotY }]} />
        <View style={[styles.overlaySection, { top: spotY + spotH, left: 0, right: 0, bottom: 0 }]} />
        <View style={[styles.overlaySection, { top: spotY, left: 0, width: spotX, height: spotH }]} />
        <View style={[styles.overlaySection, { top: spotY, left: spotX + spotW, right: 0, height: spotH }]} />

        {/* Spotlight ring glow */}
        <Animated.View
          pointerEvents="none"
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
          onLayout={(e) => setTipH(e.nativeEvent.layout.height)}
          style={[
            styles.tooltip,
            {
              top: tooltipTop,
              left: tooltipLeft,
              width: tooltipW,
              backgroundColor: isDark ? '#19191C' : '#FDFBF7',
              borderColor: colors.glassBorder,
              transform: [{ scale: tooltipScale }],
              opacity: tooltipAnim,
            },
          ]}
        >
          <View style={[styles.tooltipIconWrap, { backgroundColor: colors.limeDim }]}>
            <currentStep.Icon size={28} color={colors.accent} />
          </View>

          <Text style={[styles.tooltipTitle, { color: colors.text }]}>{currentStep.title}</Text>
          <Text style={[styles.tooltipDesc, { color: colors.textMuted }]}>{currentStep.description}</Text>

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

          <View style={styles.btnRow}>
            <TouchableOpacity onPress={finish} style={styles.skipBtn} activeOpacity={0.7}>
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

          <Text style={[styles.stepCounter, { color: colors.textDim }]}>{step + 1} of {STEPS.length}</Text>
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
  overlay: { flex: 1 },
  overlaySection: { position: 'absolute', backgroundColor: 'rgba(0, 0, 0, 0.75)' },
  spotlightRing: { position: 'absolute', borderWidth: 2.5, backgroundColor: 'transparent' },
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
  tooltipIconWrap: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  tooltipTitle: { fontSize: 22, ...FONT.headingBold, textAlign: 'center', marginBottom: 8 },
  tooltipDesc: { fontSize: 14, ...FONT.body, textAlign: 'center', lineHeight: 20, paddingHorizontal: SPACE.sm, marginBottom: 16 },
  dots: { flexDirection: 'row', gap: 8, marginBottom: 18 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { width: 20, borderRadius: 4 },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: 12, width: '100%' },
  skipBtn: { flex: 1, paddingVertical: 14, alignItems: 'center', borderRadius: RADIUS.lg },
  skipText: { fontSize: 15, ...FONT.semibold },
  nextBtn: { flex: 2, paddingVertical: 14, borderRadius: RADIUS.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  nextText: { fontSize: 15, ...FONT.bold },
  stepCounter: { fontSize: 11, ...FONT.body, marginTop: 10 },
});
