import React from 'react';
import { Tabs } from 'expo-router';
import { Platform, StyleSheet, View, TouchableOpacity, Text, Dimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { Receipt, PieChart, Cash, Tags, Plus } from '../../src/components/SmoothIcons';
import { RADIUS, FONT, SPACE } from '../../src/theme';
import { useTheme } from '../../src/ThemeContext';
import { useRouter } from 'expo-router';

const SCREEN_W = Dimensions.get('window').width;
const BAR_H = 60;
const FAB_SIZE = 62;
const CUTOUT_SIZE = FAB_SIZE + 8; // 4px ring around the FAB
const BOTTOM_OFFSET = 46; // Moved up from 32 to raise the bar and FAB

const ICON_MAP: Record<string, any> = {
  records: Receipt,
  analysis: PieChart,
  accounts: Cash,
  categories: Tags,
};

function CustomTabBar({ state, descriptors, navigation }: any) {
  const { colors, isDark } = useTheme();
  const router = useRouter();

  // Get visible tabs only (those with href !== null)
  const visibleTabs = state.routes.filter((route: any) => {
    const opts = descriptors[route.key]?.options;
    return opts?.href !== null;
  });

  const leftTabs = visibleTabs.slice(0, 2);
  const rightTabs = visibleTabs.slice(2, 4);

  function renderTab(route: any) {
    const realIndex = state.routes.indexOf(route);
    const isFocused = state.index === realIndex;
    const options = descriptors[route.key].options;
    const label = options.title || route.name;
    const Icon = ICON_MAP[route.name] || Receipt;
    const color = isFocused ? colors.green : colors.textDim;

    return (
      <TouchableOpacity
        key={route.key}
        testID={`tab-${route.name}`}
        accessibilityRole="button"
        accessibilityState={isFocused ? { selected: true } : {}}
        onPress={() => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        }}
        activeOpacity={0.7}
        style={styles.tabItem}
      >
        <View style={[styles.tabIconWrap, isFocused && { backgroundColor: `${colors.green}18` }]}>
          <Icon size={20} color={color} strokeWidth={isFocused ? 2.2 : 1.6} />
        </View>
        <Text style={[styles.tabLabel, { color }]} numberOfLines={1}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      {/* Main bar */}
      <View style={[styles.bar, { borderColor: colors.glassBorder, shadowColor: isDark ? '#000' : 'rgba(0,0,0,0.15)' }]}>
        {/* Blur background */}
        {Platform.OS !== 'web' ? (
          <BlurView tint={isDark ? 'dark' : 'light'} intensity={90} style={[StyleSheet.absoluteFill, { borderRadius: RADIUS.xl, overflow: 'hidden' }]} />
        ) : null}
        {/* Solid tint overlay */}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: isDark ? 'rgba(30, 30, 30, 0.92)' : 'rgba(253, 251, 247, 0.94)', borderRadius: RADIUS.xl }]} />

        {/* Tab items row */}
        <View style={styles.tabsRow}>
          {leftTabs.map(renderTab)}
          {/* Center spacer for the FAB */}
          <View style={{ width: CUTOUT_SIZE }} />
          {rightTabs.map(renderTab)}
        </View>
      </View>

      {/* Center FAB with cutout ring */}
      <View style={styles.fabOuter} pointerEvents="box-none">
        {/* Cutout background ring */}
        <View style={[styles.cutoutRing, { backgroundColor: isDark ? colors.bgDeep : colors.bg }]} />
        {/* FAB button */}
        <TouchableOpacity
          testID="add-tx-fab"
          onPress={() => router.push('/add-transaction')}
          activeOpacity={0.85}
          style={[
            styles.fab,
            {
              backgroundColor: colors.green,
              shadowColor: colors.green,
            },
          ]}
        >
          <Plus size={28} color={colors.accentOn} strokeWidth={2.6} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Tabs.Screen name="records" options={{ title: 'Records' }} />
      <Tabs.Screen name="analysis" options={{ title: 'Analysis' }} />
      <Tabs.Screen name="accounts" options={{ title: 'Accounts' }} />
      <Tabs.Screen name="categories" options={{ title: 'Categories' }} />
      <Tabs.Screen name="budgets" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: BAR_H + 56 + (BOTTOM_OFFSET - 32),
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: BOTTOM_OFFSET,
  },
  bar: {
    width: SCREEN_W * 0.88,
    height: BAR_H,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOpacity: 0.35,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  tabsRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabIconWrap: {
    width: 36,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10,
    ...FONT.bold,
    letterSpacing: 0.2,
  },
  fabOuter: {
    position: 'absolute',
    bottom: BOTTOM_OFFSET + BAR_H / 2 - CUTOUT_SIZE / 2,
    left: SCREEN_W / 2 - CUTOUT_SIZE / 2,
    width: CUTOUT_SIZE,
    height: CUTOUT_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cutoutRing: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 24,
  },
  fab: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.35,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
});
