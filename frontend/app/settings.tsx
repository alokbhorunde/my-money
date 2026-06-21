import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Linking, Alert, Platform, Share, Modal, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Trash2, Download, Heart, MessageSquare, Bell, ChevronRight,
  Wallet, Tags, Cash, CloudUpload, ShieldCheck, ArrowLeft, Moon, DollarSign, Calendar, InformationCircle, Star,
} from '../src/components/SmoothIcons';
import * as WebBrowser from 'expo-web-browser';
import AsyncStorage from '@react-native-async-storage/async-storage';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import Brand from '../src/components/Brand';
import { RADIUS, SPACE, FONT } from '../src/theme';
import {
  resetAll,
  getSettings, patchSettings, Settings as StorageSettings, HomePeriod,
} from '../src/storage';
import { CURRENCIES } from '../src/utils';
import { useTheme } from '../src/ThemeContext';
import { requestNotificationPermissions, scheduleDailyReminder, cancelAllReminders } from '../src/notifications';

export default function SettingsScreen() {
  const router = useRouter();
  const { colors, isDark, themePreference, refreshTheme } = useTheme();
  const [settings, setSettings] = useState<StorageSettings | null>(null);
  const [showThemeDropdown, setShowThemeDropdown] = useState(false);
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const [showPeriodDropdown, setShowPeriodDropdown] = useState(false);
  const [showLikeModal, setShowLikeModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  useEffect(() => {
    getSettings().then(setSettings);
  }, []);

  /* ── Theme ── */
  function toggleThemeDropdown() {
    setShowThemeDropdown((v) => !v);
    setShowCurrencyDropdown(false);
    setShowPeriodDropdown(false);
  }
  async function selectTheme(pref: 'system' | 'light' | 'dark') {
    const next = await patchSettings({ themePreference: pref });
    setSettings(next);
    refreshTheme();
    setShowThemeDropdown(false);
  }
  const themeLabel = themePreference === 'system' ? 'System' : themePreference === 'dark' ? 'Dark' : 'Light';

  /* ── Currency ── */
  function toggleCurrencyDropdown() {
    setShowCurrencyDropdown((v) => !v);
    setShowThemeDropdown(false);
    setShowPeriodDropdown(false);
  }
  async function selectCurrency(code: string) {
    const cur = CURRENCIES.find((c) => c.code === code) || CURRENCIES[0];
    const next = await patchSettings({ currency: cur.code, currencySymbol: cur.symbol });
    setSettings(next);
    setShowCurrencyDropdown(false);
  }
  const currencyObj = CURRENCIES.find((c) => c.code === settings?.currency) || CURRENCIES[0];
  const currencyLabel = `${currencyObj.code} (${currencyObj.symbol})`;

  /* ── Home period (Overview window: day / week / month) ── */
  function togglePeriodDropdown() {
    setShowPeriodDropdown((v) => !v);
    setShowThemeDropdown(false);
    setShowCurrencyDropdown(false);
  }
  async function selectPeriod(p: HomePeriod) {
    const next = await patchSettings({ homePeriod: p });
    setSettings(next);
    setShowPeriodDropdown(false);
  }
  const periodLabelText = settings?.homePeriod === 'day' ? 'Day' : settings?.homePeriod === 'week' ? 'Week' : 'Month';

  /* ── Notifications ── */
  async function toggleNotifications(val: boolean) {
    if (!settings) return;
    if (val) {
      const granted = await requestNotificationPermissions();
      if (!granted) return;
      await scheduleDailyReminder();
    } else {
      await cancelAllReminders();
    }
    const next = await patchSettings({ reminderEnabled: val });
    setSettings(next);
  }

  /* ── Open the phone's notification settings for this app ── */
  function openNotificationSettings() {
    if (Platform.OS === 'ios') {
      Linking.openURL('app-settings:');
    } else {
      Linking.openSettings();
    }
  }

  /* ── Navigate to Export Records screen ── */
  function navToExportRecords() {
    router.push('/export-records');
  }

  /* ── Navigate to Backup & Restore screen ── */
  function navToBackupRestore() {
    router.push('/backup-restore');
  }

  /* ── Delete & Reset ── */
  function reset() {
    setShowResetModal(true);
  }
  async function confirmReset() {
    setShowResetModal(false);
    await resetAll();
    router.replace('/');
  }

  /* ── Application actions ── */
  const PLAY_ID = 'com.myfin.app';
  const PLAY_WEB = `https://play.google.com/store/apps/details?id=${PLAY_ID}`;

  function likeApp() {
    setShowLikeModal(true);
  }

  async function rateApp() {
    setShowLikeModal(false);
    const market = `market://details?id=${PLAY_ID}`;
    try {
      const supported = await Linking.canOpenURL(market);
      await Linking.openURL(supported ? market : PLAY_WEB);
    } catch {
      Linking.openURL(PLAY_WEB);
    }
  }

  async function shareApp() {
    setShowLikeModal(false);
    try {
      await Share.share({
        message: `Check out Myfin — a beautiful, private money tracker. Your data stays on your device.\n${PLAY_WEB}`,
      });
    } catch {
      // user dismissed the share sheet
    }
  }

  function openHelp() {
    router.push('/help');
  }

  function sendFeedback() {
    const email = 'alokbhorunde1234@gmail.com';
    const subject = 'Myfin App Feedback';
    const url = `mailto:${email}?subject=${encodeURIComponent(subject)}`;
    Linking.canOpenURL(url).then((supported) => {
      if (supported) {
        Linking.openURL(url);
      } else {
        Alert.alert('Send Feedback', `Email us at:\n${email}`);
      }
    });
  }

  async function openPrivacyPolicy() {
    try {
      await WebBrowser.openBrowserAsync('https://htmlpreview.github.io/?https://github.com/alokbhorunde/Myfin/blob/main/index.html');
    } catch {
      Linking.openURL('https://htmlpreview.github.io/?https://github.com/alokbhorunde/Myfin/blob/main/index.html');
    }
  }

  /* ── Navigate helpers ── */
  function navTo(route: string) {
    router.replace(route as any); // navigate directly, clearing settings route from historical stack
  }

  return (
    <GlassBackground style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {/* ── Header ── */}
        <View style={styles.top}>
          <TouchableOpacity testID="settings-back" onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.primary }]}>Settings</Text>
        </View>

        <ScrollView contentContainerStyle={{ paddingHorizontal: SPACE.lg, paddingBottom: 160, gap: 6 }} showsVerticalScrollIndicator={false}>

          {/* ═════════ PREFERENCES ═════════ */}
          <Text style={[styles.section, { color: colors.textDim }]}>PREFERENCES</Text>

          {/* Theme */}
          <TouchableOpacity onPress={toggleThemeDropdown} activeOpacity={0.85}>
            <GlassCard style={styles.item} radius={RADIUS.lg}>
              <View style={styles.itemRow}>
                <View style={styles.itemLeft}>
                  <View style={[styles.itemIcon, { backgroundColor: colors.limeDim }]}>
                    <Moon size={16} color={colors.accent} />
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
                        <Text style={[styles.itemLabel, { color: active ? colors.accent : colors.textMuted }]}>{label}</Text>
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
                  <View style={[styles.itemIcon, { backgroundColor: colors.limeDim }]}>
                    <DollarSign size={16} color={colors.accent} />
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
                          <Text style={[styles.itemLabel, { color: active ? colors.accent : colors.textMuted }]}>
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

          {/* Home period (Overview window: day / week / month) */}
          <TouchableOpacity onPress={togglePeriodDropdown} activeOpacity={0.85}>
            <GlassCard style={styles.item} radius={RADIUS.lg}>
              <View style={styles.itemRow}>
                <View style={styles.itemLeft}>
                  <View style={[styles.itemIcon, { backgroundColor: colors.limeDim }]}>
                    <Calendar size={16} color={colors.accent} />
                  </View>
                  <Text style={[styles.itemLabel, { color: colors.text }]}>Overview period</Text>
                </View>
                <View style={styles.itemRight}>
                  <Text style={[styles.itemValue, { color: colors.textDim }]}>{periodLabelText}</Text>
                  <ChevronRight size={16} color={colors.textDim} />
                </View>
              </View>
              {showPeriodDropdown && (
                <View style={[styles.dropdown, { borderColor: colors.glassBorder }]}>
                  {(['day', 'week', 'month'] as const).map((p) => {
                    const label = p === 'day' ? 'Day' : p === 'week' ? 'Week' : 'Month';
                    const active = (settings?.homePeriod ?? 'month') === p;
                    return (
                      <TouchableOpacity key={p} onPress={() => selectPeriod(p)} style={styles.dropdownItem}>
                        <Text style={[styles.itemLabel, { color: active ? colors.accent : colors.textMuted }]}>{label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </GlassCard>
          </TouchableOpacity>

          {/* Daily reminder toggle (schedules/cancels the in-app 8 PM reminder) */}
          <GlassCard style={styles.item} radius={RADIUS.lg}>
            <View style={styles.itemRow}>
              <View style={styles.itemLeft}>
                <View style={[styles.itemIcon, { backgroundColor: colors.limeDim }]}>
                  <Bell size={16} color={colors.accent} />
                </View>
                <Text style={[styles.itemLabel, { color: colors.text }]}>Remind everyday</Text>
              </View>
              <Switch
                value={settings?.reminderEnabled ?? false}
                onValueChange={toggleNotifications}
                trackColor={{ false: colors.divider, true: colors.accentFill }}
                thumbColor="#fff"
              />
            </View>
          </GlassCard>

          {/* Open the phone's notification settings for this app */}
          <TouchableOpacity onPress={openNotificationSettings} activeOpacity={0.85}>
            <GlassCard style={styles.item} radius={RADIUS.lg}>
              <View style={styles.itemRow}>
                <View style={styles.itemLeft}>
                  <View style={[styles.itemIcon, { backgroundColor: colors.limeDim }]}>
                    <Bell size={16} color={colors.accent} />
                  </View>
                  <Text style={[styles.itemLabel, { color: colors.text }]}>Notification settings</Text>
                </View>
                <ChevronRight size={16} color={colors.textDim} />
              </View>
            </GlassCard>
          </TouchableOpacity>

          {/* ═════════ NAVIGATION ═════════ */}
          <Text style={[styles.section, { color: colors.textDim, marginTop: 14 }]}>NAVIGATION</Text>

          <SettingsNavItem Icon={Wallet} label="Budgets" onPress={() => navTo('/(tabs)/budgets')} colors={colors} />
          <SettingsNavItem Icon={Tags} label="Categories" onPress={() => navTo('/(tabs)/categories')} colors={colors} />
          <SettingsNavItem Icon={Cash} label="Accounts" onPress={() => navTo('/(tabs)/accounts')} colors={colors} />

          {/* ═════════ MANAGEMENT ═════════ */}
          <Text style={[styles.section, { color: colors.textDim, marginTop: 14 }]}>MANAGEMENT</Text>

          <SettingsNavItem Icon={Download} label="Export records" onPress={navToExportRecords} colors={colors} />
          <SettingsNavItem Icon={CloudUpload} label="Backup & Restore" onPress={navToBackupRestore} colors={colors} />
          <SettingsNavItem Icon={Trash2} label="Delete & reset" onPress={reset} danger colors={colors} />

          {/* ═════════ APPLICATION ═════════ */}
          <Text style={[styles.section, { color: colors.textDim, marginTop: 14 }]}>APPLICATION</Text>

          <SettingsNavItem Icon={Heart} label="Like Myfin" onPress={likeApp} colors={colors} />
          <SettingsNavItem Icon={InformationCircle} label="Help & FAQ" onPress={openHelp} colors={colors} />
          <SettingsNavItem Icon={MessageSquare} label="Send feedback" onPress={sendFeedback} colors={colors} />
          <SettingsNavItem Icon={ShieldCheck} label="Privacy policy" onPress={openPrivacyPolicy} colors={colors} />

          {/* ═════════ BRAND FOOTER ═════════ */}
          <View style={styles.brandFooter}>
            <Brand size={34} fontSize={20} />
            <Text style={[styles.brandFooterVer, { color: colors.textDim }]}>Version 1.0.0</Text>
            <Text style={[styles.brandFooterTag, { color: colors.textDim }]}>Your money, beautifully tracked.</Text>
          </View>

        </ScrollView>
      </SafeAreaView>

      {/* Themed "Like Myfin" / rating dialog */}
      <Modal visible={showLikeModal} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setShowLikeModal(false)}>
        <Pressable style={[styles.likeBackdrop, { backgroundColor: colors.overlay }]} onPress={() => setShowLikeModal(false)}>
          <Pressable onPress={(e) => e.stopPropagation()} style={[styles.likeCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.likeIconWrap, { backgroundColor: colors.limeDim }]}>
              <Heart size={30} color={colors.accent} />
            </View>
            <Text style={[styles.likeTitle, { color: colors.text }]}>Enjoying Myfin?</Text>
            <View style={styles.likeStars}>
              {[0, 1, 2, 3, 4].map((n) => (
                <Star key={n} size={22} color={colors.accent} />
              ))}
            </View>
            <Text style={[styles.likeBody, { color: colors.textMuted }]}>
              If you love the app, please consider leaving us a 5★ rating — it really helps Myfin grow!
            </Text>

            <TouchableOpacity onPress={rateApp} activeOpacity={0.85} style={[styles.likePrimary, { backgroundColor: colors.accentFill }]}>
              <Star size={18} color={colors.accentOn} />
              <Text style={[styles.likePrimaryText, { color: colors.accentOn }]}>Rate it</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={shareApp} activeOpacity={0.85} style={[styles.likeSecondary, { backgroundColor: colors.keyAction, borderColor: colors.border }]}>
              <Text style={[styles.likeSecondaryText, { color: colors.text }]}>Share it</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowLikeModal(false)} activeOpacity={0.7} style={styles.likeGhost}>
              <Text style={[styles.likeGhostText, { color: colors.textDim }]}>Not now</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Themed "Delete & Reset" confirmation */}
      <Modal visible={showResetModal} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setShowResetModal(false)}>
        <Pressable style={[styles.likeBackdrop, { backgroundColor: colors.overlay }]} onPress={() => setShowResetModal(false)}>
          <Pressable onPress={(e) => e.stopPropagation()} style={[styles.likeCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.likeIconWrap, { backgroundColor: colors.coralDim }]}>
              <Trash2 size={28} color={colors.coral} />
            </View>
            <Text style={[styles.likeTitle, { color: colors.text }]}>Delete & Reset</Text>
            <Text style={[styles.likeBody, { color: colors.textMuted }]}>
              This permanently deletes ALL your data — accounts, categories, budgets and transactions. This can&apos;t be undone.
            </Text>

            <TouchableOpacity onPress={confirmReset} activeOpacity={0.85} style={[styles.likePrimary, { backgroundColor: colors.coral }]}>
              <Trash2 size={18} color="#FFFFFF" />
              <Text style={[styles.likePrimaryText, { color: '#FFFFFF' }]}>Delete everything</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setShowResetModal(false)} activeOpacity={0.85} style={[styles.likeSecondary, { backgroundColor: colors.keyAction, borderColor: colors.border }]}>
              <Text style={[styles.likeSecondaryText, { color: colors.text }]}>Cancel</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </GlassBackground>
  );
}

