import React, { useEffect, useRef, useState } from 'react';
import { Circle, Line, Svg } from './svg';
import { COLORS } from '@shared/game/heroes';
import { usePlayer } from './player-provider';
import { PrimaryButton, tapFeedback } from './ui';
import { Pressable, Text, View, type StyleInput } from './primitives';

const mono = 'ui-monospace, SFMono-Regular, Menlo, monospace';

export function FailureOverlay() {
  const { state, loading } = usePlayer();
  const count = Object.keys(state.failures).length;
  const previous = useRef(count);
  const [latest, setLatest] = useState<{ expDelta: number; hpDelta: number; reason: string } | null>(null);
  const [flashKey, setFlashKey] = useState(0);

  useEffect(() => {
    if (!loading && count > previous.current) {
      const failure = state.failures[state.taskDay] ?? Object.values(state.failures).sort((a, b) => b.day.localeCompare(a.day))[0];
      setLatest(failure);
      setFlashKey((k) => k + 1);
    }
    previous.current = count;
  }, [count, loading, state.failures, state.taskDay]);

  const close = () => { tapFeedback(); setLatest(null); };
  useEffect(() => {
    if (!latest) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latest]);

  if (!latest) return null;
  return (
    <View className="sh-failure-screen" style={styles.screen} accessibilityRole="alert">
      <div className="sh-failure-geometry" aria-hidden="true"><i /><i /><i /><i /></div>
      <div key={flashKey} className="sh-flash" style={{ position: 'absolute', inset: 0, backgroundColor: COLORS.danger, pointerEvents: 'none' }} />
      <div className="sh-fadein" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <View className="sh-failure-sigil" style={styles.alert}>
          <Svg width="96" height="96" viewBox="0 0 112 112">
            <Circle cx="56" cy="56" r="50" fill="none" stroke={COLORS.danger} strokeWidth="2" />
            <Circle cx="56" cy="56" r="42" fill="none" stroke={COLORS.danger} strokeOpacity=".3" />
            <Line x1="56" y1="28" x2="56" y2="64" stroke={COLORS.danger} strokeWidth="7" strokeLinecap="round" />
            <Circle cx="56" cy="80" r="5" fill={COLORS.danger} />
          </Svg>
        </View>
        <Text className="sh-failure-kicker" style={styles.kicker}>CONTRACT INTERRUPTED</Text>
        <Text className="sh-failure-title" style={styles.title}>契約中斷</Text>
        <Text style={styles.reason}>{latest.reason ?? '今日契約未完成'}</Text>
        <View className="sh-failure-results" style={styles.resultGrid}>
          <View><Text style={styles.value}>{latest.expDelta}</Text><Text style={styles.label}>EXP 扣分</Text></View>
          <View><Text style={styles.value}>{latest.hpDelta}</Text><Text style={styles.label}>紀律 HP</Text></View>
          <View><Text style={styles.value}>0</Text><Text style={styles.label}>連續打卡</Text></View>
        </View>
        <Text style={styles.message}>失敗不是身份。今天只需要一個小回合，重新出發。若身體不適，休息也是正當選擇。</Text>
        <PrimaryButton title="重新整隊，繼續前進" onPress={close} style={{ alignSelf: 'stretch' }} />
        <Pressable onPress={close} style={{ padding: 16 }}>
          <Text style={{ color: COLORS.muted, fontSize: 12 }}>稍後再說</Text>
        </Pressable>
      </div>
    </View>
  );
}

const styles = {
  screen: { position: 'absolute', inset: 0, backgroundColor: '#070B12', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30, zIndex: 60 },
  alert: { marginBottom: 26 },
  kicker: { color: COLORS.danger, fontFamily: mono, letterSpacing: 3, fontSize: 10, marginBottom: 14 },
  title: { color: COLORS.text, fontSize: 38, fontWeight: 900, letterSpacing: 4, marginBottom: 12 },
  reason: { color: COLORS.muted, fontSize: 14, marginBottom: 34, textAlign: 'center' },
  resultGrid: { flexDirection: 'row', gap: 42, marginBottom: 30, alignItems: 'center' },
  value: { fontSize: 28, fontFamily: mono, fontWeight: 700, color: COLORS.danger, textAlign: 'center', marginBottom: 6 },
  label: { fontSize: 10, color: COLORS.muted },
  message: { color: COLORS.muted, fontSize: 13, lineHeight: '22px', textAlign: 'center', marginBottom: 38, maxWidth: 330 },
} as Record<string, StyleInput>;
