import React from 'react';
import { StyleSheet, View, TouchableOpacity, Text, Dimensions } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Receipt, PieChart, CreditCard, Target, Plus } from '../../src/components/SmoothIcons';
import { FONT, SPACE } from '../../src/theme';
import { useTheme } from '../../src/ThemeContext';

const SCREEN_W = Dimensions.get('window').width;
const BAR_H = 58;        // height of the icon row
const FAB_SIZE = 64;     // lime squircle
const FAB_RAISE = 26;    // how far the FAB sits above the bar's top edge
const CENTER_GAP = FAB_SIZE + 24; // space reserved in the row for the FAB

const ICON_MAP: Record<string, any> = {
  records: Receipt,
  analysis: PieChart,
  budgets: Target,
  accounts: CreditCard,
};

function CustomTabBar({ state, descriptors, navigation }: any) {
  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  // Visible tabs only (href !== null)
  const visibleTabs = state.routes.filter((route: any) => descriptors[route.key]?.options?.href !== null);
  const leftTabs = visibleTabs.slice(0, 2);
  const rightTabs = visibleTabs.slice(2, 4);

  function renderTab(route: any) {
    const realIndex = state.routes.indexOf(route);
    const isFocused = state.index === realIndex;
    const options = descriptors[route.key].options;
    const label = options.title || route.name;
    const Icon = ICON_MAP[route.name] || Receipt;
    const color = isFocused ? colors.accent : colors.textMuted;

    return (
      <TouchableOpacity
        key={route.key}
        testID={`tab-${route.name}`}
        accessibilityRole="button"
        accessibilityState={isFocused ? { selected: true } : {}}
        onPress={() => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!isFocused && !event.defaultPrevented) navigation.navigate(route.name);
        }}
        activeOpacity={0.7}
        style={styles.tabItem}
      >
        <Icon size={24} color={color} />
        <Text style={[styles.tabLabel, { color }]} numberOfLines={1}>{label}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      {/* Flat bar */}
      <View style={[styles.bar, { backgroundColor: colors.bg, borderTopColor: colors.divider, paddingBottom: insets.bottom }]}>
        <View style={styles.tabsRow}>
          <View style={styles.sideGroup}>{leftTabs.map(renderTab)}</View>
          <View style={{ width: CENTER_GAP }} />
          <View style={styles.sideGroup}>{rightTabs.map(renderTab)}</View>
        </View>
      </View>

      {/* Floating lime squircle FAB with thin black ring */}
      <View style={[styles.fabWrap, { bottom: insets.bottom + BAR_H - FAB_RAISE }]} pointerEvents="box-none">
        <View style={styles.fabRing} pointerEvents="none" />
        <TouchableOpacity
          testID="add-tx-fab"
          onPress={() => router.push('/add-transaction')}
          activeOpacity={0.85}
          style={[styles.fab, { backgroundColor: colors.accentFill }]}
        >
          <Plus size={30} color={colors.accentOn} strokeWidth={2.6} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: 'transparent' } }}
    >
      <Tabs.Screen name="records" options={{ title: 'Records' }} />
      <Tabs.Screen name="analysis" options={{ title: 'Analysis' }} />
      <Tabs.Screen name="budgets" options={{ title: 'Budget' }} />
      <Tabs.Screen name="accounts" options={{ title: 'Accounts' }} />
      <Tabs.Screen name="categories" options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    borderTopWidth: 1,
    paddingTop: 8,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: BAR_H,
    paddingHorizontal: SPACE.lg,
  },
  sideGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  tabLabel: {
    fontSize: 11,
    ...FONT.semibold,
    letterSpacing: 0.2,
  },
  fabWrap: {
    position: 'absolute',
    left: SCREEN_W / 2 - FAB_SIZE / 2,
    width: FAB_SIZE,
    height: FAB_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabRing: {
    position: 'absolute',
    top: -2,
    left: -2,
    width: FAB_SIZE + 4,
    height: FAB_SIZE + 4,
    borderRadius: 22,
    backgroundColor: '#000',
  },
  fab: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 8,
  },
});
