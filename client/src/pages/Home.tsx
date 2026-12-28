import React from 'react';
import { useLocation, useSearch } from 'wouter';
import { Crown, Flame, Heart, Hexagon, TriangleAlert, Users } from 'lucide-react';
import { FadeIn, HeroImage, PageShell, Panel, PrimaryButton, ProgressBar, ScanOverlay, Tag, tapFeedback, useTheme } from '@/game/ui';
import { Image, LinearGradient, Pressable, ScrollView, Text, View, type StyleInput } from '@/game/primitives';
import { estimateRewards, matchScore, maxDiscipline } from '@shared/game/engine';
import { COLORS, getHero, getHeroImage } from '@shared/game/heroes';
import { usePlayer } from '@/game/player-provider';

const mono = 'ui-monospace, SFMono-Regular, Menlo, monospace';

export default function Home() {
  const { state, mission, level, pendingMissed } = usePlayer();
  const theme = useTheme();
  const [, navigate] = useLocation();
  const search = useSearch();
  const invite = new URLSearchParams(search).get('invite')?.toUpperCase().replace(/[^A-Z2-9]/g, '').slice(0, 6) ?? '';
  const hero = getHero(state.heroId);
  if (!state.profile || !mission) return null;
  const result = state.checkins[state.taskDay];
  const failed = state.failures[state.taskDay];
  const done = mission.actions.filter((action) => state.completedIds.includes(action.id)).length;
  const rewards = estimateRewards(state.profile, state.guildMembers);
  const hpMax = maxDiscipline(level.level, state.attributes.vitality);

  return (
    <PageShell>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 118 }]} className="rn-scroll">
        <View style={styles.header}>
          <View>
            <Text style={[styles.brand, { color: theme.primary }]}>SOLO / HERO</Text>
            <Text style={styles.greeting}>{state.playerName}，今天也一起前進。</Text>
          </View>
          <Pressable onPress={() => { tapFeedback(); navigate('/profile'); }} accessibilityRole="button" accessibilityLabel="開啟個人英雄終端" style={[styles.avatar, { borderColor: theme.primary }]}>
            <Image source={getHeroImage(hero.id)} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} contentFit="cover" contentPosition="top" />
          </Pressable>
        </View>

        <FadeIn>
          <View style={styles.stage}>
            <HeroImage heroId={state.heroId} position="top" />
            <ScanOverlay />
            <LinearGradient colors={['rgba(5,9,20,0.35)', 'transparent', '#07111F']} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
            <View style={styles.stageTop}>
              <Tag label="YOUR AVATAR · 你的化身" active />
              <Tag label={hero.region} />
            </View>
            <View style={styles.stageBottom}>
              <Text style={styles.heroCode}>{hero.code} / {hero.title}</Text>
              <Text style={styles.heroName}>{hero.name}</Text>
              <Text style={[styles.heroStyle, { color: theme.primary }]}>{hero.styleLabel}</Text>
              <View style={styles.levelRow}>
                <Text style={[styles.level, { color: theme.primary }]}>LV. {String(level.level).padStart(2, '0')}</Text>
                <Text style={styles.exp}>{level.xp} / {level.next} EXP</Text>
                <Text style={[styles.match, { color: theme.primary }]}>{matchScore(state.profile, state.heroId)}% 契合</Text>
              </View>
              <ProgressBar value={level.xp / level.next} />
            </View>
          </View>
        </FadeIn>

        <View style={styles.statStrip}>
          <View style={styles.stat}><Flame size={19} color={theme.primary} strokeWidth={1.75} /><Text style={styles.statValue}>{state.streak}<Text style={styles.statUnit}> 天</Text></Text><Text style={styles.statLabel}>連勝</Text></View>
          <View style={styles.separator} />
          <View style={styles.stat}><Hexagon size={19} color={COLORS.gold} strokeWidth={1.75} /><Text style={[styles.statValue, { color: COLORS.gold }]}>{state.sp}<Text style={styles.statUnit}> SP</Text></Text><Text style={styles.statLabel}>HERO 點數</Text></View>
          <View style={styles.separator} />
          <View style={styles.stat}><Heart size={19} color={COLORS.success} strokeWidth={1.75} /><Text style={styles.statValue}>{state.discipline}<Text style={styles.statUnit}> / {hpMax}</Text></Text><Text style={styles.statLabel}>紀律 HP</Text></View>
        </View>

        {pendingMissed && (
          <Pressable onPress={() => navigate('/training')} style={styles.missed}>
            <TriangleAlert size={18} color={COLORS.danger} />
            <Text style={{ color: COLORS.danger, fontSize: 12, flex: 1 }}>昨日契約未完成，先去完成欠勤結算。</Text>
            <Text style={{ color: COLORS.danger }}>›</Text>
          </Pressable>
        )}

        {invite && (
          <Pressable onPress={() => navigate(`/team?invite=${invite}`)} style={styles.invite}>
            <Users size={18} color={theme.primary} />
            <Text style={{ color: theme.primary, fontSize: 12, flex: 1 }}>你收到隊伍邀請碼 <b style={{ fontFamily: mono, letterSpacing: 2 }}>{invite}</b>，前往隊伍頁加入。</Text>
            <Text style={{ color: theme.primary }}>›</Text>
          </Pressable>
        )}

        <Panel style={{ marginTop: 18 }}>
          <View style={styles.missionHeader}>
            <View style={{ gap: 6 }}>
              <Text style={[styles.kicker, { color: theme.primary }]}>TODAY’S QUEST · {state.taskDay}</Text>
              <Text style={styles.missionTitle}>{result ? '今日已覺醒' : failed ? '等待重新出發' : '成為自己的英雄'}</Text>
            </View>
            <View style={styles.minuteBadge}>
              <Text style={styles.minute}>{mission.duration}<Text style={{ fontSize: 10 }}> MIN</Text></Text>
            </View>
          </View>
          <Text style={styles.missionDesc}>
            {result
              ? `今日契約完成，EXP +${result.expDelta}，HERO SP +${result.spDelta}。記得去 BOSS 釋放訓練成果。`
              : '一個小回合也算前進。跟隨今日清單，留意呼吸，完成屬於你的身體契約。'}
          </Text>
          <View style={{ marginTop: 18 }}>
            <View style={styles.progressLabel}>
              <Text style={styles.muted}>{done} / {mission.actions.length} 個回合完成</Text>
              <Text style={[styles.progressValue, { color: theme.primary }]}>{result ? '100%' : `${Math.round((done / mission.actions.length) * 100)}%`}</Text>
            </View>
            <ProgressBar value={result ? 1 : done / mission.actions.length} height={7} />
          </View>
          <View style={styles.rewardRow}>
            <Text style={styles.muted}>完成可得</Text>
            <Text style={[styles.reward, { color: theme.primary }]}>+{rewards.total} EXP</Text>
            {rewards.team > 0 && <Tag label={`隊伍 +${rewards.team}%`} active />}
            <View style={{ flex: 1 }} />
            <Text style={styles.muted}>SP +3~5</Text>
          </View>
          <PrimaryButton
            title={result ? '查看今日訓練成果' : failed ? '查看契約中斷紀錄' : done > 0 ? '繼續今日訓練' : '進入今日訓練'}
            onPress={() => navigate('/training')}
            style={{ marginTop: 18 }}
          />
        </Panel>

        <Pressable onPress={() => navigate('/boss')} style={styles.bossTeaser}>
          <LinearGradient colors={['#301823', '#171628', '#0B1525']} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
          <View style={styles.bossIcon}><Crown size={34} color="#FF9D9D" strokeWidth={1.5} /></View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.teaserKicker}>MONTHLY ARCHENEMY</Text>
            <Text style={styles.teaserTitle}>本月 BOSS · 等待你的覺醒</Text>
            <Text style={styles.muted}>HERO SP 升級屬性，釋放今天的訓練輸出。</Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </Pressable>

        <Pressable onPress={() => navigate('/team')} style={styles.teamTeaser}>
          <Users size={22} color={theme.primary} strokeWidth={1.75} />
          <View style={{ flex: 1 }}>
            <Text style={styles.teamTitle}>{state.guildId ? state.guildName : '一個人開始，不必一個人前進。'}</Text>
            <Text style={styles.muted}>{state.guildMembers >= 2 ? `契約隊伍 ${state.guildMembers} 人 · EXP +20% 已啟動` : '邀請朋友組隊，2 人以上獲 EXP +20%'}</Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </Pressable>

        <View style={styles.bottomNote}>
          <Text style={styles.muted}>LV. {level.level} · {state.profile.minutes} 分鐘 / 每次 · {state.profile.daysPerWeek} 天 / 週</Text>
          <Text style={styles.disclaimer}>訓練前請先熱身。這是成長遊戲，不是醫療建議。</Text>
        </View>
      </ScrollView>
    </PageShell>
  );
}

