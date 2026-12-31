import React, { useState } from 'react';
import { useLocation, useSearch } from 'wouter';
import { Crown, Users } from 'lucide-react';
import { AlertStrip, CutPanel, HeroImage, MAGENTA, PageFrame, PrimaryButton, ProgressBar, ScanOverlay, SectionLabel, StatStrip, Tag, tapFeedback, useTheme } from '@/game/ui';
import { LinearGradient, Pressable, Text, View } from '@/game/primitives';
import { estimateRewards, maxDiscipline, matchScore } from '@shared/game/engine';
import { COLORS, getHero } from '@shared/game/heroes';
import { usePlayer } from '@/game/player-provider';

const mono = '"SF Mono", ui-monospace, Menlo, monospace';
const DISMISS_KEY = 'solohero-invite-dismissed';

function readDismissed() {
  try { return window.localStorage.getItem(DISMISS_KEY) ?? ''; } catch { return ''; }
}

export default function Home() {
  const { state, mission, level, pendingMissed } = usePlayer();
  const theme = useTheme();
  const [, navigate] = useLocation();
  const search = useSearch();
  const [dismissed, setDismissed] = useState(readDismissed);
  const invite = new URLSearchParams(search).get('invite')?.toUpperCase().replace(/[^A-Z2-9]/g, '').slice(0, 6) ?? '';
  const hero = getHero(state.heroId);
  if (!state.profile || !mission) return null;
  const result = state.checkins[state.taskDay];
  const failed = state.failures[state.taskDay];
  const done = mission.actions.filter((action) => state.completedIds.includes(action.id)).length;
  const doneSets = mission.actions.reduce((sum, action) => sum + Math.min(action.sets, state.setsDone?.[action.id] ?? 0), 0);
  const totalSets = mission.actions.reduce((sum, action) => sum + action.sets, 0);
  const rewards = estimateRewards(state.profile, state.guildMembers);
  const hpMax = maxDiscipline(level.level, state.attributes.vitality);
  const showInvite = !!invite && !state.guildId && invite !== dismissed;
  const questRatio = result ? 1 : totalSets ? doneSets / totalSets : 0;
  const ctaTitle = result ? '查看今日訓練成果' : failed ? '查看契約中斷紀錄' : doneSets > 0 ? '繼續今日訓練' : '進入今日訓練';

  const dismissInvite = () => {
    tapFeedback();
    setDismissed(invite);
    try { window.localStorage.setItem(DISMISS_KEY, invite); } catch { /* ignore */ }
  };

  return (
    <PageFrame
      code="BASE-01"
      page="01/04"
      title="主基地"
      sub={`${state.playerName} · ${state.taskDay} · ${hero.code}`}
      vertical="覺醒"
      accent={theme.primary}
      right={<span style={{ color: theme.primary }}>LV.{String(level.level).padStart(2, '0')}</span>}
      dock={(
        <View style={{ gap: 10 }}>
          <PrimaryButton title={ctaTitle} sub={result ? `CONTRACT SEALED · +${result.expDelta} EXP` : `TODAY'S QUEST · ${rewards.total} EXP · SP +3~5`} onPress={() => navigate('/training')} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable accessibilityRole="button" accessibilityLabel="前往 BOSS" onPress={() => { tapFeedback(); navigate('/boss'); }} style={tile}>
              <Crown size={16} color="#FF9DAD" strokeWidth={1.75} />
              <Text style={{ color: '#FF9DAD', fontSize: 11, fontWeight: 800, letterSpacing: 1 }}>BOSS</Text>
              <Text numberOfLines={1} style={{ color: '#8b8b98', fontSize: 9, flex: 1, textAlign: 'right' }}>月度討伐</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="前往隊伍" onPress={() => { tapFeedback(); navigate('/team'); }} style={tile}>
              <Users size={16} color={theme.primary} strokeWidth={1.75} />
              <Text style={{ color: theme.primary, fontSize: 11, fontWeight: 800, letterSpacing: 1 }}>隊伍</Text>
              <Text numberOfLines={1} style={{ color: '#8b8b98', fontSize: 9, flex: 1, textAlign: 'right' }}>{state.guildMembers >= 2 ? `EXP +20%` : '組隊加成'}</Text>
            </Pressable>
          </View>
        </View>
      )}
    >
      {pendingMissed && (
        <AlertStrip color={MAGENTA} onClick={() => navigate('/training')}>
          <Text style={{ color: '#ffb4bb', fontSize: 11, flex: 1 }}>昨日契約未完成，先去完成欠勤結算 ›</Text>
        </AlertStrip>
      )}
      {showInvite && (
        <AlertStrip color={theme.primary} onClick={() => navigate(`/team?invite=${invite}`)} dismiss={dismissInvite}>
          <Users size={15} color={theme.primary} />
          <Text style={{ color: COLORS.text, fontSize: 11, flex: 1 }}>收到隊伍邀請 <b style={{ fontFamily: mono, letterSpacing: 2, color: theme.primary }}>{invite}</b> · 前往加入 ›</Text>
        </AlertStrip>
      )}

      <CutPanel line={`${theme.primary}66`} fill="#07070b" bracket={theme.primary} style={{ flex: 1, minHeight: 0 }}>
        <View style={{ position: 'relative', flex: 1, minHeight: 0 }}>
          <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 45%, ${theme.soft} 0%, #07070b 70%)` }} />
          <div style={{ position: 'absolute', inset: '8% 14% 14% 14%', border: `1px solid ${theme.primary}22`, backgroundImage: `linear-gradient(${theme.primary}14 1px, transparent 1px), linear-gradient(90deg, ${theme.primary}14 1px, transparent 1px)`, backgroundSize: '28px 28px' }} />
          <HeroImage heroId={state.heroId} contained position="top" />
          <ScanOverlay />
          <LinearGradient colors={['transparent', 'rgba(7,7,11,0.35)', '#07070b']} locations={[0, 0.55, 1]} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
          <span className="sh-corner-label" style={{ left: 10, top: 8, color: theme.primary }}>AVATAR // LINKED</span>
          <span className="sh-corner-label" style={{ right: 10, top: 8 }}>{matchScore(state.profile, state.heroId)}% SYNC</span>
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '12px 14px', gap: 6 }}>
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <Tag label={hero.code} active />
              <Tag label={hero.region} />
            </View>
            <Text style={{ color: COLORS.text, fontSize: 28, fontWeight: 900, letterSpacing: 3, lineHeight: 1.1, textShadow: `0 0 24px ${theme.glow}` }}>{hero.name}</Text>
            <Text style={{ color: theme.primary, fontSize: 10, fontFamily: mono, letterSpacing: 1.5 }}>{hero.title} · {hero.styleLabel}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 2 }}>
              <Text style={{ fontFamily: mono, fontSize: 10, color: theme.primary, fontWeight: 800 }}>LV.{level.level}</Text>
              <Text style={{ fontFamily: mono, fontSize: 9, color: '#8b8b98', flex: 1 }}>{level.xp} / {level.next} EXP</Text>
            </View>
            <ProgressBar value={level.xp / level.next} height={5} />
          </View>
        </View>
      </CutPanel>

      <StatStrip items={[
        { k: 'STREAK 連勝', v: <>{state.streak}<small>天</small></> },
        { k: 'HERO SP', v: <>{state.sp}</>, color: COLORS.gold },
        { k: '紀律 HP', v: <>{state.discipline}<small>/{hpMax}</small></>, color: hpRatioColor(state.discipline / hpMax) },
      ]} />

      <CutPanel style={{ flexShrink: 0 }} line="rgba(64,64,78,0.9)">
        <View style={{ padding: '10px 12px 12px', gap: 8 }}>
          <SectionLabel index="Q" title={result ? '今日已覺醒' : failed ? '等待重新出發' : '成為自己的英雄'} code={`${mission.duration} MIN · ${totalSets} SETS`} accent={theme.primary}
            right={<Text style={{ fontFamily: mono, fontSize: 12, fontWeight: 800, color: theme.primary }}>{Math.round(questRatio * 100)}%</Text>} />
          <ProgressBar value={questRatio} height={6} />
          <Text style={{ color: '#9a9aa8', fontSize: 11, lineHeight: '17px' }}>
            {result ? `契約完成 · EXP +${result.expDelta} · HERO SP +${result.spDelta}。記得去 BOSS 釋放成果。` : '一個小回合也算前進。跟隨今日清單，留意呼吸，完成屬於你的身體契約。'}
          </Text>
        </View>
      </CutPanel>
    </PageFrame>
  );
}

function hpRatioColor(r: number) { return r <= 0.2 ? COLORS.danger : COLORS.success; }

const tile = {
  flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 40, paddingHorizontal: 10,
  border: '1px solid #34343f', background: 'rgba(255,255,255,0.02)', clipPath: 'polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)',
} as const;
