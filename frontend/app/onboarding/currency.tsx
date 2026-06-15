import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Check, ArrowRight } from '../../src/components/SmoothIcons';
import GlassBackground from '../../src/components/GlassBackground';
import GlassCard from '../../src/components/GlassCard';
import Brand from '../../src/components/Brand';
import { RADIUS, SPACE, FONT } from '../../src/theme';
import { CURRENCIES } from '../../src/utils';
import { getSettings, patchSettings } from '../../src/storage';
import { useTheme } from '../../src/ThemeContext';

export default function CurrencyScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [code, setCode] = useState('INR');

  useEffect(() => { getSettings().then((s) => setCode(s.currency)); }, []);

  async function next() {
    const cur = CURRENCIES.find((c) => c.code === code) || CURRENCIES[0];
    await patchSettings({ currency: cur.code, currencySymbol: cur.symbol });
    router.push('/onboarding/reminder');
  }

  return (
    <GlassBackground>
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.brandTop}>
          <Brand size={30} fontSize={20} />
        </View>
        <View style={styles.header}>
          <Text style={[styles.kicker, { color: colors.primary }]}>Welcome</Text>
          <Text style={[styles.title, { color: colors.text }]}>Choose your currency</Text>
          <Text style={[styles.sub, { color: colors.textMuted }]}>You can change this later in settings.</Text>
        </View>

        <GlassCard style={styles.list} radius={RADIUS.xl}>
          <FlatList
            data={CURRENCIES}
            keyExtractor={(i) => i.code}
            ItemSeparatorComponent={() => <View style={[styles.sep, { backgroundColor: colors.glassBorder }]} />}
            renderItem={({ item }) => {
              const active = item.code === code;
              return (
                <TouchableOpacity
                  testID={`currency-row-${item.code}`}
                  onPress={() => setCode(item.code)}
                  style={styles.row}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.symbol, { color: colors.primary }]}>{item.symbol}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
                    <Text style={[styles.code, { color: colors.textDim }]}>{item.code}</Text>
                  </View>
                  {active && <Check size={24} color={colors.primary} />}
                </TouchableOpacity>
              );
            }}
          />
        </GlassCard>

        <View style={styles.footer}>
          <TouchableOpacity testID="onboarding-currency-next" onPress={next} style={[styles.cta, { backgroundColor: colors.primary, shadowColor: isDark ? colors.primary : 'rgba(0,0,0,0.3)' }]} activeOpacity={0.85}>
            <Text style={[styles.ctaText, { color: isDark ? colors.bgDeep : colors.bg }]}>Next</Text>
            <ArrowRight size={20} color={isDark ? colors.bgDeep : colors.bg} />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  brandTop: { alignItems: 'center', paddingTop: SPACE.lg, paddingBottom: SPACE.xs },
  header: { paddingHorizontal: SPACE.xl, paddingTop: SPACE.md, paddingBottom: SPACE.md },
  kicker: { fontSize: 13, letterSpacing: 1.4, ...FONT.bold, textTransform: 'uppercase' },
  title: { fontSize: 30, ...FONT.headingBold, marginTop: 8 },
  sub: { fontSize: 16, ...FONT.body, marginTop: 8 },
  list: { flex: 1, marginHorizontal: SPACE.lg, marginTop: SPACE.md, padding: SPACE.xs },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACE.md, paddingVertical: 16, gap: 14 },
  symbol: { fontSize: 24, ...FONT.bold, width: 44, textAlign: 'center' },
  name: { fontSize: 18, ...FONT.semibold },
  code: { fontSize: 14, ...FONT.body, marginTop: 2 },
  sep: { height: 1, marginHorizontal: SPACE.md },
  footer: { padding: SPACE.xl },
  cta: {
    borderRadius: RADIUS.pill,
    paddingVertical: 16,
    paddingHorizontal: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  ctaText: { fontSize: 18, ...FONT.bold },
});
