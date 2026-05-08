import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Wallet, Settings as SettingsIcon, Trash2, Download, Heart, MessageSquare, X } from 'lucide-react-native';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import { COLORS, RADIUS, SPACE } from '../src/theme';
import { resetAll, getTransactions } from '../src/storage';

export default function Drawer() {
  const router = useRouter();

  async function exportData() {
    const tx = await getTransactions();
    Alert.alert('Export', `Exported ${tx.length} transactions to console (demo).`);
    console.log('MyMoney export:', JSON.stringify(tx, null, 2));
  }
  async function reset() {
    Alert.alert('Reset all data', 'This will delete every account, category and transaction. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset', style: 'destructive',
        onPress: async () => { await resetAll(); router.replace('/'); },
      },
    ]);
  }

  return (
    <Pressable style={styles.backdrop} onPress={() => router.back()}>
      <Pressable onPress={(e) => e.stopPropagation()} style={styles.sheet}>
        <GlassBackground style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1 }}>
            <View style={styles.top}>
              <View style={styles.brand}>
                <View style={styles.brandIcon}><Wallet size={20} color={COLORS.cream} /></View>
                <View>
                  <Text style={styles.brandName}>MyMoney</Text>
                  <Text style={styles.brandVer}>v1.0.0</Text>
                </View>
              </View>
              <TouchableOpacity testID="drawer-close" onPress={() => router.back()} style={styles.iconBtn}>
                <X size={22} color={COLORS.cream} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ padding: SPACE.lg, gap: 12 }}>
              <Text style={styles.section}>Management</Text>
              <DrawerItem testID="drawer-export" Icon={Download} label="Export records" onPress={exportData} />
              <DrawerItem testID="drawer-reset" Icon={Trash2} label="Delete & reset" onPress={reset} danger />

              <Text style={[styles.section, { marginTop: 18 }]}>Application</Text>
              <DrawerItem testID="drawer-like" Icon={Heart} label="Like the app" onPress={() => Alert.alert('Thanks ❤️')} />
              <DrawerItem testID="drawer-feedback" Icon={MessageSquare} label="Send feedback" onPress={() => Alert.alert('Feedback', 'hello@mymoney.app')} />
              <DrawerItem testID="drawer-settings" Icon={SettingsIcon} label="Settings" onPress={() => router.replace('/onboarding/currency')} />
            </ScrollView>
          </SafeAreaView>
        </GlassBackground>
      </Pressable>
    </Pressable>
  );
}

function DrawerItem({ Icon, label, onPress, danger, testID }: any) {
  return (
    <TouchableOpacity testID={testID} onPress={onPress} activeOpacity={0.85}>
      <GlassCard style={styles.item} radius={RADIUS.lg}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={[styles.itemIcon, danger && { backgroundColor: 'rgba(255,139,110,0.16)', borderColor: 'rgba(255,139,110,0.3)' }]}>
            <Icon size={18} color={danger ? COLORS.red : COLORS.cream} />
          </View>
          <Text style={[styles.itemLabel, danger && { color: COLORS.red }]}>{label}</Text>
        </View>
      </GlassCard>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: { width: '82%', height: '100%', borderTopRightRadius: 32, borderBottomRightRadius: 32, overflow: 'hidden' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACE.lg, paddingVertical: SPACE.md },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  brandIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(239,232,165,0.18)' },
  brandName: { color: COLORS.cream, fontSize: 18, fontWeight: '700' },
  brandVer: { color: COLORS.textDim, fontSize: 11 },
  iconBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 19 },
  section: { color: COLORS.textMuted, fontSize: 11, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: 4 },
  item: { paddingVertical: 14, paddingHorizontal: SPACE.md },
  itemIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(239,232,165,0.12)', borderWidth: 1, borderColor: 'rgba(239,232,165,0.18)' },
  itemLabel: { color: COLORS.text, fontSize: 15, fontWeight: '600' },
});
