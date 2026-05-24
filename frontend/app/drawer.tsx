import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  X, Moon, ChevronRight, DollarSign, Settings
} from '../src/components/SmoothIcons';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import Logo from '../src/components/Logo';
import { RADIUS, SPACE, FONT } from '../src/theme';
import {
  getSettings, patchSettings, Settings as StorageSettings,
} from '../src/storage';
import { CURRENCIES } from '../src/utils';
import { useTheme } from '../src/ThemeContext';

export default function Drawer() {
  const router = useRouter();
  const { colors, themePreference, refreshTheme } = useTheme();
  const [settings, setSettings] = useState<StorageSettings | null>(null);
  const [showThemeDropdown, setShowThemeDropdown] = useState(false);
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);

  useEffect(() => {
    getSettings().then(setSettings);
  }, []);

  /* ── Theme ── */
  function toggleThemeDropdown() {
    setShowThemeDropdown(!showThemeDropdown);
    setShowCurrencyDropdown(false);
  }
  async function selectTheme(pref: 'system' | 'light' | 'dark') {
    if (!settings) return;
    const next = await patchSettings({ themePreference: pref });
    setSettings(next);
    refreshTheme();
    setShowThemeDropdown(false);
  }
  const themeLabel = themePreference === 'system' ? 'System' : themePreference === 'dark' ? 'Dark' : 'Light';

  /* ── Currency ── */
  function toggleCurrencyDropdown() {
    setShowCurrencyDropdown(!showCurrencyDropdown);
    setShowThemeDropdown(false);
  }
  async function selectCurrency(code: string) {
    if (!settings) return;
    const cur = CURRENCIES.find((c) => c.code === code) || CURRENCIES[0];
    const next = await patchSettings({ currency: cur.code, currencySymbol: cur.symbol });
    setSettings(next);
    setShowCurrencyDropdown(false);
  }
  const currencyObj = CURRENCIES.find((c) => c.code === settings?.currency) || CURRENCIES[0];
  const currencyLabel = `${currencyObj.code} (${currencyObj.symbol})`;

  /* ── Navigate helpers ── */
  function navToSettings() {
    router.push('/settings');
  }

  return (
    <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={() => router.back()}>
      <Pressable onPress={(e) => e.stopPropagation()} style={styles.sheet}>
        <GlassBackground style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1 }}>
            {/* ── Header ── */}
            <View style={styles.top}>
              <View style={styles.brand}>
                <Logo size={40} style={{ borderRadius: 10, overflow: 'hidden' }} />
                <View>
                  <Text style={[styles.brandName, { color: colors.primary }]}>Myfin</Text>
                  <Text style={[styles.brandVer, { color: colors.textDim }]}>v1.0.0</Text>
                </View>
              </View>
              <TouchableOpacity testID="drawer-close" onPress={() => router.back()} style={styles.closeBtn}>
                <X size={20} color={colors.textDim} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ paddingHorizontal: SPACE.lg, paddingBottom: 40, gap: 6 }} showsVerticalScrollIndicator={false}>

              {/* ═════════ PREFERENCES ═════════ */}
              <Text style={[styles.section, { color: colors.textDim }]}>PREFERENCES</Text>

              {/* Theme */}
              <TouchableOpacity onPress={toggleThemeDropdown} activeOpacity={0.85}>
                <GlassCard style={styles.item} radius={RADIUS.lg}>
                  <View style={styles.itemRow}>
                    <View style={styles.itemLeft}>
                      <View style={[styles.itemIcon, { backgroundColor: 'rgba(99,102,241,0.15)' }]}>
                        <Moon size={16} color="#818CF8" />
                      </View>
                      <Text style={[styles.itemLabel, { color: colors.text }]}>Theme</Text>
                    </View>
                    <View style={styles.itemRight}>
                      <Text style={[styles.itemValue, { color: colors.textDim }]}>{themeLabel}</Text>
                      <ChevronRight size={16} color={colors.textDim} />
                    </View>
                  </View>
                  {showThemeDropdown && (
                    <View style={[styles.dropdown, { borderColor: colors.glassBorder }]}>
                      {(['system', 'dark', 'light'] as const).map((pref) => {
                        const label = pref === 'system' ? 'System Default' : pref === 'dark' ? 'Dark' : 'Light';
                        const active = themePreference === pref;
                        return (
                          <TouchableOpacity key={pref} onPress={() => selectTheme(pref)} style={styles.dropdownItem}>
                            <Text style={[styles.itemLabel, { color: active ? '#818CF8' : colors.textMuted }]}>{label}</Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}
                </GlassCard>
              </TouchableOpacity>

              {/* Currency */}
              <TouchableOpacity onPress={toggleCurrencyDropdown} activeOpacity={0.85}>
                <GlassCard style={styles.item} radius={RADIUS.lg}>
                  <View style={styles.itemRow}>
                    <View style={styles.itemLeft}>
                      <View style={[styles.itemIcon, { backgroundColor: 'rgba(99,102,241,0.15)' }]}>
                        <DollarSign size={16} color="#818CF8" />
                      </View>
                      <Text style={[styles.itemLabel, { color: colors.text }]}>Currency</Text>
                    </View>
                    <View style={styles.itemRight}>
                      <Text style={[styles.itemValue, { color: colors.textDim }]}>{currencyLabel}</Text>
                      <ChevronRight size={16} color={colors.textDim} />
                    </View>
                  </View>
                  {showCurrencyDropdown && (
                    <View style={[styles.dropdown, { borderColor: colors.glassBorder }]}>
                      <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled showsVerticalScrollIndicator={false}>
                        {CURRENCIES.map((cur) => {
                          const active = settings?.currency === cur.code;
                          return (
                            <TouchableOpacity key={cur.code} onPress={() => selectCurrency(cur.code)} style={styles.dropdownItem}>
                              <Text style={[styles.itemLabel, { color: active ? '#818CF8' : colors.textMuted }]}>
                                {cur.symbol}  {cur.name} ({cur.code})
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </ScrollView>
                    </View>
                  )}
                </GlassCard>
              </TouchableOpacity>

              {/* More Settings */}
              <TouchableOpacity onPress={navToSettings} activeOpacity={0.85}>
                <GlassCard style={styles.item} radius={RADIUS.lg}>
                  <View style={styles.itemRow}>
                    <View style={styles.itemLeft}>
                      <View style={[styles.itemIcon, { backgroundColor: 'rgba(99,102,241,0.15)' }]}>
                        <Settings size={16} color="#818CF8" />
                      </View>
                      <View>
                        <Text style={[styles.itemLabel, { color: colors.text }]}>More settings</Text>
                        <Text style={[styles.itemSubLabel, { color: colors.textDim, fontSize: 10, marginTop: 2 }]}>Export, backup, restore, reset</Text>
                      </View>
                    </View>
                    <ChevronRight size={16} color={colors.textDim} />
                  </View>
                </GlassCard>
              </TouchableOpacity>

            </ScrollView>
          </SafeAreaView>
        </GlassBackground>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1 },
  sheet: {
    width: '82%',
    height: '100%',
    borderTopRightRadius: RADIUS.xl,
    borderBottomRightRadius: RADIUS.xl,
    overflow: 'hidden',
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACE.lg,
    paddingVertical: SPACE.md,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  brandName: { fontSize: 16, ...FONT.headingBold },
  brandVer: { fontSize: 11, ...FONT.body },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
  section: {
    fontSize: 10,
    ...FONT.bold,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    marginBottom: 2,
    marginTop: 6,
    marginLeft: 4,
  },
  item: { paddingVertical: 10, paddingHorizontal: SPACE.sm },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  itemRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  itemIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemLabel: { fontSize: 13, ...FONT.semibold },
  itemSubLabel: { ...FONT.body },
  itemValue: { fontSize: 12, ...FONT.body },
  dropdown: {
    marginTop: 10,
    borderTopWidth: 1,
    paddingTop: 8,
    gap: 2,
  },
  dropdownItem: {
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
});
