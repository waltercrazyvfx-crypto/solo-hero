import React, { useRef, useState } from 'react';
import { useLocation, useSearch } from 'wouter';
import { Crown, Users } from 'lucide-react';
import { AlertStrip, CutPanel, MAGENTA, PageFrame, PrimaryButton, ProgressBar, ScanOverlay, SectionLabel, StatStrip, Tag, tapFeedback, useTheme } from '@/game/ui';
import { Image, LinearGradient, Pressable, Text, View } from '@/game/primitives';
import { estimateRewards, maxDiscipline, matchScore } from '@shared/game/engine';
import { COLORS, getHero, getHeroImage } from '@shared/game/heroes';
import { usePlayer } from '@/game/player-provider';
import type { HeroId } from '@shared/game/types';

const mono = '"SF Mono", ui-monospace, Menlo, monospace';
const DISMISS_KEY = 'solohero-invite-dismissed';

function readDismissed() {
  try { return window.localStorage.getItem(DISMISS_KEY) ?? ''; } catch { return ''; }
}

function InteractiveHeroStage({ heroId, match, level, xp, next, ratio }: {
  heroId: HeroId; match: number; level: number; xp: number; next: number; ratio: number;
}) {
  const theme = useTheme();
  const hero = getHero(heroId);
  const stage = useRef<HTMLDivElement>(null);
  const track = (event: React.PointerEvent<HTMLDivElement>) => {
    const node = stage.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
    node.style.setProperty('--px', `${Math.round(x * 100)}%`);
    node.style.setProperty('--py', `${Math.round(y * 100)}%`);
    node.style.setProperty('--ry', `${(x - 0.5) * 7}deg`);
    node.style.setProperty('--rx', `${(0.5 - y) * 4}deg`);
  };
  const reset = () => {
    const node = stage.current;
    if (!node) return;
    node.style.setProperty('--px', '50%');
    node.style.setProperty('--py', '45%');
    node.style.setProperty('--rx', '0deg');
    node.style.setProperty('--ry', '0deg');
  };

  return (
    <div ref={stage} className="sh-hero-stage" style={{ '--stage': theme.primary, '--stage-soft': theme.soft } as React.CSSProperties}
      onPointerMove={track} onPointerLeave={reset}>
      <div className="sh-stage-code" aria-hidden="true">{hero.code}</div>
      <div className="sh-stage-slab" aria-hidden="true" />
      <div className="sh-stage-floor" aria-hidden="true" />
      <div className="sh-stage-sigil-rings" aria-hidden="true"><i /><i /><i /></div>
      <div className="sh-stage-hero"><Image source={getHeroImage(hero.id)} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} contentFit="contain" contentPosition="top" accessibilityLabel={`${hero.name}英雄插畫`} /></div>
      <div className="sh-stage-target" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="sh-stage-reticle" aria-hidden="true"><i /><i /><i /><i /><b /></div>
      <div className="sh-stage-pointer" aria-hidden="true" />
      <div className="sh-stage-ribbon" aria-hidden="true">{hero.code}</div>
      <ScanOverlay />
      <LinearGradient colors={['transparent', 'rgba(7,7,11,0.18)', 'rgba(6,6,10,0.92)']} locations={[0, 0.53, 1]} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
      <span className="sh-corner-label" style={{ left: 12, top: 10, color: theme.primary }}>AVATAR // LINKED</span>
      <span className="sh-corner-label" style={{ right: 12, top: 10 }}>{match}% SYNC</span>
      <span className="sh-stage-side" aria-hidden="true"><i /><i /><i /><i /><i /><i /></span>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '12px 16px', gap: 6 }}>
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
          <Tag label={hero.code} active />
          <Tag label={hero.region} />
        </View>
        <Text className="sh-stage-name" numberOfLines={1} style={{ color: COLORS.text, fontSize: 28, fontWeight: 900, letterSpacing: 3, lineHeight: 1.1, textShadow: `0 0 24px ${theme.glow}` }}>{hero.name}</Text>
        <Text style={{ color: theme.primary, fontSize: 10, fontFamily: mono, letterSpacing: 1.5 }}>{hero.title} · {hero.styleLabel}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 2 }}>
          <Text style={{ fontFamily: mono, fontSize: 10, color: theme.primary, fontWeight: 800 }}>LV.{level}</Text>
          <Text style={{ fontFamily: mono, fontSize: 9, color: '#8b8b98', flex: 1 }}>{xp} / {next} EXP</Text>
        </View>
        <ProgressBar value={ratio} height={5} />
      </View>
    </div>
  );
}

export default function Home() {
  const { state, mission, level, pendingMissed } = usePlayer();
  const theme = useTheme();
  const [, navigate] = useLocation();
  const search = useSearch();
  const [dismissed, setDismissed] = useState(readDismissed);
  const invite = new URLSearchParams(search).get('invite')?.toUpperCase().replace(/[^A-Z2-9]/g, '') ?? '';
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
            <Pressable accessibilityRole="button" accessibilityLabel="前往 BOSS" onPress={() => { tapFeedback(); navigate('/boss'); }} className="sh-quick-tile" style={{ ...tile, ['--qt' as string]: '#FF9DAD' }}>
              <Crown size={16} color="#FF9DAD" strokeWidth={1.75} />
              <Text style={{ color: '#FF9DAD', fontSize: 11, fontWeight: 800, letterSpacing: 1 }}>BOSS</Text>
              <Text numberOfLines={1} style={{ color: '#8b8b98', fontSize: 9, flex: 1, textAlign: 'right' }}>月度討伐</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="前往隊伍" onPress={() => { tapFeedback(); navigate('/team'); }} className="sh-quick-tile" style={{ ...tile, ['--qt' as string]: theme.primary }}>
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

      <CutPanel className="sh-hero-panel" line={`${theme.primary}99`} fill="#080d16" bracket={theme.primary} style={{ flex: 1, minHeight: 0 }}>
        <InteractiveHeroStage heroId={state.heroId} match={matchScore(state.profile, state.heroId)} level={level.level} xp={level.xp} next={level.next} ratio={level.xp / level.next} />
      </CutPanel>

      <StatStrip items={[
        { k: 'STREAK 連勝', v: <>{state.streak}<small>天</small></> },
        { k: 'HERO SP', v: <>{state.sp}</>, color: COLORS.gold },
        { k: '紀律 HP', v: <>{state.discipline}<small>/{hpMax}</small></>, color: hpRatioColor(state.discipline / hpMax) },
      ]} />

      <CutPanel className="sh-quest-panel" style={{ flexShrink: 0 }} line={`${theme.primary}55`}>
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
