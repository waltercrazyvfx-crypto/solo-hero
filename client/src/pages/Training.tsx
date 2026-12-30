import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { TriangleAlert } from 'lucide-react';
import { ActionStrip, RestDockRow, SetTrackerCard, useCountdown } from '@/game/training-card';
import { AlertStrip, MAGENTA, PageFrame, PrimaryButton, ProgressBar, StatStrip, successFeedback, tapFeedback, useTheme } from '@/game/ui';
import { Text, View } from '@/game/primitives';
import { actionSets, estimateRewards, maxDiscipline } from '@shared/game/engine';
import { COLORS } from '@shared/game/heroes';
import { usePlayer } from '@/game/player-provider';

const mono = '"SF Mono", ui-monospace, Menlo, monospace';

export default function Training() {
  const { state, mission, level, pendingMissed, addSet, undoSet, completeWholeAction, checkIn, settleMissed } = usePlayer();
  const theme = useTheme();
  const [, navigate] = useLocation();
  const [confirming, setConfirming] = useState(false);
  const [idx, setIdx] = useState(0);
  const rest = useCountdown(60);
  const initialised = useRef(false);
  if (!state.profile || !mission) return null;

  const actions = mission.actions;
  const result = state.checkins[state.taskDay];
  const failed = state.failures[state.taskDay];
  const locked = !!result || !!failed || pendingMissed;
  const doneIds = result ? actions.map((a) => a.id) : state.completedIds;
  const setsDoneOf = (a: (typeof actions)[number]) => (result ? a.sets : actionSets(a, state));
  const doneCount = actions.filter((a) => doneIds.includes(a.id)).length;
  const allDone = doneCount === actions.length;
  const totalSets = actions.reduce((s, a) => s + a.sets, 0);
  const doneSets = actions.reduce((s, a) => s + setsDoneOf(a), 0);
  const hpMax = maxDiscipline(level.level, state.attributes.vitality);
  const hpRatio = state.discipline / hpMax;
  const rewards = estimateRewards(state.profile, state.guildMembers);
  const restSecs = state.profile.focus === 'strong' ? 90 : state.profile.focus === 'lean' ? 45 : 60;

  const cur = Math.min(idx, actions.length - 1);
  const action = actions[cur];
  const timed = !!action.seconds;

  const firstOpen = () => { const i = actions.findIndex((a) => !doneIds.includes(a.id)); return i < 0 ? 0 : i; };
  const nextOpen = (from: number) => {
    for (let i = from + 1; i < actions.length; i += 1) if (!doneIds.includes(actions[i].id) && i !== from) return i;
    for (let i = 0; i < from; i += 1) if (!doneIds.includes(actions[i].id)) return i;
    return from;
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (!initialised.current) { initialised.current = true; setIdx(firstOpen()); rest.reset(restSecs); } }, []);

  const onAddSet = () => {
    if (locked) return;
    tapFeedback();
    const after = setsDoneOf(action) + 1;
    addSet(action.id);
    if (after >= action.sets) {
      successFeedback();
      rest.reset(restSecs);
      const next = nextOpen(cur);
      if (next !== cur) window.setTimeout(() => setIdx(next), 650);
    } else {
      rest.start(restSecs);
    }
  };
  const onUndo = () => { if (locked) return; tapFeedback(); undoSet(action.id); };
  const onCompleteTimed = () => {
    if (locked) return;
    successFeedback();
    completeWholeAction(action.id);
    const next = nextOpen(cur);
    if (next !== cur) window.setTimeout(() => setIdx(next), 350);
  };

  const progress = (
    <View style={{ gap: 5, flexShrink: 0 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text style={{ fontFamily: mono, fontSize: 9, color: '#8b8b98', letterSpacing: 1.5 }}>MISSION {String(doneCount).padStart(2, '0')}/{String(actions.length).padStart(2, '0')} · SETS {String(doneSets).padStart(2, '0')}/{String(totalSets).padStart(2, '0')}</Text>
        <Text style={{ fontFamily: mono, fontSize: 10, color: hpRatio <= 0.2 ? COLORS.danger : COLORS.success }}>紀律 HP {state.discipline}/{hpMax}</Text>
      </View>
      <ProgressBar value={result ? 1 : doneSets / Math.max(1, totalSets)} height={6} />
    </View>
  );

  let dock: React.ReactNode;
  if (result) {
    dock = (
      <View style={{ gap: 10 }}>
        <StatStrip items={[
          { k: 'EXP', v: <>+{result.expDelta}</> },
          { k: 'HERO SP', v: <>+{result.spDelta}</>, color: COLORS.gold },
          { k: '連勝', v: <>{result.streak}<small>天</small></> },
        ]} />
        <PrimaryButton title="前往 BOSS · 釋放今日成果" sub={`CONTRACT FULFILLED · ${result.bossDamage} DMG`} onPress={() => navigate('/boss')} />
      </View>
    );
  } else if (failed) {
    dock = (
      <View style={{ gap: 10 }}>
        <AlertStrip color={MAGENTA}><Text style={{ color: '#ffb4bb', fontSize: 11, flex: 1 }}>今日契約已中斷結算 · EXP −20 · HP −15</Text></AlertStrip>
        <PrimaryButton title="到終端重置並重新出發" secondary onPress={() => navigate('/profile')} />
      </View>
    );
  } else if (pendingMissed) {
    dock = (
      <View style={{ gap: 10 }}>
        <AlertStrip color={MAGENTA}><Text style={{ color: '#ffb4bb', fontSize: 11, flex: 1 }}>有未完成的舊契約需要先結算</Text></AlertStrip>
        <PrimaryButton title="結算昨日 · 重新出發" secondary onPress={() => { tapFeedback(); settleMissed(); }} />
      </View>
    );
  } else {
    dock = (
      <View style={{ gap: 10 }}>
        <RestDockRow seconds={restSecs} left={rest.left} running={rest.running} onStart={() => rest.start(restSecs)} onReset={() => rest.reset(restSecs)} onToggle={rest.toggle} />
        <PrimaryButton
          title={allDone ? (confirming ? '確認完成 · 刻下今日契約' : '完成打卡 · 領取獎勵') : `尚有 ${actions.length - doneCount} 個動作 · ${totalSets - doneSets} 組`}
          sub={allDone ? (confirming ? 'TAP AGAIN TO SEAL' : `+${rewards.total} EXP · SP +3~5`) : 'LOG EVERY SET TO UNLOCK'}
          disabled={!allDone}
          onPress={() => {
            if (!confirming) { setConfirming(true); tapFeedback(); return; }
            successFeedback(); checkIn();
          }}
        />
      </View>
    );
  }

  return (
    <PageFrame
      code="TRN-PROTOCOL"
      page="02/04"
      title="訓練契約"
      sub={`DAILY CONTRACT · ${state.taskDay} · ${mission.duration} MIN`}
      vertical="修練"
      accent={theme.primary}
      dock={dock}
      right={<span style={{ color: theme.primary }}>SYNC 99.8%</span>}
    >
      {progress}
      {pendingMissed && (
        <AlertStrip color={MAGENTA}><TriangleAlert size={15} color={MAGENTA} /><Text style={{ color: '#ffb4bb', fontSize: 11, flex: 1 }}>欠勤契約待結算：會扣 EXP、中斷連勝，但仍可從今天重新出發。</Text></AlertStrip>
      )}
      {hpRatio <= 0.2 && (
        <AlertStrip color="#72F1C0"><Text style={{ color: '#b8f6dc', fontSize: 11, flex: 1 }}>安全恢復模式建議：今天可優先選擇步行或呼吸；任何痛楚請立即停止。</Text></AlertStrip>
      )}
      <SetTrackerCard
        action={action}
        index={cur}
        total={actions.length}
        setsDone={setsDoneOf(action)}
        disabled={locked}
        timed={timed}
        nextName={actions[cur + 1]?.name}
        onAddSet={onAddSet}
        onUndo={onUndo}
        onCompleteTimed={onCompleteTimed}
        onPrev={() => setIdx(Math.max(0, cur - 1))}
        onNext={() => setIdx(Math.min(actions.length - 1, cur + 1))}
      />
      <ActionStrip actions={actions} doneIds={doneIds} setsDoneOf={setsDoneOf} current={cur} onSelect={setIdx} />
    </PageFrame>
  );
}
