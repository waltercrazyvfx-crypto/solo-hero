import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { BookOpen, Check, Pause, Play, RotateCcw } from 'lucide-react';
import { COLORS } from '@shared/game/heroes';
import type { TrainingAction } from '@shared/game/types';
import { Pressable, Text, View, type StyleInput } from './primitives';
import { PrimaryButton, ProgressBar, Tag, tapFeedback, useTheme } from './ui';

export function TrainingActionRow({ action, done, onToggle }: { action: TrainingAction; done: boolean; onToggle: () => void }) {
  const theme = useTheme();
  const [, navigate] = useLocation();
  return (
    <View style={[styles.action, { borderColor: done ? `${theme.primary}42` : COLORS.line, backgroundColor: done ? `${theme.primary}0D` : 'rgba(9,18,32,0.72)' }]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        accessibilityLabel={`${action.name}，${action.dose}`}
        onPress={() => { tapFeedback(); onToggle(); }}
        style={styles.checkTap}
      >
        <View style={[styles.check, { borderColor: done ? theme.primary : '#4A5A70', backgroundColor: done ? theme.primary : 'transparent', boxShadow: done ? `0 0 14px ${theme.glow}` : 'none' }]}>
          {done && <Check size={17} color="#07101B" strokeWidth={3} />}
        </View>
      </Pressable>
      <View style={{ flex: 1, gap: 5 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Text style={[styles.actionName, done ? { color: theme.primary } : null]}>{action.name}</Text>
          {action.warmup && <Tag label="熱身" />}
          {action.cooldown && <Tag label="緩和" />}
        </View>
        <Text style={styles.code}>{action.code} · {action.target}</Text>
        <Text style={styles.dose}>{action.dose}</Text>
      </View>
      <Pressable onPress={() => navigate(`/tutorial/${action.tutorialId}`)} accessibilityRole="button" accessibilityLabel={`查看${action.name}教學`} style={styles.info}>
        <BookOpen size={20} color={theme.primary} strokeWidth={1.75} />
        <Text style={{ color: theme.primary, fontSize: 8, marginTop: 3 }}>教學</Text>
      </Pressable>
    </View>
  );
}

export function RestTimer({ seconds = 60 }: { seconds?: number }) {
  const theme = useTheme();
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(false);
  const initial = useRef(seconds);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setLeft((prev) => { if (prev <= 1) { setRunning(false); return 0; } return prev - 1; }), 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  const time = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
  return (
    <View style={styles.timer}>
      <View>
        <Text style={styles.timerLabel}>RECOVERY INTERVAL · 組間休息</Text>
        <Text style={[styles.timerValue, { color: theme.primary }]}>{time}</Text>
      </View>
      <View style={{ flex: 1, gap: 10 }}>
        <ProgressBar value={left / initial.current} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={running ? '暫停休息' : '開始休息'}
            onPress={() => { tapFeedback(); if (left === 0) setLeft(seconds); setRunning(!running); }}
            style={[styles.timerBtn, { borderColor: `${theme.primary}55` }]}
          >
            {running ? <Pause size={14} color={theme.primary} /> : <Play size={14} color={theme.primary} />}
            <Text style={{ color: theme.primary, fontSize: 10 }}>{running ? '暫停' : '休息'}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="重設休息計時" onPress={() => { setRunning(false); setLeft(seconds); }} style={styles.timerBtn}>
            <RotateCcw size={14} color={COLORS.muted} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export function MissionActionList({ actions, completed, onToggle }: { actions: TrainingAction[]; completed: string[]; onToggle: (id: string) => void }) {
  return (
    <View style={{ gap: 9 }}>
      {actions.map((action) => (
        <TrainingActionRow key={action.id} action={action} done={completed.includes(action.id)} onToggle={() => onToggle(action.id)} />
      ))}
    </View>
  );
}

const styles = {
  action: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderStyle: 'solid', borderRadius: 16, paddingVertical: 16, paddingHorizontal: 12 },
  checkTap: { padding: 5, alignSelf: 'stretch', justifyContent: 'center' },
  check: { width: 26, height: 26, borderRadius: 8, borderWidth: 1.5, borderStyle: 'solid', alignItems: 'center', justifyContent: 'center' },
  actionName: { color: COLORS.text, fontSize: 14, fontWeight: 700 },
  code: { color: COLORS.muted, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 8, letterSpacing: 0.6 },
  dose: { color: COLORS.text, fontSize: 12, marginTop: 2 },
  info: { alignItems: 'center', paddingHorizontal: 5, paddingVertical: 8 },
  timer: { flexDirection: 'row', alignItems: 'center', gap: 18, borderRadius: 16, borderWidth: 1, borderStyle: 'solid', borderColor: COLORS.line, padding: 14, backgroundColor: '#0A1727', marginVertical: 16 },
  timerLabel: { fontSize: 8, color: COLORS.muted, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', marginBottom: 3 },
  timerValue: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 28, fontWeight: 700 },
  timerBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, borderWidth: 1, borderStyle: 'solid', borderColor: COLORS.line, paddingHorizontal: 10, minHeight: 30, borderRadius: 7 },
} as Record<string, StyleInput>;
