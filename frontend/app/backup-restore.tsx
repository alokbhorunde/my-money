import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert,
  Modal, Animated, Pressable, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft, CloudUpload, CloudDownload, FolderOpen,
  ChevronDown, Calendar, InformationCircle,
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
  getTransactions, getAccounts, getCategories,
  getSettings, getBudgets,
} from '../src/storage';
import { useTheme } from '../src/ThemeContext';

/* ─────────────── Constants ─────────────── */
const BACKUP_DIR_KEY = 'mm.backupDirectoryUri';

type BackupRange = 'all' | '7' | '15' | '30' | 'custom';

const RANGE_OPTIONS: { value: BackupRange; label: string }[] = [
  { value: 'all', label: 'All Data' },
  { value: '7', label: 'Last 7 Days' },
  { value: '15', label: 'Last 15 Days' },
  { value: '30', label: 'Last 30 Days' },
  { value: 'custom', label: 'Custom Date Range' },
];

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAYS_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

/* ─────────────── Helpers ─────────────── */
function pad(n: number) { return n < 10 ? `0${n}` : `${n}`; }
function fmtDate(d: Date) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function prettyDate(d: Date) { return `${pad(d.getDate())} ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`; }

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}
function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

/* ─────────────── Calendar Picker Modal ─────────────── */
function CalendarPicker({ visible, onClose, onSelect, initialDate, colors, isDark }: {
  visible: boolean;
  onClose: () => void;
  onSelect: (d: Date) => void;
  initialDate: Date;
  colors: any;
  isDark: boolean;
}) {
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [selected, setSelected] = useState(initialDate);
  const animValue = useRef(new Animated.Value(0)).current;
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (visible) {
      setShowModal(true);
      setViewYear(initialDate.getFullYear());
      setViewMonth(initialDate.getMonth());
      setSelected(initialDate);
      Animated.timing(animValue, { toValue: 1, duration: 220, useNativeDriver: true }).start();
    } else {
      Animated.timing(animValue, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => setShowModal(false));
    }
  }, [visible]);

  if (!showModal) return null;

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);
  const today = new Date();

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1); }
    else setViewMonth(viewMonth - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1); }
    else setViewMonth(viewMonth + 1);
  }
  function selectDay(day: number) {
    const d = new Date(viewYear, viewMonth, day);
    setSelected(d);
  }
  function confirm() {
    onSelect(selected);
    Animated.timing(animValue, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => { onClose(); });
  }
  function cancel() {
    Animated.timing(animValue, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => { onClose(); });
  }

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let i = 1; i <= daysInMonth; i++) cells.push(i);

  const backdropOpacity = animValue.interpolate({ inputRange: [0, 1], outputRange: [0, 0.5] });
  const scale = animValue.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });

  return (
    <Modal visible={showModal} transparent animationType="none" onRequestClose={cancel}>
      <View style={calStyles.container}>
        <Animated.View style={[calStyles.backdrop, { opacity: backdropOpacity, backgroundColor: '#000' }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={cancel} />
        </Animated.View>
        <Animated.View style={[
          calStyles.card,
          {
            transform: [{ scale }],
            opacity: animValue,
            backgroundColor: isDark ? '#1A1A1A' : '#FDFBF7',
            borderColor: colors.glassBorder,
          },
        ]}>
          {/* Month/Year nav */}
          <View style={calStyles.monthRow}>
            <TouchableOpacity onPress={prevMonth} style={calStyles.navBtn}>
              <ArrowLeft size={18} color={colors.primary} />
            </TouchableOpacity>
            <Text style={[calStyles.monthLabel, { color: colors.text }]}>
              {MONTHS[viewMonth]} {viewYear}
            </Text>
            <TouchableOpacity onPress={nextMonth} style={calStyles.navBtn}>
              <ArrowLeft size={18} color={colors.primary} style={{ transform: [{ scaleX: -1 }] }} />
            </TouchableOpacity>
          </View>

          {/* Day headers */}
          <View style={calStyles.dayHeaderRow}>
            {DAYS_SHORT.map(d => (
              <Text key={d} style={[calStyles.dayHeader, { color: colors.textDim }]}>{d}</Text>
            ))}
          </View>

          {/* Calendar grid */}
          <View style={calStyles.grid}>
            {cells.map((day, idx) => {
              if (day === null) return <View key={`e${idx}`} style={calStyles.cell} />;
              const isSelected = selected.getDate() === day && selected.getMonth() === viewMonth && selected.getFullYear() === viewYear;
              const isToday = today.getDate() === day && today.getMonth() === viewMonth && today.getFullYear() === viewYear;
              return (
                <TouchableOpacity
                  key={`d${day}`}
                  style={[
                    calStyles.cell,
                    isSelected && { backgroundColor: '#818CF8', borderRadius: 20 },
                    isToday && !isSelected && { borderWidth: 1, borderColor: '#818CF8', borderRadius: 20 },
                  ]}
                  onPress={() => selectDay(day)}
                  activeOpacity={0.7}
                >
                  <Text style={[
                    calStyles.cellText,
                    { color: isSelected ? '#fff' : colors.text },
                    isToday && !isSelected && { color: '#818CF8' },
                  ]}>{day}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Actions */}
          <View style={calStyles.actions}>
            <TouchableOpacity onPress={cancel} style={[calStyles.actionBtn, { borderColor: colors.glassBorder, borderWidth: 1 }]}>
              <Text style={[calStyles.actionText, { color: colors.textDim }]}>CANCEL</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={confirm} style={[calStyles.actionBtn, { backgroundColor: '#818CF8' }]}>
              <Text style={[calStyles.actionText, { color: '#fff' }]}>SELECT</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const calStyles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  backdrop: { ...StyleSheet.absoluteFillObject },
  card: {
    width: '88%',
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    padding: SPACE.lg,
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACE.md,
  },
  navBtn: { padding: 8 },
  monthLabel: { fontSize: 16, ...FONT.bold },
  dayHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  dayHeader: { fontSize: 11, ...FONT.bold, width: 36, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: { fontSize: 13, ...FONT.semibold },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: SPACE.lg,
  },
  actionBtn: {
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderRadius: RADIUS.md,
  },
  actionText: { fontSize: 13, ...FONT.bold, letterSpacing: 0.5 },
});

/* ═══════════════ MAIN SCREEN ═══════════════ */
export default function BackupRestoreScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const [backupRange, setBackupRange] = useState<BackupRange>('all');
  const [showRangeDropdown, setShowRangeDropdown] = useState(false);
  const [fromDate, setFromDate] = useState(() => { const d = new Date(); d.setDate(d.getDate() - 7); return d; });
  const [toDate, setToDate] = useState(() => new Date());
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);
  const [directoryUri, setDirectoryUri] = useState<string | null>(null);
  const [directoryName, setDirectoryName] = useState<string | null>(null);
  const [isBackingUp, setIsBackingUp] = useState(false);

  useEffect(() => {
    // Load saved directory
    AsyncStorage.getItem(BACKUP_DIR_KEY).then((uri) => {
      if (uri) {
        setDirectoryUri(uri);
        // Extract human-readable name
        const decoded = decodeURIComponent(uri);
        const parts = decoded.split('/');
        setDirectoryName(parts[parts.length - 1] || parts[parts.length - 2] || 'Selected Folder');
      }
    });
  }, []);

  /* ── Compute date range ── */
  function getDateRange(): { from: Date | null; to: Date | null } {
    const now = new Date();
    switch (backupRange) {
      case '7': { const d = new Date(); d.setDate(now.getDate() - 7); return { from: d, to: now }; }
      case '15': { const d = new Date(); d.setDate(now.getDate() - 15); return { from: d, to: now }; }
      case '30': { const d = new Date(); d.setDate(now.getDate() - 30); return { from: d, to: now }; }
      case 'custom': return { from: fromDate, to: toDate };
      default: return { from: null, to: null };
    }
  }

  /* ── Select Directory (SAF on Android) ── */
  async function selectDirectory() {
    if (Platform.OS !== 'android') {
      Alert.alert(
        'Not Supported',
        'Directory selection is only available on Android. On this platform, backup files will be shared via the system share sheet.',
      );
      return;
    }
    try {
      const SAF = FileSystem.StorageAccessFramework;
      const perms = await SAF.requestDirectoryPermissionsAsync();
      if (perms.granted) {
        setDirectoryUri(perms.directoryUri);
        await AsyncStorage.setItem(BACKUP_DIR_KEY, perms.directoryUri);
        const decoded = decodeURIComponent(perms.directoryUri);
        const parts = decoded.split('/');
        setDirectoryName(parts[parts.length - 1] || parts[parts.length - 2] || 'Selected Folder');
        Alert.alert('Directory Selected', 'Backup files will be saved to your chosen folder.');
      }
    } catch (e) {
      Alert.alert('Error', 'Could not select directory. Please try again.');
    }
  }

  async function backupData() {
    if (isBackingUp) return;
    // Prompt to select directory if none chosen on Android
    if (!directoryUri && Platform.OS === 'android') {
      Alert.alert(
        'Backup directory',
        'Please choose a directory/folder, where Myfin can create new backup files, or search for older backup files for you to restore.',
        [
          { text: 'CANCEL', style: 'cancel' },
          {
            text: 'NEXT',
            onPress: async () => {
              try {
                const SAF = FileSystem.StorageAccessFramework;
                const perms = await SAF.requestDirectoryPermissionsAsync();
                if (perms.granted) {
                  setDirectoryUri(perms.directoryUri);
                  await AsyncStorage.setItem(BACKUP_DIR_KEY, perms.directoryUri);
                  const decoded = decodeURIComponent(perms.directoryUri);
                  const parts = decoded.split('/');
                  setDirectoryName(parts[parts.length - 1] || parts[parts.length - 2] || 'Selected Folder');
                  // Now proceed with backup using the new directory
                  performBackup(perms.directoryUri);
                }
              } catch {
                Alert.alert('Error', 'Could not select directory.');
              }
            },
          },
        ],
      );
      return;
    }
    performBackup(directoryUri);
  }

  async function performBackup(dirUri: string | null) {
    setIsBackingUp(true);
    try {
      const keys = ['mm.accounts', 'mm.categories', 'mm.transactions', 'mm.budgets', 'mm.settings'];
      const stores = await AsyncStorage.multiGet(keys);
      const backup: Record<string, any> = { _myfin_backup: true, _version: '1.0', _date: new Date().toISOString() };

      const { from, to } = getDateRange();

      for (const [k, v] of stores) {
        if (!v) { backup[k] = null; continue; }
        let parsed = JSON.parse(v);

        // Filter transactions by date range
        if (k === 'mm.transactions' && from && to) {
          const fromStr = fmtDate(from);
          const toStr = fmtDate(to);
          parsed = (parsed as any[]).filter((tx: any) => {
            const txDate = (tx.date || '').slice(0, 10);
            return txDate >= fromStr && txDate <= toStr;
          });
          backup._dateRange = { from: fromStr, to: toStr };
        }
        backup[k] = parsed;
      }

      // Count transactions for feedback
      const txCount = backup['mm.transactions'] ? (backup['mm.transactions'] as any[]).length : 0;

      const json = JSON.stringify(backup, null, 2);
      const dateSlug = new Date().toISOString().slice(0, 10);
      const fileName = `Myfin_Backup_${dateSlug}.mbak`;

      // Try to save to selected directory (Android SAF)
      if (dirUri && Platform.OS === 'android') {
        try {
          const SAF = FileSystem.StorageAccessFramework;
          const fileUri = await SAF.createFileAsync(dirUri!, fileName, 'application/octet-stream');
          await FileSystem.writeAsStringAsync(fileUri, json, { encoding: FileSystem.EncodingType.UTF8 });
          Alert.alert(
            'Backup Complete ✓',
            `Saved ${txCount} transaction${txCount !== 1 ? 's' : ''} to your backup directory.`,
          );
          return;
        } catch {
          // Fallback to share
        }
      }

      // Fallback: write to document directory and share
      const filePath = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(filePath, json, { encoding: FileSystem.EncodingType.UTF8 });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(filePath, { mimeType: 'application/octet-stream', dialogTitle: 'Backup Myfin Data' });
      } else {
        Alert.alert('Backup Complete', `Saved ${txCount} transaction${txCount !== 1 ? 's' : ''} to ${fileName}`);
      }
    } catch {
      Alert.alert('Backup Failed', 'Could not create backup. Please try again.');
    } finally {
      setIsBackingUp(false);
    }
  }

  /* ── Restore ── */
  async function restoreData() {
    try {
      const res = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
      if (res.canceled) return;
      const fileAsset = res.assets && res.assets[0];
      if (!fileAsset) return;

      const content = await FileSystem.readAsStringAsync(fileAsset.uri, { encoding: FileSystem.EncodingType.UTF8 });
      const backup = JSON.parse(content);

      if (!backup || backup._myfin_backup !== true) {
        Alert.alert('Invalid Backup', 'The selected file is not a valid Myfin backup.');
        return;
      }

      Alert.alert(
        'Restore Backup',
        'Are you sure you want to restore this backup? This will overwrite all of your current data. This cannot be undone.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Restore',
            style: 'destructive',
            onPress: async () => {
              const keys = ['mm.accounts', 'mm.categories', 'mm.transactions', 'mm.budgets', 'mm.settings'];
              const pairs: [string, string][] = [];
              for (const key of keys) {
                if (backup[key] !== undefined && backup[key] !== null) {
                  pairs.push([key, JSON.stringify(backup[key])]);
                }
              }
              if (pairs.length > 0) await AsyncStorage.multiSet(pairs);
              Alert.alert('Restore Complete', 'Your data has been restored successfully.', [
                { text: 'OK', onPress: () => router.replace('/') },
              ]);
            },
          },
        ],
      );
    } catch {
      Alert.alert('Restore Failed', 'An error occurred while restoring data. Please make sure it is a valid .mbak backup file.');
    }
  }

  const rangeLabel = RANGE_OPTIONS.find(r => r.value === backupRange)?.label || 'All Data';

  return (
    <GlassBackground style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {/* ── Header ── */}
        <View style={styles.top}>
          <TouchableOpacity testID="backup-back" onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color={colors.primary} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.primary }]}>Backup & Restore</Text>
        </View>

        <ScrollView contentContainerStyle={{ paddingHorizontal: SPACE.lg, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>

          {/* ── Illustration ── */}
          <View style={styles.illustration}>
            <View style={[styles.fileIcon, { backgroundColor: isDark ? 'rgba(129,140,248,0.12)' : 'rgba(129,140,248,0.10)', borderColor: colors.glassBorder }]}>
              <View style={styles.fileIconInner}>
                <View style={[styles.fileLine, { backgroundColor: colors.primary + '30' }]} />
                <View style={[styles.fileLine, { backgroundColor: colors.primary + '20', width: '60%' }]} />
                <View style={[styles.fileLine, { backgroundColor: colors.primary + '15', width: '45%' }]} />
              </View>
              <Text style={[styles.fileExt, { color: colors.textDim }]}>.mbak</Text>
            </View>
            <View style={styles.connectorDots}>
              <View style={[styles.dot, { backgroundColor: colors.textDim + '40' }]} />
              <View style={[styles.dot, { backgroundColor: colors.textDim + '60' }]} />
            </View>
            <View style={[styles.brandBadge, { borderColor: '#818CF8', backgroundColor: isDark ? 'rgba(129,140,248,0.08)' : 'rgba(129,140,248,0.06)' }]}>
              <Logo size={22} style={{ borderRadius: 6, overflow: 'hidden' }} />
              <Text style={[styles.brandBadgeText, { color: colors.primary }]}>Myfin</Text>
            </View>
          </View>

          {/* ── Instructions ── */}
          <GlassCard style={styles.instructionsCard} radius={RADIUS.lg}>
            <Text style={[styles.instructionText, { color: colors.textMuted }]}>
              {'● To make a backup, press BACKUP NOW, and Myfin will create a single backup file(.mbak) inside your backup directory.'}
            </Text>
            <Text style={[styles.instructionText, { color: colors.textMuted, marginTop: 10 }]}>
              {'● To restore a backup file, make sure that the file(.mbak) exists inside your selected backup directory, then press RESTORE. Myfin will display a list of backup files found inside your backup directory.'}
            </Text>
            <Text style={[styles.instructionText, { color: colors.textMuted, marginTop: 10 }]}>
              {'● It is recommended to create backups regularly and keep the latest backup files in a safer place (ie. your computer or cloud storage).'}
            </Text>
          </GlassCard>

          {/* ── Backup Range Selector ── */}
          <Text style={[styles.sectionLabel, { color: colors.textDim }]}>BACKUP RANGE</Text>
          <TouchableOpacity onPress={() => setShowRangeDropdown(!showRangeDropdown)} activeOpacity={0.85}>
            <GlassCard style={styles.dropdownCard} radius={RADIUS.lg}>
              <View style={styles.dropdownRow}>
                <View style={styles.dropdownLeft}>
                  <View style={[styles.iconCircle, { backgroundColor: 'rgba(129,140,248,0.15)' }]}>
                    <Calendar size={16} color="#818CF8" />
                  </View>
                  <Text style={[styles.dropdownLabel, { color: colors.text }]}>{rangeLabel}</Text>
                </View>
                <ChevronDown size={16} color={colors.textDim} style={showRangeDropdown ? { transform: [{ rotate: '180deg' }] } : undefined} />
              </View>

              {showRangeDropdown && (
                <View style={[styles.dropdownList, { borderColor: colors.glassBorder }]}>
                  {RANGE_OPTIONS.map((opt) => {
                    const active = backupRange === opt.value;
                    return (
                      <TouchableOpacity
                        key={opt.value}
                        onPress={() => { setBackupRange(opt.value); setShowRangeDropdown(false); }}
                        style={styles.dropdownItem}
                      >
                        <Text style={[styles.dropdownItemText, { color: active ? '#818CF8' : colors.textMuted }]}>
                          {opt.label}
                        </Text>
                        {active && <View style={styles.activeDot} />}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </GlassCard>
          </TouchableOpacity>

          {/* ── Custom Date Range ── */}
          {backupRange === 'custom' && (
            <View style={styles.dateRangeContainer}>
              <TouchableOpacity style={{ flex: 1 }} onPress={() => setShowFromPicker(true)} activeOpacity={0.85}>
                <GlassCard style={styles.dateCard} radius={RADIUS.md}>
                  <Text style={[styles.dateLabel, { color: colors.textDim }]}>FROM</Text>
                  <Text style={[styles.dateValue, { color: colors.text }]}>{prettyDate(fromDate)}</Text>
                </GlassCard>
              </TouchableOpacity>
              <View style={[styles.dateArrow, { backgroundColor: colors.textDim + '20' }]}>
                <ArrowLeft size={14} color={colors.textDim} style={{ transform: [{ scaleX: -1 }] }} />
              </View>
              <TouchableOpacity style={{ flex: 1 }} onPress={() => setShowToPicker(true)} activeOpacity={0.85}>
                <GlassCard style={styles.dateCard} radius={RADIUS.md}>
                  <Text style={[styles.dateLabel, { color: colors.textDim }]}>TO</Text>
                  <Text style={[styles.dateValue, { color: colors.text }]}>{prettyDate(toDate)}</Text>
                </GlassCard>
              </TouchableOpacity>
            </View>
          )}

          {/* ── Directory Info ── */}
          {directoryUri && (
            <View style={[styles.dirInfo, { backgroundColor: isDark ? 'rgba(129,140,248,0.06)' : 'rgba(129,140,248,0.05)', borderColor: colors.glassBorder }]}>
              <FolderOpen size={14} color="#818CF8" />
              <Text style={[styles.dirInfoText, { color: colors.textMuted }]} numberOfLines={1}>
                {directoryName || 'Selected folder'}
              </Text>
            </View>
          )}

          {/* ── Action Buttons ── */}
          <View style={{ gap: 10, marginTop: SPACE.lg }}>
            <TouchableOpacity
              onPress={backupData}
              activeOpacity={0.85}
              style={[styles.actionBtn, styles.actionBtnPrimary, { borderColor: colors.primary + '30' }]}
              disabled={isBackingUp}
            >
              <CloudUpload size={18} color={colors.primary} />
              <Text style={[styles.actionBtnText, { color: colors.primary }]}>
                {isBackingUp ? 'BACKING UP...' : 'BACKUP NOW'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={restoreData}
              activeOpacity={0.85}
              style={[styles.actionBtn, { borderColor: colors.primary + '20' }]}
            >
              <CloudDownload size={18} color={colors.primary} />
              <Text style={[styles.actionBtnText, { color: colors.primary }]}>RESTORE</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={selectDirectory}
              activeOpacity={0.85}
              style={[styles.actionBtn, { borderColor: colors.primary + '20' }]}
            >
              <FolderOpen size={18} color={colors.primary} />
              <Text style={[styles.actionBtnText, { color: colors.primary }]}>SELECT/CHANGE DIRECTORY</Text>
            </TouchableOpacity>
          </View>

          {/* ── Footer Note ── */}
          <View style={styles.footerNote}>
            <InformationCircle size={16} color={colors.textDim} />
            <Text style={[styles.footerNoteText, { color: colors.textDim }]}>
              Myfin will create new backup files in your selected directory.
            </Text>
          </View>

        </ScrollView>
      </SafeAreaView>

      {/* ── Calendar Modals ── */}
      <CalendarPicker
        visible={showFromPicker}
        onClose={() => setShowFromPicker(false)}
        onSelect={(d) => { setFromDate(d); setShowFromPicker(false); }}
        initialDate={fromDate}
        colors={colors}
        isDark={isDark}
      />
      <CalendarPicker
        visible={showToPicker}
        onClose={() => setShowToPicker(false)}
        onSelect={(d) => { setToDate(d); setShowToPicker(false); }}
        initialDate={toDate}
        colors={colors}
        isDark={isDark}
      />
    </GlassBackground>
  );
}

/* ─────────────── Styles ─────────────── */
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

  /* Illustration */
  illustration: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACE.xl,
    gap: 0,
  },
  fileIcon: {
    width: 80,
    height: 96,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  fileIconInner: { width: '100%', gap: 6 },
  fileLine: {
    height: 3,
    borderRadius: 2,
    width: '80%',
  },
  fileExt: { fontSize: 10, ...FONT.bold, marginTop: 8 },
  connectorDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 10,
  },
  dot: { width: 5, height: 5, borderRadius: 3 },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderRadius: RADIUS.md,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  brandBadgeText: { fontSize: 18, ...FONT.headingBold },

  /* Instructions */
  instructionsCard: {
    padding: SPACE.md,
    marginBottom: SPACE.md,
  },
  instructionText: { fontSize: 12, ...FONT.body, lineHeight: 18 },

  /* Section label */
  sectionLabel: {
    fontSize: 10,
    ...FONT.bold,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    marginBottom: 6,
    marginTop: SPACE.sm,
    marginLeft: 4,
  },

  /* Dropdown */
  dropdownCard: {
    paddingVertical: 12,
    paddingHorizontal: SPACE.sm,
  },
  dropdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropdownLabel: { fontSize: 13, ...FONT.semibold },
  dropdownList: {
    marginTop: 10,
    borderTopWidth: 1,
    paddingTop: 8,
    gap: 2,
  },
  dropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownItemText: { fontSize: 13, ...FONT.semibold },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#818CF8',
  },

  /* Date range */
  dateRangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: SPACE.sm,
  },
  dateCard: {
    paddingVertical: 10,
    paddingHorizontal: SPACE.sm,
    alignItems: 'center',
  },
  dateLabel: { fontSize: 9, ...FONT.bold, letterSpacing: 1, marginBottom: 2 },
  dateValue: { fontSize: 12, ...FONT.semibold },
  dateArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Directory info */
  dirInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    marginTop: SPACE.sm,
  },
  dirInfoText: { fontSize: 11, ...FONT.body, flex: 1 },

  /* Action buttons */
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 14,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
  },
  actionBtnPrimary: {
    borderWidth: 2,
  },
  actionBtnText: { fontSize: 14, ...FONT.bold, letterSpacing: 1 },

  /* Footer */
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: SPACE.xl,
    paddingHorizontal: 4,
  },
  footerNoteText: { fontSize: 11, ...FONT.body, flex: 1 },
});
