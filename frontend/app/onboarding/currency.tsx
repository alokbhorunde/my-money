import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Check, ArrowRight } from 'lucide-react-native';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import { COLORS, RADIUS, SPACE } from '../../src/theme';
import { CURRENCIES } from '../../src/utils';
import { getSettings, patchSettings } from '../../src/storage';

export default function CurrencyScreen() {
  const router = useRouter();
  const [code, setCode] = useState('USD');

  useEffect(() => { getSettings().then((s) => setCode(s.currency)); }, []);

  async function next() {
    const cur = CURRENCIES.find((c) => c.code === code) || CURRENCIES[0];
    await patchSettings({ currency: cur.code, currencySymbol: cur.symbol });
    router.push('/onboarding/reminder');
  }

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.header}>
          <Text style={styles.kicker}>Welcome</Text>
          <Text style={styles.title}>Choose your currency</Text>
          <Text style={styles.sub}>You can change this later in settings.</Text>
        </View>

        <GlassCard style={styles.list} radius={RADIUS.xl}>
          <FlatList
            data={CURRENCIES}
            keyExtractor={(i) => i.code}
            ItemSeparatorComponent={() => <View style={styles.sep} />}
            renderItem={({ item }) => {
              const active = item.code === code;
              return (
                <TouchableOpacity
                  testID={`currency-row-${item.code}`}
                  onPress={() => setCode(item.code)}
                  style={styles.row}
                  activeOpacity={0.7}
                >
                  <Text style={styles.symbol}>{item.symbol}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.code}>{item.code}</Text>
                  </View>
                  {active && <Check size={20} color={COLORS.cream} />}
                </TouchableOpacity>
              );
            }}
          />
        </GlassCard>

        <View style={styles.footer}>
          <TouchableOpacity testID="onboarding-currency-next" onPress={next} style={styles.cta} activeOpacity={0.85}>
            <Text style={styles.ctaText}>Next</Text>
            <ArrowRight size={20} color="#3F3E3B" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: SPACE.xl, paddingTop: SPACE.lg, paddingBottom: SPACE.md },
  kicker: { color: COLORS.cream, fontSize: 13, letterSpacing: 1.4, fontWeight: '600' },
  title: { color: COLORS.text, fontSize: 30, fontWeight: '700', marginTop: 4 },
  sub: { color: COLORS.textMuted, fontSize: 14, marginTop: 6 },
  list: { flex: 1, marginHorizontal: SPACE.lg, marginTop: SPACE.md, padding: SPACE.xs },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACE.md, paddingVertical: 14, gap: 14 },
  symbol: { color: COLORS.cream, fontSize: 22, fontWeight: '700', width: 36, textAlign: 'center' },
  name: { color: COLORS.text, fontSize: 16, fontWeight: '500' },
  code: { color: COLORS.textDim, fontSize: 12, marginTop: 2 },
  sep: { height: 1, backgroundColor: 'rgba(166,161,128,0.18)', marginHorizontal: SPACE.md },
  footer: { padding: SPACE.lg },
  cta: {
    backgroundColor: COLORS.cream,
    borderRadius: RADIUS.pill,
    paddingVertical: 16,
    paddingHorizontal: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: COLORS.cream,
    shadowOpacity: 0.4,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
  },
  ctaText: { color: '#3F3E3B', fontSize: 16, fontWeight: '700' },
});