const styles = {
  content: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 32, gap: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  brand: { fontFamily: mono, fontSize: 10, letterSpacing: 4, fontWeight: 700 },
  greeting: { color: COLORS.text, fontWeight: 700, fontSize: 17, marginTop: 6 },
  avatar: { width: 45, height: 45, borderRadius: 16, borderWidth: 1, borderStyle: 'solid', overflow: 'hidden', position: 'relative' },
  stage: { position: 'relative', height: 342, borderRadius: 26, overflow: 'hidden', borderWidth: 1, borderStyle: 'solid', borderColor: '#2B3B50', backgroundColor: '#0B1526' },
  stageTop: { position: 'absolute', top: 18, left: 18, right: 18, flexDirection: 'row', justifyContent: 'space-between' },
  stageBottom: { position: 'absolute', bottom: 20, left: 20, right: 20, gap: 8 },
  heroCode: { color: COLORS.muted, fontFamily: mono, fontSize: 9, letterSpacing: 1.5 },
  heroName: { color: COLORS.text, fontSize: 27, fontWeight: 900, letterSpacing: 1 },
  heroStyle: { fontSize: 10, lineHeight: '15px', fontWeight: 700 },
  levelRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 5 },
  level: { fontFamily: mono, fontSize: 13, fontWeight: 700 },
  exp: { color: COLORS.muted, fontFamily: mono, fontSize: 9, flex: 1 },
  match: { fontFamily: mono, fontSize: 9 },
  statStrip: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderBottomWidth: 1, borderTopStyle: 'solid', borderBottomStyle: 'solid', borderColor: COLORS.line, paddingVertical: 16 },
  stat: { flex: 1, alignItems: 'center', gap: 3 },
  statValue: { fontSize: 18, color: COLORS.text, fontFamily: mono, fontWeight: 700 },
  statUnit: { fontSize: 9, color: COLORS.muted },
  statLabel: { fontSize: 9, color: COLORS.muted },
  separator: { width: 1, height: 26, backgroundColor: COLORS.line },
  missed: { borderWidth: 1, borderStyle: 'solid', borderColor: '#FF6A7555', backgroundColor: '#FF6A750A', borderRadius: 12, padding: 12, flexDirection: 'row', gap: 8, alignItems: 'center' },
  invite: { borderWidth: 1, borderStyle: 'solid', borderColor: '#72E6FF44', backgroundColor: '#72E6FF0A', borderRadius: 12, padding: 12, flexDirection: 'row', gap: 8, alignItems: 'center' },
  missionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  kicker: { fontFamily: mono, fontSize: 9, letterSpacing: 1.5 },
  missionTitle: { color: COLORS.text, fontSize: 21, fontWeight: 800 },
  minuteBadge: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center', borderRadius: 26, borderWidth: 1, borderStyle: 'solid', borderColor: COLORS.line },
  minute: { fontFamily: mono, color: COLORS.text, fontSize: 18, fontWeight: 700 },
  missionDesc: { color: COLORS.muted, fontSize: 12, lineHeight: '20px', marginTop: 14 },
  progressLabel: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  muted: { color: COLORS.muted, fontSize: 10, lineHeight: '18px' },
  progressValue: { fontFamily: mono, fontSize: 10 },
  rewardRow: { flexDirection: 'row', gap: 10, alignItems: 'center', marginTop: 14, flexWrap: 'wrap' },
  reward: { fontFamily: mono, fontWeight: 700, fontSize: 12 },
  bossTeaser: { minHeight: 104, borderRadius: 20, borderWidth: 1, borderStyle: 'solid', borderColor: '#583646', overflow: 'hidden', padding: 18, flexDirection: 'row', alignItems: 'center', gap: 15, position: 'relative' },
  bossIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: '#FF9D9D0A', borderWidth: 1, borderStyle: 'solid', borderColor: '#FF9D9D35', alignItems: 'center', justifyContent: 'center' },
  teaserKicker: { color: '#FF9D9D', fontFamily: mono, fontSize: 8, letterSpacing: 1.5 },
  teaserTitle: { color: COLORS.text, fontSize: 13, fontWeight: 700 },
  arrow: { color: COLORS.muted, fontSize: 28 },
  teamTeaser: { flexDirection: 'row', gap: 12, alignItems: 'center', padding: 15, borderWidth: 1, borderStyle: 'solid', borderColor: COLORS.line, borderRadius: 16 },
  teamTitle: { color: COLORS.text, fontSize: 12, fontWeight: 700, marginBottom: 5 },
  bottomNote: { paddingVertical: 14, gap: 6 },
  disclaimer: { color: COLORS.muted, fontSize: 9, lineHeight: '16px' },
} as Record<string, StyleInput>;
