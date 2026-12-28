import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { Leaf, Swords, TriangleAlert } from 'lucide-react';
import { MissionActionList, RestTimer } from '@/game/training-card';
import { DataRow, PageShell, Panel, PrimaryButton, ProgressBar, ScreenTitle, SectionLabel, Tag, successFeedback, tapFeedback, useTheme } from '@/game/ui';
import { ScrollView, Text, View, type StyleInput } from '@/game/primitives';
import { maxDiscipline, estimateRewards } from '@shared/game/engine';
import { COLORS, getHero } from '@shared/game/heroes';
import { usePlayer } from '@/game/player-provider';

const mono = 'ui-monospace, SFMono-Regular, Menlo, monospace';

export default function Training() {
  const { state, mission, level, pendingMissed, toggleAction, checkIn, settleMissed } = usePlayer();
  const theme = useTheme();
  const [, navigate] = useLocation();
  const [confirming, setConfirming] = useState(false);
  if (!state.profile || !mission) return null;
  const result = state.checkins[state.taskDay];
  const failed = state.failures[state.taskDay];
  const done = mission.actions.filter((action) => state.completedIds.includes(action.id)).length;
  const allDone = done === mission.actions.length;
  const hero = getHero(state.heroId);
  const rewards = estimateRewards(state.profile, state.guildMembers);
  const hpMax = maxDiscipline(level.level, state.attributes.vitality);
  const hpRatio = state.discipline / hpMax;

  return (
    <PageShell>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 118 }]} className="rn-scroll">
        <ScreenTitle kicker={`DAILY TRAINING · ${state.taskDay}`} title="今日訓練契約" subtitle="今天的你，不必像昨天一樣。只需要完成能讓你更好的下一步。" />

        <View style={styles.heroStrip}>
          <View style={[styles.hex, { borderColor: `${theme.primary}50`, backgroundColor: `${theme.primary}12` }]}>
            <Swords size={24} color={theme.primary} strokeWidth={1.75} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroName}>{hero.name}</Text>
            <Text style={styles.muted}>{mission.duration} 分鐘 · {mission.actions.length} 個回合 · {hero.physique}</Text>
          </View>
          <Tag label="DAILY" active />
        </View>

        <View style={styles.hpCard}>
          <View style={styles.progressLabel}>
            <Text style={styles.muted}>紀律 HP · 給意志一條看得見的血條</Text>
            <Text style={[styles.hpValue, { color: hpRatio <= 0.2 ? COLORS.danger : COLORS.success }]}>{state.discipline} / {hpMax}</Text>
          </View>
          <ProgressBar value={hpRatio} color={hpRatio <= 0.2 ? COLORS.danger : COLORS.success} height={7} />
          <Text style={styles.hpNote}>成功打卡 +5 HP；中斷契約 −15 HP。低紀律不代表你是失敗的人，先照顧好睡眠與恢復。</Text>
        </View>

        {pendingMissed && (
          <Panel style={{ borderColor: '#FF6A7566', backgroundColor: '#2B1522', marginBottom: 16 }}>
            <View style={styles.alertHeading}>
              <TriangleAlert color={COLORS.danger} size={21} />
              <Text style={styles.alertTitle}>欠勤契約待結算</Text>
            </View>
            <Text style={styles.alertText}>你有一段未完成的每日訓練。結算後會扣 EXP、中斷連勝，但仍可以從今天重新出發。</Text>
            <PrimaryButton title="結算昨日 · 然後重新出發" secondary onPress={() => { tapFeedback(); settleMissed(); }} style={{ marginTop: 14, borderColor: COLORS.danger }} />
          </Panel>
        )}

        {hpRatio <= 0.2 && (
          <View style={styles.recovery}>
            <Leaf size={21} color={COLORS.success} />
            <View style={{ flex: 1 }}>
              <Text style={styles.recoveryTitle}>安全恢復模式建議</Text>
              <Text style={styles.muted}>今天可優先選擇步行或呼吸；如有疼痛、頭暈或不適，請停止並諮詢專業人員。不是完成得越多才值得被肯定。</Text>
            </View>
          </View>
        )}

        {result && (
          <Panel glow style={{ borderColor: `${theme.primary}60`, marginBottom: 16 }}>
            <Text style={[styles.resultKicker, { color: theme.primary }]}>CONTRACT FULFILLED / COMPLETE</Text>
            <Text style={styles.resultTitle}>今天，你已成為自己的英雄。</Text>
            <View style={styles.rewards}>
              <View><Text style={[styles.rewardValue, { color: theme.primary }]}>+{result.expDelta}</Text><Text style={styles.muted}>EXP</Text></View>
              <View><Text style={[styles.rewardValue, { color: COLORS.gold }]}>+{result.spDelta}</Text><Text style={styles.muted}>HERO SP</Text></View>
              <View><Text style={styles.rewardValue}>+{result.hpDelta}</Text><Text style={styles.muted}>紀律 HP</Text></View>
              <View><Text style={styles.rewardValue}>{result.streak}</Text><Text style={styles.muted}>連勝天數</Text></View>
            </View>
            <DataRow label="今日 BOSS 輸出潛能" value={`${result.bossDamage} 傷害`} />
            {result.teamBonus > 0 && <View style={{ marginTop: 8 }}><Tag label={`組隊 EXP +${result.teamBonus}%`} active /></View>}
            <PrimaryButton title="前往 BOSS · 釋放今日成果" onPress={() => navigate('/boss')} style={{ marginTop: 18 }} />
          </Panel>
        )}

        {failed && (
          <Panel style={{ borderColor: '#FF6A7555', backgroundColor: '#27141F', marginBottom: 16 }}>
            <Text style={[styles.resultKicker, { color: COLORS.danger }]}>CONTRACT INTERRUPTED</Text>
            <Text style={styles.resultTitle}>今日契約未完成已結算</Text>
            <Text style={styles.muted}>EXP −20 · 紀律 HP −15 · 連勝已中斷。今天不領取訓練獎勵。可到終端重置示範進度，重新開始。</Text>
            <PrimaryButton title="到終端重置並重新出發" secondary onPress={() => navigate('/profile')} style={{ marginTop: 16, borderColor: COLORS.danger }} />
          </Panel>
        )}

        <SectionLabel title="今日回合清單" right={<Text style={{ color: theme.primary, fontFamily: mono, fontSize: 11 }}>{done} / {mission.actions.length}</Text>} />
        <ProgressBar value={result ? 1 : done / mission.actions.length} />
        <View style={{ marginTop: 14 }}>
          <MissionActionList
            actions={mission.actions}
            completed={result ? mission.actions.map((action) => action.id) : state.completedIds}
            onToggle={(id) => { if (result) return; toggleAction(id); setConfirming(false); }}
          />
        </View>

        <RestTimer seconds={60} />

        {!result && !failed && (
          <Panel>
            <SectionLabel title="訓練前 · 身體安全掃描" />
            <Text style={styles.safety}>先暖身 3–5 分鐘。動作以無痛、可控為準，不憋氣，不在連勝壓力下硬撐。疼痛不只是「沒有意志」，請停下來。如從未訓練，先問專業教練或醫生。</Text>
            <Text style={styles.safetyNote}>{mission.safetyNote}</Text>
            <View style={styles.tags}>
              <Tag label="循序漸進" />
              <Tag label="聆聽身體" />
              <Tag label="充足休息" />
            </View>
            <PrimaryButton
              title={allDone ? (confirming ? '確認完成 · 刻下今日契約' : `完成 ${mission.actions.length} 個回合 · 打卡領取`) : `尚有 ${mission.actions.length - done} 個回合未完成`}
              disabled={!allDone || pendingMissed}
              onPress={() => { if (!confirming) { setConfirming(true); tapFeedback(); } else { successFeedback(); checkIn(); } }}
              style={{ marginTop: 20 }}
            />
            <Text style={styles.note}>打卡為自主回報。每一次完成，只領取一次 EXP；請按實際完成的訓練回合勾選。</Text>
            {confirming && allDone && <Text style={{ color: theme.primary, fontSize: 10, textAlign: 'center', marginTop: 10 }}>再按一次，把今天的訓練刻入英雄契約。</Text>}
          </Panel>
        )}

        <View style={styles.rewardHint}>
          <Text style={styles.muted}>基礎 {rewards.base} EXP + 組隊 {rewards.team}% = {rewards.total} EXP · HERO SP 3–5</Text>
          <Text style={styles.muted}>安全提醒：任務只是選項，不是醫療處方。任何急性痛楚立即停止。</Text>
        </View>
      </ScrollView>
    </PageShell>
  );
}

