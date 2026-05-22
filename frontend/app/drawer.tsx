import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable, Alert, ScrollView, Switch, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Trash2, Download, Heart, MessageSquare, X, Bell, Moon, ChevronRight,
  Target, Tags, Wallet2, CloudUpload, CloudDownload, ShieldCheck, DollarSign,
} from '../src/components/SmoothIcons';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import Logo from '../src/components/Logo';
import { RADIUS, SPACE, FONT } from '../src/theme';
import {
  resetAll, getTransactions, getAccounts, getCategories,
  getSettings, patchSettings, Settings,
} from '../src/storage';
import { CURRENCIES } from '../src/utils';
import { useTheme } from '../src/ThemeContext';
import { requestNotificationPermissions, scheduleDailyReminder, cancelAllReminders } from '../src/notifications';

export default function Drawer() {
  const router = useRouter();
  const { colors, themePreference, refreshTheme } = useTheme();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [showThemeDropdown, setShowThemeDropdown] = useState(false);
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);

  useEffect(() => {
    getSettings().then(setSettings);
  }, []);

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

  /* ── Export (CSV spreadsheet) ── */
  async function exportData() {
    try {
      const [tx, accs, cats, s] = await Promise.all([
        getTransactions(), getAccounts(), getCategories(), getSettings(),
      ]);
      const sym = s?.currencySymbol ?? '$';
      const accName = (id: string) => accs.find(a => a.id === id)?.name || '';
      const catName = (id?: string) => cats.find(c => c.id === id)?.name || '';

      // Build CSV
      const header = 'Date,Type,Category,Account,To Account,Amount,Note';
      const rows = tx.map(t => {
        const date = t.date.slice(0, 10);
        const type = t.type.charAt(0).toUpperCase() + t.type.slice(1);
        const cat = catName(t.categoryId);
        const acc = accName(t.accountId);
        const toAcc = t.toAccountId ? accName(t.toAccountId) : '';
        const amount = t.amount.toFixed(2);
        const note = (t.note || '').replace(/"/g, '""');
        return `${date},${type},"${cat}","${acc}","${toAcc}",${sym}${amount},"${note}"`;
      });
      const csv = [header, ...rows].join('\n');

      const fileName = `Myfin_Export_${new Date().toISOString().slice(0, 10)}.csv`;
      const filePath = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(filePath, csv, { encoding: FileSystem.EncodingType.UTF8 });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filePath, { mimeType: 'text/csv', dialogTitle: 'Export Myfin Records' });
      } else {
        Alert.alert('Export Complete', `Saved ${tx.length} records to ${fileName}`);
      }
    } catch {
      Alert.alert('Export Failed', 'Could not export data. Please try again.');
    }
  }

  /* ── Backup (JSON file) ── */
  async function backupData() {
    try {
      const keys = ['mm.accounts', 'mm.categories', 'mm.transactions', 'mm.budgets', 'mm.settings'];
      const stores = await AsyncStorage.multiGet(keys);
      const backup: Record<string, any> = { _myfin_backup: true, _version: '1.0', _date: new Date().toISOString() };
      for (const [k, v] of stores) {
        backup[k] = v ? JSON.parse(v) : null;
      }
      const json = JSON.stringify(backup, null, 2);

      const fileName = `Myfin_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      const filePath = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(filePath, json, { encoding: FileSystem.EncodingType.UTF8 });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filePath, { mimeType: 'application/json', dialogTitle: 'Backup Myfin Data' });
      } else {
        Alert.alert('Backup Complete', `Saved backup to ${fileName}`);
      }
    } catch {
      Alert.alert('Backup Failed', 'Could not create backup. Please try again.');
    }
  }

  /* ── Restore Backup (JSON file) ── */
  async function restoreData() {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });

      if (res.canceled) return;

      const fileAsset = res.assets && res.assets[0];
      if (!fileAsset) return;
      const fileUri = fileAsset.uri;

      // Read file content
      const content = await FileSystem.readAsStringAsync(fileUri, { encoding: FileSystem.EncodingType.UTF8 });
      const backup = JSON.parse(content);

      // Validate backup structure
      if (!backup || backup._myfin_backup !== true) {
        Alert.alert('Invalid Backup', 'The selected file is not a valid Myfin backup.');
        return;
      }

      // Ask for confirmation
      Alert.alert(
        'Restore Backup',
        'Are you sure you want to restore this backup? This will overwrite all of your current accounts, categories, transactions, budgets, and settings. This cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Restore',
            style: 'destructive',
            onPress: async () => {
              const keys = ['mm.accounts', 'mm.categories', 'mm.transactions', 'mm.budgets', 'mm.settings'];
              const keyValPairs: [string, string][] = [];
              for (const key of keys) {
                if (backup[key] !== undefined && backup[key] !== null) {
                  keyValPairs.push([key, JSON.stringify(backup[key])]);
                }
              }
              if (keyValPairs.length > 0) {
                await AsyncStorage.multiSet(keyValPairs);
              }
              Alert.alert('Restore Complete', 'Your data has been restored successfully.', [
                { text: 'OK', onPress: () => router.replace('/') }
              ]);
            }
          }
        ]
      );
    } catch (err) {
      Alert.alert('Restore Failed', 'An error occurred while restoring data. Please make sure it is a valid JSON file.');
      console.error(err);
    }
  }

  /* ── Delete & Reset ── */
  function reset() {
    Alert.alert(
      'Delete & Reset',
      'This will permanently delete ALL your data including accounts, categories, budgets and transactions. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything', style: 'destructive',
          onPress: async () => { await resetAll(); router.replace('/'); },
        },
      ],
    );
  }

  /* ── Application actions ── */
  function likeApp() {
    Alert.alert('Thanks! ❤️', 'We appreciate your support! Consider rating us on the store.');
  }

  function sendFeedback() {
    const email = 'contact.ananta.raha@gmail.com';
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

  function openPrivacyPolicy() {
    Alert.alert(
      'Privacy Policy',
      'Your data is stored locally on your device. We do not collect, transmit, or store any of your personal or financial data on our servers.\n\nFor the full privacy policy, visit our website or contact us at contact.ananta.raha@gmail.com.',
      [{ text: 'OK' }],
    );
  }

  /* ── Navigate helpers ── */
  function navTo(route: string) {
    router.back();
    setTimeout(() => router.push(route as any), 300);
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

              {/* Notifications */}
              <GlassCard style={styles.item} radius={RADIUS.lg}>
                <View style={styles.itemRow}>
                  <View style={styles.itemLeft}>
                    <View style={[styles.itemIcon, { backgroundColor: 'rgba(99,102,241,0.15)' }]}>
                      <Bell size={16} color="#818CF8" />
                    </View>
                    <Text style={[styles.itemLabel, { color: colors.text }]}>Notifications</Text>
                  </View>
                  <Switch
                    value={settings?.reminderEnabled ?? false}
                    onValueChange={toggleNotifications}
                    trackColor={{ false: colors.divider, true: '#818CF8' }}
                    thumbColor="#fff"
                  />
                </View>
              </GlassCard>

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

              {/* ═════════ NAVIGATION ═════════ */}
              <Text style={[styles.section, { color: colors.textDim, marginTop: 14 }]}>NAVIGATION</Text>

              <DrawerNavItem Icon={Target} label="Budgets" onPress={() => navTo('/(tabs)/budgets')} colors={colors} />
              <DrawerNavItem Icon={Tags} label="Categories" onPress={() => navTo('/(tabs)/categories')} colors={colors} />
              <DrawerNavItem Icon={Wallet2} label="Accounts" onPress={() => navTo('/(tabs)/accounts')} colors={colors} />

              {/* ═════════ MANAGEMENT ═════════ */}
              <Text style={[styles.section, { color: colors.textDim, marginTop: 14 }]}>MANAGEMENT</Text>

              <DrawerNavItem Icon={Download} label="Export records" onPress={exportData} colors={colors} />
              <DrawerNavItem Icon={CloudUpload} label="Backup data" onPress={backupData} colors={colors} />
              <DrawerNavItem Icon={CloudDownload} label="Restore backup" onPress={restoreData} colors={colors} />
              <DrawerNavItem Icon={Trash2} label="Delete & reset" onPress={reset} danger colors={colors} />

              {/* ═════════ APPLICATION ═════════ */}
              <Text style={[styles.section, { color: colors.textDim, marginTop: 14 }]}>APPLICATION</Text>

              <DrawerNavItem Icon={Heart} label="Like the app" onPress={likeApp} colors={colors} />
              <DrawerNavItem Icon={MessageSquare} label="Send feedback" onPress={sendFeedback} colors={colors} />
              <DrawerNavItem Icon={ShieldCheck} label="Privacy policy" onPress={openPrivacyPolicy} colors={colors} />

            </ScrollView>
          </SafeAreaView>
        </GlassBackground>
      </Pressable>
    </Pressable>
  );
}

/* ── Reusable nav item with chevron ── */
function DrawerNavItem({ Icon, label, onPress, danger, colors }: any) {
  const iconBg = danger ? 'rgba(217,107,95,0.16)' : colors.keyAction;
  const iconColor = danger ? '#D96B5F' : colors.primary;
  const textColor = danger ? '#D96B5F' : colors.text;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
      <GlassCard
        style={[styles.item, danger && { borderColor: 'rgba(217,107,95,0.2)' }]}
        radius={RADIUS.lg}
      >
        <View style={styles.itemRow}>
          <View style={styles.itemLeft}>
            <View style={[styles.itemIcon, { backgroundColor: iconBg }]}>
              <Icon size={16} color={iconColor} />
            </View>
            <Text style={[styles.itemLabel, { color: textColor }]}>{label}</Text>
          </View>
          <ChevronRight size={16} color={danger ? '#D96B5F' : colors.textDim} />
        </View>
      </GlassCard>
    </TouchableOpacity>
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
  brandIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