function SettingsNavItem({ Icon, label, onPress, danger, colors }: any) {
  const iconBg = danger ? colors.coralDim : colors.keyAction;
  const iconColor = danger ? colors.coral : colors.primary;
  const textColor = danger ? colors.coral : colors.text;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
      <GlassCard
        style={[styles.item, danger && { borderColor: colors.coralDim }]}
        radius={RADIUS.lg}
      >
        <View style={styles.itemRow}>
          <View style={styles.itemLeft}>
            <View style={[styles.itemIcon, { backgroundColor: iconBg }]}>
              <Icon size={16} color={iconColor} />
            </View>
            <Text style={[styles.itemLabel, { color: textColor }]}>{label}</Text>
          </View>
          <ChevronRight size={16} color={danger ? colors.coral : colors.textDim} />
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: SPACE.lg,
    paddingTop: 12,
    paddingBottom: 16,
  },
  title: { fontSize: 22, ...FONT.headingBold },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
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
  itemValue: { fontSize: 12, ...FONT.body },
  itemIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemLabel: { fontSize: 13, ...FONT.semibold },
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
  brandFooter: { alignItems: 'center', marginTop: 32, marginBottom: 8, gap: 6 },
  brandFooterVer: { fontSize: 12, ...FONT.semibold, marginTop: 4 },
  brandFooterTag: { fontSize: 11, ...FONT.body },

  // Like / rating dialog
  likeBackdrop: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACE.xl },
  likeCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    padding: SPACE.xl,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 15 },
    elevation: 24,
  },
  likeIconWrap: { width: 60, height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  likeTitle: { fontSize: 22, ...FONT.headingBold, textAlign: 'center' },
  likeStars: { flexDirection: 'row', gap: 6, marginTop: 12 },
  likeBody: { fontSize: 14, ...FONT.body, textAlign: 'center', lineHeight: 20, marginTop: 12, marginBottom: 20 },
  likePrimary: { alignSelf: 'stretch', height: 50, borderRadius: RADIUS.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  likePrimaryText: { fontSize: 16, ...FONT.bold },
  likeSecondary: { alignSelf: 'stretch', height: 50, borderRadius: RADIUS.pill, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  likeSecondaryText: { fontSize: 16, ...FONT.bold },
  likeGhost: { height: 44, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  likeGhostText: { fontSize: 14, ...FONT.semibold },
});