const styles = {
  content: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 36 },
  heroStrip: { flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 18 },
  hex: { width: 47, height: 47, borderRadius: 14, borderWidth: 1, borderStyle: 'solid', alignItems: 'center', justifyContent: 'center' },
  heroName: { color: COLORS.text, fontSize: 14, fontWeight: 800, marginBottom: 5 },
  muted: { color: COLORS.muted, fontSize: 11, lineHeight: '18px' },
  hpCard: { borderRadius: 16, borderWidth: 1, borderStyle: 'solid', borderColor: COLORS.line, padding: 15, marginBottom: 16, backgroundColor: '#0B1526' },
  progressLabel: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, alignItems: 'center', marginBottom: 9 },
  hpValue: { fontFamily: mono, fontSize: 12 },
  hpNote: { color: COLORS.muted, fontSize: 9, lineHeight: '17px', marginTop: 10 },
  alertHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  alertTitle: { color: COLORS.danger, fontWeight: 800, fontSize: 15 },
  alertText: { color: COLORS.muted, fontSize: 12, lineHeight: '20px' },
  recovery: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', borderRadius: 14, padding: 15, borderWidth: 1, borderStyle: 'solid', borderColor: '#72F1C03D', backgroundColor: '#72F1C009', marginBottom: 16 },
  recoveryTitle: { color: COLORS.success, fontSize: 12, fontWeight: 700, marginBottom: 5 },
  resultKicker: { fontFamily: mono, fontSize: 9, letterSpacing: 1.5, marginBottom: 10 },
  resultTitle: { color: COLORS.text, fontSize: 20, fontWeight: 800, marginBottom: 16 },
  rewards: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, paddingVertical: 12, borderTopWidth: 1, borderBottomWidth: 1, borderTopStyle: 'solid', borderBottomStyle: 'solid', borderColor: COLORS.line, marginBottom: 14 },
  rewardValue: { color: COLORS.text, fontSize: 20, fontFamily: mono, fontWeight: 700, marginBottom: 4 },
  safety: { color: COLORS.muted, fontSize: 12, lineHeight: '20px' },
  safetyNote: { color: COLORS.gold, fontSize: 10, lineHeight: '18px', marginTop: 12, padding: 10, backgroundColor: '#F1D6A008', borderRadius: 8 },
  tags: { flexDirection: 'row', gap: 8, marginTop: 16, flexWrap: 'wrap' },
  note: { color: COLORS.muted, fontSize: 9, lineHeight: '16px', marginTop: 10 },
  rewardHint: { gap: 10, marginTop: 20, alignItems: 'center', paddingBottom: 10 },
} as Record<string, StyleInput>;
