import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Pressable, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Mic, Square, X, Sparkles } from 'lucide-react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, cancelAnimation, withSpring } from 'react-native-reanimated';
import { AudioModule, useAudioRecorder, RecordingPresets } from 'expo-audio';
import GlassBackground from '../src/components/GlassBackground';
import GlassCard from '../src/components/GlassCard';
import { COLORS, RADIUS, SPACE } from '../src/theme';
import { addTransaction, getAccounts, getCategories } from '../src/storage';
import { parseVoice, transcribeVoice } from '../src/api';

export default function VoiceEntry() {
  const router = useRouter();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState<null | string>(null);
  const [transcript, setTranscript] = useState('');
  const [parsed, setParsed] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const pulse = useSharedValue(1);

  useEffect(() => {
    if (recording) {
      pulse.value = withRepeat(withTiming(1.3, { duration: 700 }), -1, true);
    } else {
      cancelAnimation(pulse);
      pulse.value = withSpring(1);
    }
  }, [recording]);

  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));

  async function start() {
    setError(null);
    setTranscript(''); setParsed(null);
    try {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      if (!status.granted) { setError('Microphone permission denied'); return; }
      await recorder.prepareToRecordAsync();
      recorder.record();
      setRecording(true);
    } catch (e: any) {
      setError(`Could not start recording: ${e?.message || e}`);
    }
  }

  async function stop() {
    if (!recording) return;
    setRecording(false);
    try {
      await recorder.stop();
      const uri = recorder.uri;
      if (!uri) { setError('No audio captured'); return; }
      setBusy('Transcribing…');
      const mime = Platform.OS === 'web' ? 'audio/webm' : (uri.endsWith('.wav') ? 'audio/wav' : 'audio/m4a');
      const r = await transcribeVoice(uri, mime);
      setTranscript(r.text);
      setBusy('Parsing…');
      const cats = await getCategories();
      const p = await parseVoice(r.text, cats.map((c) => c.name));
      setParsed(p);
    } catch (e: any) {
      setError(`Failed: ${e?.message || e}`);
    } finally {
      setBusy(null);
    }
  }

  async function saveParsed() {
    if (!parsed?.amount) return;
    const [accs, cats] = await Promise.all([getAccounts(), getCategories()]);
    const account = accs[0];
    if (!account) return;
    const cat = cats.find((c) => c.name.toLowerCase() === (parsed.category || '').toLowerCase());
    await addTransaction({
      type: parsed.transaction_type === 'income' ? 'income' : 'expense',
      amount: Number(parsed.amount),
      accountId: account.id,
      categoryId: cat?.id,
      note: parsed.note || transcript,
      date: new Date().toISOString(),
    });
    router.back();
  }

  return (
    <Pressable style={styles.backdrop} onPress={() => router.back()}>
      <Pressable onPress={(e) => e.stopPropagation()} style={styles.sheetWrap}>
        <GlassBackground style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1 }}>
            <View style={styles.top}>
              <Text style={styles.title}>Voice entry</Text>
              <TouchableOpacity testID="voice-close" onPress={() => router.back()} style={styles.iconBtn}>
                <X size={22} color={COLORS.cream} />
              </TouchableOpacity>
            </View>

            <View style={styles.center}>
              <Animated.View style={[styles.pulseOuter, pulseStyle, recording && { backgroundColor: 'rgba(255,139,110,0.18)' }]} />
              <TouchableOpacity
                testID={recording ? 'voice-stop' : 'voice-start'}
                onPress={recording ? stop : start}
                style={[styles.micBtn, recording && { backgroundColor: COLORS.red }]}
                activeOpacity={0.85}
              >
                {recording ? <Square size={36} color="#3F3E3B" /> : <Mic size={36} color="#3F3E3B" />}
              </TouchableOpacity>
              <Text style={styles.hint}>{recording ? 'Listening… tap to stop' : 'Tap to record. Try: "spent 12 on coffee"'}</Text>

              {busy && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 }}>
                  <ActivityIndicator color={COLORS.cream} />
                  <Text style={styles.hint}>{busy}</Text>
                </View>
              )}
              {error && <Text style={[styles.hint, { color: COLORS.red, marginTop: 12 }]}>{error}</Text>}
            </View>

            {(transcript || parsed) && (
              <GlassCard style={styles.resultCard} radius={RADIUS.xl}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Sparkles size={16} color={COLORS.cream} />
                  <Text style={styles.resultTitle}>Heard</Text>
                </View>
                <Text style={styles.resultText}>{transcript || '—'}</Text>
                {parsed && (
                  <View style={styles.parsedBox}>
                    <Text style={styles.parsedLine}>Type: <Text style={styles.parsedVal}>{parsed.transaction_type}</Text></Text>
                    <Text style={styles.parsedLine}>Amount: <Text style={styles.parsedVal}>{parsed.amount ?? '—'}</Text></Text>
                    <Text style={styles.parsedLine}>Category: <Text style={styles.parsedVal}>{parsed.category || '—'}</Text></Text>
                  </View>
                )}
                {parsed?.amount ? (
                  <TouchableOpacity testID="voice-save" onPress={saveParsed} style={styles.saveBtn} activeOpacity={0.85}>
                    <Text style={styles.saveText}>Save transaction</Text>
                  </TouchableOpacity>
                ) : null}
              </GlassCard>
            )}
          </SafeAreaView>
        </GlassBackground>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheetWrap: { height: '85%', borderTopLeftRadius: 32, borderTopRightRadius: 32, overflow: 'hidden' },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACE.lg, paddingTop: 6 },
  title: { color: COLORS.cream, fontSize: 18, fontWeight: '700' },
  iconBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 19 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACE.lg },
  pulseOuter: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(239,232,165,0.18)' },
  micBtn: {
    width: 110, height: 110, borderRadius: 55, backgroundColor: COLORS.cream, alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.cream, shadowOpacity: 0.5, shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 12,
  },
  hint: { color: COLORS.textMuted, marginTop: 18, textAlign: 'center', fontSize: 14 },
  resultCard: { margin: SPACE.lg, padding: SPACE.md },
  resultTitle: { color: COLORS.cream, fontSize: 13, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  resultText: { color: COLORS.text, fontSize: 16, marginTop: 6 },
  parsedBox: { marginTop: 10, gap: 4 },
  parsedLine: { color: COLORS.textMuted, fontSize: 13 },
  parsedVal: { color: COLORS.text, fontWeight: '700' },
  saveBtn: { marginTop: 14, backgroundColor: COLORS.cream, borderRadius: 9999, paddingVertical: 12, alignItems: 'center' },
  saveText: { color: '#3F3E3B', fontWeight: '700', fontSize: 15 },
});
