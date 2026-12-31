import React, { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { BookOpen, Pause, Play, RotateCcw, SkipBack, SkipForward, Undo2 } from 'lucide-react';
import { COLORS } from '@shared/game/heroes';
import type { TrainingAction } from '@shared/game/types';
import { Pressable, Text, View, type StyleInput } from './primitives';
import { AMBER, CutPanel, PrimaryButton, ProgressBar, SetPips, Tag, tapFeedback, useTheme } from './ui';

const mono = '"SF Mono", ui-monospace, Menlo, monospace';
const fmt = (n: number) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;

export function useCountdown(initial: number) {
  const [left, setLeft] = useState(initial);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setLeft((prev) => {
      if (prev <= 1) {
        setRunning(false);
        if (typeof navigator !== 'undefined' && navigator.vibrate) { try { navigator.vibrate([30, 60, 30]); } catch { /* ignore */ } }
        return 0;
      }
      return prev - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  return {
    left, running,
    start: (seconds?: number) => { setLeft(seconds ?? initial); setRunning(true); },
    stop: () => setRunning(false),
    reset: (seconds?: number) => { setRunning(false); setLeft(seconds ?? initial); },
    toggle: () => setRunning((r) => !r),
  };
}

/** One exercise at a time: mission index, set pips, big “complete set” action. */
export function SetTrackerCard({
  action, index, total, setsDone, disabled, timed, nextName, onAddSet, onUndo, onCompleteTimed, onPrev, onNext,
}: {
  action: TrainingAction; index: number; total: number; setsDone: number; disabled?: boolean; timed?: boolean; nextName?: string;
  onAddSet: () => void; onUndo: () => void; onCompleteTimed: () => void; onPrev: () => void; onNext: () => void;
}) {
  const theme = useTheme();
  const [, navigate] = useLocation();
  const complete = setsDone >= action.sets;
  const countdown = useCountdown(action.seconds ?? 60);
  useEffect(() => { countdown.reset(action.seconds ?? 60); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [action.id]);
  const progress = setsDone / Math.max(1, action.sets);

  return (
    <CutPanel
      className="sh-training-mission"
      line={complete ? `${theme.primary}aa` : 'rgba(70,70,84,0.95)'}
      bracket={complete ? theme.primary : '#5d5d6c'}
      style={{ flex: 1, minHeight: 0 }}
    >
      <View style={{ padding: '12px 14px 10px', gap: 8, flexShrink: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <span className="sh-sec-chip" style={{ ['--sec' as string]: complete ? theme.primary : AMBER, background: complete ? theme.primary : AMBER }}>M{String(index + 1).padStart(2, '0')}</span>
          <Text style={{ fontFamily: mono, fontSize: 9, color: '#8b8b98', letterSpacing: 1.5, flex: 1 }}>{action.code} · {action.target}</Text>
          {action.warmup && <Tag label="WARM-UP" />}
          {action.cooldown && <Tag label="COOL-DOWN" />}
          <Pressable accessibilityRole="button" accessibilityLabel={`查看${action.name}教學`} onPress={() => navigate(`/tutorial/${action.tutorialId}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 8 }}>
            <BookOpen size={15} color={theme.primary} strokeWidth={1.75} />
            <Text style={{ color: theme.primary, fontSize: 10, fontFamily: mono }}>教學</Text>
          </Pressable>
        </View>
        <Text style={{ color: COLORS.text, fontSize: 24, fontWeight: 900, letterSpacing: 2, lineHeight: 1.15 }}>{action.name}</Text>
        <Text style={{ color: '#b8b8c4', fontSize: 12, fontFamily: mono, letterSpacing: 0.5 }}>{action.dose}</Text>
      </View>
      <div className="sh-hazard" style={{ opacity: 0.85, flexShrink: 0 }} />
      <View style={{ padding: '12px 14px', gap: 12, flex: 1, minHeight: 0, overflow: 'auto' }}>
        {timed ? (
          <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <Text style={{ fontFamily: mono, fontSize: 46, fontWeight: 800, color: countdown.left === 0 ? theme.primary : COLORS.text, letterSpacing: 2 }}>{fmt(countdown.left)}</Text>
            <View style={{ flex: 1, gap: 8 }}>
              <Text style={{ fontFamily: mono, fontSize: 9, color: '#8b8b98', letterSpacing: 1.5 }}>{countdown.running ? '▶ RUNNING' : countdown.left === 0 ? '■ DONE' : '■ STANDBY'}</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pressable accessibilityRole="button" accessibilityLabel={countdown.running ? '暫停' : '開始計時'} onPress={() => { tapFeedback(); countdown.toggle(); }} style={miniBtn(theme.primary)}>
                  {countdown.running ? <Pause size={15} color={theme.primary} /> : <Play size={15} color={theme.primary} />}
                  <Text style={{ color: theme.primary, fontSize: 11 }}>{countdown.running ? '暫停' : '開始'}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel="重設計時" onPress={() => countdown.reset(action.seconds ?? 60)} style={miniBtn('#4a4a58')}>
                  <RotateCcw size={14} color="#9a9aa8" />
                </Pressable>
              </View>
            </View>
          </View>
          <View style={{ marginTop: 'auto', borderTop: '1px dashed #2c2c36', paddingTop: 10, gap: 6 }}>
            <Text style={{ fontFamily: mono, fontSize: 9, color: '#8b8b98', letterSpacing: 1.5 }}>MISSION BRIEF</Text>
            <Text style={{ color: '#b8b8c4', fontSize: 12, lineHeight: '18px' }}>{action.warmup ? '先讓關節與呼吸進入節奏，再開始正式回合。' : '緩和呼吸，讓心跳慢慢回落；不需要憋氣或追求越快越好。'}</Text>
            {nextName && <Text style={{ fontFamily: mono, fontSize: 10, color: theme.primary }}>NEXT ▸ {nextName}</Text>}
          </View>
          </>
        ) : (
          <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Text style={{ fontFamily: mono, fontSize: 9, color: '#8b8b98', letterSpacing: 2 }}>SETS PROGRESS · 組數</Text>
              <Text className="sh-set-readout" style={{ fontFamily: mono, fontSize: 18, fontWeight: 800, color: complete ? theme.primary : COLORS.text }}>
                {String(setsDone).padStart(2, '0')}<span style={{ color: '#6b6b78', fontSize: 12 }}> / {String(action.sets).padStart(2, '0')}</span>
              </Text>
            </View>
            <SetPips sets={action.sets} done={setsDone} size={42} />
            <ProgressBar value={progress} height={5} />
            <Text style={{ color: complete ? theme.primary : '#8b8b98', fontSize: 11, lineHeight: '17px' }}>
              {complete ? 'MISSION CLEAR · 此動作已完成，可以前往下一個動作。' : `下一組：第 ${setsDone + 1} 組 · ${action.dose.replace(/^\d+ 組 × /, '')}`}
            </Text>
            {nextName && !complete && <Text style={{ fontFamily: mono, fontSize: 9, color: '#5d5d6c', letterSpacing: 1 }}>AFTER CLEAR ▸ {nextName}</Text>}
          </>
        )}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: '10px 14px 12px', borderTop: '1px solid #26262f', flexShrink: 0 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="上一個動作" disabled={index <= 0} onPress={() => { tapFeedback(); onPrev(); }} style={navBtn(index <= 0)}>
          <SkipBack size={16} color="#b8b8c4" />
        </Pressable>
        {timed ? (
          <PrimaryButton title={complete ? '此回合已完成' : '完成此回合'} disabled={disabled || complete} onPress={onCompleteTimed} style={{ flex: 1, minHeight: 52 }} />
        ) : complete ? (
          <View style={{ flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', border: `1px solid ${theme.primary}88`, color: theme.primary, gap: 2 }}>
            <Text style={{ color: theme.primary, fontWeight: 900, letterSpacing: 2, fontSize: 14 }}>✓ MISSION CLEAR</Text>
            <Text style={{ fontFamily: mono, fontSize: 8, color: theme.primary, letterSpacing: 1.4 }}>ALL SETS LOGGED</Text>
          </View>
        ) : (
          <PrimaryButton
            title={disabled ? '今日不可紀錄' : `完成第 ${setsDone + 1} 組`}
            sub={disabled ? undefined : `TAP TO LOG SET ${String(setsDone + 1).padStart(2, '0')}`}
            disabled={disabled}
            onPress={onAddSet}
            style={{ flex: 1, minHeight: 56 }}
          />
        )}
        {!timed && setsDone > 0 && (
          <Pressable accessibilityRole="button" accessibilityLabel="撤銷一組" disabled={disabled} onPress={() => { tapFeedback(); onUndo(); }} style={navBtn(false)}>
            <Undo2 size={16} color="#b8b8c4" />
          </Pressable>
        )}
        <Pressable accessibilityRole="button" accessibilityLabel="下一個動作" disabled={index >= total - 1} onPress={() => { tapFeedback(); onNext(); }} style={navBtn(index >= total - 1)}>
          <SkipForward size={16} color="#b8b8c4" />
        </Pressable>
      </View>
    </CutPanel>
  );
}

/** Horizontal mission strip: tap to jump, colours show done / partial / current. */
export function ActionStrip({ actions, doneIds, setsDoneOf, current, onSelect }: { actions: TrainingAction[]; doneIds: string[]; setsDoneOf: (a: TrainingAction) => number; current: number; onSelect: (i: number) => void }) {
  const theme = useTheme();
  return (
    <div className="sh-scroll-x" style={{ gap: 6, padding: '2px 0', flexShrink: 0 }}>
      {actions.map((action, i) => {
        const done = doneIds.includes(action.id);
        const partial = !done && setsDoneOf(action) > 0;
        const color = done ? theme.primary : partial ? AMBER : '#3d3d49';
        const active = i === current;
        return (
          <Pressable
            key={action.id}
            accessibilityRole="tab"
            accessibilityLabel={`第 ${i + 1} 回合 ${action.name}`}
            accessibilityState={{ selected: active }}
            onPress={() => { tapFeedback(); onSelect(i); }}
            className={active ? 'sh-mission-tab on' : 'sh-mission-tab'}
            style={{
              ['--mt' as string]: color,
              flexShrink: 0, width: 84, minHeight: 54, padding: '7px 8px', gap: 4,
              background: active ? `${color}22` : 'rgba(10,10,15,0.9)',
              borderWidth: 1, borderStyle: 'solid', borderLeftColor: active ? color : '#2c2c36', borderRightColor: active ? color : '#2c2c36', borderBottomColor: active ? color : '#2c2c36', borderTopWidth: 3, borderTopColor: color,
              clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%)',
            }}
          >
            <Text style={{ fontFamily: mono, fontSize: 8, letterSpacing: 1, color }}>{done ? '■ CLEAR' : partial ? `■ ${setsDoneOf(action)}/${action.sets} SET` : `□ M${String(i + 1).padStart(2, '0')}`}</Text>
            <Text numberOfLines={1} style={{ color: active ? COLORS.text : '#9a9aa8', fontSize: 11, fontWeight: 800 }}>{action.name}</Text>
          </Pressable>
        );
      })}
    </div>
  );
}

/** Compact rest countdown used in the dock. */
export function RestDockRow({ seconds, left, running, onStart, onReset, onToggle }: { seconds: number; left: number; running: boolean; onStart: () => void; onReset: () => void; onToggle: () => void }) {
  const theme = useTheme();
  const pct = left / Math.max(1, seconds);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <View style={{ alignItems: 'flex-start', minWidth: 74 }}>
        <Text style={{ fontFamily: mono, fontSize: 8, color: '#8b8b98', letterSpacing: 1.5 }}>REST · 組間</Text>
        <Text style={{ fontFamily: mono, fontSize: 24, fontWeight: 800, color: running ? AMBER : COLORS.text, lineHeight: 1.1 }}>{fmt(left)}</Text>
      </View>
      <View style={{ flex: 1, gap: 6 }}>
        <ProgressBar value={pct} color={AMBER} height={4} />
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable accessibilityRole="button" accessibilityLabel={running ? '暫停休息' : '開始休息'} onPress={() => { tapFeedback(); if (!running && left === 0) onStart(); else onToggle(); }} style={miniBtn(theme.primary)}>
            {running ? <Pause size={13} color={theme.primary} /> : <Play size={13} color={theme.primary} />}
            <Text style={{ color: theme.primary, fontSize: 10 }}>{running ? '暫停' : left === 0 ? '再休' : '休息'}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="重設休息計時" onPress={() => { tapFeedback(); onReset(); }} style={miniBtn('#4a4a58')}>
            <RotateCcw size={13} color="#9a9aa8" />
          </Pressable>
          <Text style={{ flex: 1, textAlign: 'right', color: '#6b6b78', fontSize: 9, fontFamily: mono, alignSelf: 'center' }}>{seconds}s</Text>
        </View>
      </View>
    </View>
  );
}

function miniBtn(color: string): StyleInput {
  return { flexDirection: 'row', alignItems: 'center', gap: 4, border: `1px solid ${color}66`, paddingHorizontal: 9, minHeight: 28, background: 'rgba(255,255,255,0.02)' };
}
function navBtn(disabled: boolean): StyleInput {
  return { width: 42, minHeight: 52, alignItems: 'center', justifyContent: 'center', border: `1px solid ${disabled ? '#26262f' : '#3a3a46'}`, opacity: disabled ? 0.4 : 1, background: 'rgba(255,255,255,0.02)' };
}
