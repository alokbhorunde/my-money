import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Linking, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  Trash2, Download, Heart, MessageSquare, Bell, ChevronRight,
  Wallet, Tags, Cash, CloudUpload, CloudDownload, ShieldCheck, ArrowLeft,
} from '../src/components/SmoothIcons';
import * as FileSystem from 'expo-file-system/legacy';
import * as WebBrowser from 'expo-web-browser';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import { RADIUS, SPACE, FONT } from '../src/theme';
import {
  resetAll, getTransactions, getAccounts, getCategories,
  getSettings, patchSettings, Settings as StorageSettings,
} from '../src/storage';
import { useTheme } from '../src/ThemeContext';
import { requestNotificationPermissions, scheduleDailyReminder, cancelAllReminders } from '../src/notifications';

export default function SettingsScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [settings, setSettings] = useState<StorageSettings | null>(null);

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

          {/* ═════════ NAVIGATION ═════════ */}
          <Text style={[styles.section, { color: colors.textDim, marginTop: 14 }]}>NAVIGATION</Text>

          <SettingsNavItem Icon={Wallet} label="Budgets" onPress={() => navTo('/(tabs)/budgets')} colors={colors} />
          <SettingsNavItem Icon={Tags} label="Categories" onPress={() => navTo('/(tabs)/categories')} colors={colors} />
          <SettingsNavItem Icon={Cash} label="Accounts" onPress={() => navTo('/(tabs)/accounts')} colors={colors} />

          {/* ═════════ MANAGEMENT ═════════ */}
          <Text style={[styles.section, { color: colors.textDim, marginTop: 14 }]}>MANAGEMENT</Text>

          <SettingsNavItem Icon={Download} label="Export records" onPress={exportData} colors={colors} />
          <SettingsNavItem Icon={CloudUpload} label="Backup data" onPress={backupData} colors={colors} />
          <SettingsNavItem Icon={CloudDownload} label="Restore backup" onPress={restoreData} colors={colors} />
          <SettingsNavItem Icon={Trash2} label="Delete & reset" onPress={reset} danger colors={colors} />

          {/* ═════════ APPLICATION ═════════ */}
          <Text style={[styles.section, { color: colors.textDim, marginTop: 14 }]}>APPLICATION</Text>

          <SettingsNavItem Icon={Heart} label="Like the app" onPress={likeApp} colors={colors} />
          <SettingsNavItem Icon={MessageSquare} label="Send feedback" onPress={sendFeedback} colors={colors} />
          <SettingsNavItem Icon={ShieldCheck} label="Privacy policy" onPress={openPrivacyPolicy} colors={colors} />

        </ScrollView>
      </SafeAreaView>
    </GlassBackground>
  );
}

function SettingsNavItem({ Icon, label, onPress, danger, colors }: any) {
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
  itemIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemLabel: { fontSize: 13, ...FONT.semibold },
});
