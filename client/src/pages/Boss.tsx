import React from 'react';
import { Footprints, ShieldCheck, Sword, Swords } from 'lucide-react';
import { DataRow, FadeIn, PageShell, Panel, PrimaryButton, ProgressBar, ScreenTitle, SectionLabel, Spinning, Tag, successFeedback, useTheme } from '@/game/ui';
import { ScrollView, Text, View, type StyleInput } from '@/game/primitives';
import { Circle, Defs, Path, Svg, SvgGradient, Stop } from '@/game/svg';
import { getBossAttackPower, upgradeCost } from '@shared/game/engine';
import { COLORS } from '@shared/game/heroes';
import { usePlayer } from '@/game/player-provider';
import type { Attributes } from '@shared/game/types';

const mono = 'ui-monospace, SFMono-Regular, Menlo, monospace';

function BossSigil() {
  return (
    <View style={styles.sigilWrap}>
      <View style={styles.sigilGlow} />
      <Spinning duration={24000} style={{ position: 'absolute' }}>
        <Svg width="260" height="260" viewBox="0 0 260 260">
          <Defs>
            <SvgGradient id="bossStroke" x1="0" x2="1">
              <Stop offset="0" stopColor="#FF6A75" stopOpacity=".65" />
              <Stop offset="1" stopColor="#A26AFF" stopOpacity=".08" />
            </SvgGradient>
          </Defs>
          <Circle cx="130" cy="130" r="117" fill="none" stroke="url(#bossStroke)" strokeDasharray="4 13" strokeWidth="1.5" />
          <Circle cx="130" cy="130" r="102" fill="none" stroke="#FF6A7530" strokeWidth="1" />
          <Path d="M 130 24 L 236 130 L 130 236 L 24 130 Z" fill="none" stroke="#FF6A7522" />
        </Svg>
      </Spinning>
      <Svg width="150" height="180" viewBox="0 0 150 180" style={{ overflow: 'visible' }}>
        <Defs>
          <SvgGradient id="bossBody" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#CFB8FF" stopOpacity=".7" />
            <Stop offset="1" stopColor="#211C3B" stopOpacity=".15" />
          </SvgGradient>
        </Defs>
        <Path d="M75 8 L104 38 L95 72 L133 99 L119 166 L91 153 L75 178 L59 153 L31 166 L17 99 L55 72 L46 38 Z" fill="url(#bossBody)" />
        <Path d="M75 8 L104 38 L95 72 L75 84 L55 72 L46 38 Z" fill="#FF6A7522" stroke="#FF9DAD60" />
        <Path d="M49 46 L61 52 M101 46 L89 52" stroke="#FFD5DC" strokeWidth="4" strokeLinecap="round" />
        <Path d="M58 105 L75 131 L92 105" fill="none" stroke="#FF6A7599" strokeWidth="2" />
      </Svg>
      <Text style={styles.sigilCaption}>THE WILL TO RETURN</Text>
    </View>
  );
}

const statDefs: { key: keyof Attributes; label: string; code: string; Icon: typeof Sword; desc: string }[] = [
  { key: 'power', label: '力量', code: 'POWER', Icon: Sword, desc: '每級 BOSS 傷害 +3' },
  { key: 'agility', label: '敏捷', code: 'AGILITY', Icon: Footprints, desc: '每級 BOSS 傷害 +2' },
  { key: 'vitality', label: '體質', code: 'VITALITY', Icon: ShieldCheck, desc: '每級 +1 傷害及 3 HP 上限' },
];

export default function Boss() {
  const { state, boss, claimBoss, upgradeStat } = usePlayer();
  const theme = useTheme();
  const damage = state.bossDamage[boss.month] ?? 0;
  const remaining = Math.max(0, boss.maxHp - damage);
  const result = state.checkins[state.taskDay];
  const claimed = !!state.bossClaimed[state.taskDay];
  const defeated = remaining === 0;
  const attack = getBossAttackPower(state);
  const streakBonus = Math.min(12, state.streak * 2);

  return (
    <PageShell>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 118 }]} className="rn-scroll">
        <ScreenTitle kicker={`MONTHLY ARCHENEMY / ${boss.month}`} title="這個月，越過極限。" subtitle="每月一位新的內心之敵。訓練不只是燃燒熱量，也是把今天的意志刻成力量。" />

        <FadeIn>
          <View style={styles.bossStage}>
            <View style={styles.monthBadge}>
              <Text style={styles.monthCode}>{boss.code}</Text>
              <Text style={styles.monthText}>本月契約 · 每月更新</Text>
            </View>
            <BossSigil />
            <Text style={styles.bossName}>{boss.name}</Text>
            <Text style={styles.bossType}>{boss.type} · {defeated ? '已擊破' : '等待你的回合'}</Text>
            <Text style={styles.bossNote}>{boss.note}</Text>
            <View style={styles.hpRow}>
              <Text style={styles.hpLabel}>BOSS HP</Text>
              <Text style={styles.hpNumber}>{remaining.toLocaleString()} <Text style={styles.muted}>{' / '}{boss.maxHp.toLocaleString()}</Text></Text>
            </View>
            <ProgressBar value={remaining / boss.maxHp} color="#FF9DAD" height={8} />
          </View>
        </FadeIn>

        <Panel style={{ marginTop: 18 }}>
          <SectionLabel title="今日英雄輸出" right={<Tag label={claimed ? '今日已釋放' : result ? 'READY' : 'LOCKED'} active={!!result && !claimed} />} />
          <Text style={styles.muted}>訓練打卡後，可把今天的身體成果釋放成 BOSS 傷害。每位玩家每天一次；SP 屬性升級會讓下一次輸出更強。</Text>
          <View style={styles.attackRow}>
            <View>
              <Text style={styles.muted}>預估今日攻擊力</Text>
              <Text style={[styles.attack, { color: theme.primary }]}>{attack}<Text style={{ fontSize: 12 }}> DMG</Text></Text>
            </View>
            <Swords size={35} color={theme.primary} strokeWidth={1.5} />
            <Text style={styles.muted}>+{streakBonus} 連勝加成</Text>
          </View>
          <DataRow label="基礎攻擊" value="28" />
          <DataRow label="SP 屬性加成" value={`+${attack - 28 - streakBonus}`} />
          <PrimaryButton
            title={claimed ? '今日成果已刻入 BOSS 契約' : result ? '確認 · 釋放今日訓練成果' : '先完成今日訓練，解鎖攻擊'}
            disabled={!result || claimed}
            onPress={() => { successFeedback(); claimBoss(); }}
            style={{ marginTop: 18 }}
          />
          <Text style={styles.muted}>{claimed ? `今天已造成 ${result?.bossDamage} 傷害。明天再帶著新的回合回來。` : '不會消耗 HERO SP；升級需要花費 SP，但攻擊是每日訓練回報。'}</Text>
        </Panel>

        {defeated && (
          <Panel style={{ marginTop: 18, borderColor: `${theme.primary}66`, backgroundColor: theme.soft }}>
            <Text style={[styles.victory, { color: theme.primary }]}>MONTHLY CONTRACT · CLEARED</Text>
            <Text style={styles.victoryTitle}>你的意志，已越過這個月。</Text>
            <Text style={styles.muted}>本月光之徽章已解鎖。下個月會出現新的 BOSS，訓練與屬性升級會延續。</Text>
          </Panel>
        )}

        <View style={styles.upgradeHeader}>
          <SectionLabel title="HERO SP · 英雄進化" right={<Tag label={`${state.sp} SP`} active />} />
          <Text style={styles.muted}>為你選擇的英雄升級。每項屬性花費 SP；升級後，屬性與紀律上限永久保留。</Text>
        </View>
        <View style={{ gap: 10 }}>
          {statDefs.map((stat) => {
            const cost = upgradeCost(state.attributes[stat.key]);
            return (
              <View key={stat.key} style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: `${theme.primary}0E`, borderColor: `${theme.primary}3B` }]}>
                  <stat.Icon size={24} color={theme.primary} strokeWidth={1.6} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.statTitleRow}>
                    <Text style={styles.statTitle}>{stat.label}</Text>
                    <Text style={styles.statCode}>{stat.code} · LV.{state.attributes[stat.key]}</Text>
                  </View>
                  <Text style={styles.muted}>{stat.desc}</Text>
                </View>
                <PrimaryButton title={`${cost} SP`} disabled={state.sp < cost} onPress={() => upgradeStat(stat.key)} style={{ minHeight: 40, paddingHorizontal: 12, borderRadius: 9 }} />
              </View>
            );
          })}
        </View>

        <View style={styles.legend}>
          <Text style={styles.muted}>每月 BOSS 由月份生成，HP 不同；屬性和當月傷害保存在你的裝置。</Text>
          <Text style={styles.muted}>不是打敗任何真實的人。這是對抗停滯與拖延的遊戲化練習。</Text>
        </View>
      </ScrollView>
    </PageShell>
  );
}

const styles = {
  content: { paddingHorizontal: 20, paddingTop: 22, paddingBottom: 36 },
  bossStage: { alignItems: 'center', padding: 22, borderRadius: 26, borderWidth: 1, borderStyle: 'solid', borderColor: '#593348', backgroundColor: '#151324', overflow: 'hidden' },
  monthBadge: { alignSelf: 'flex-start', gap: 5 },
  monthCode: { fontFamily: mono, fontSize: 10, color: '#FF9DAD', letterSpacing: 2 },
  monthText: { color: COLORS.muted, fontSize: 9 },
  sigilWrap: { height: 258, width: 264, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  sigilGlow: { position: 'absolute', width: 170, height: 170, borderRadius: 100, backgroundColor: '#FF6A7510' },
  sigilCaption: { color: COLORS.muted, fontFamily: mono, letterSpacing: 3, fontSize: 7, marginTop: 8 },
  bossName: { color: COLORS.text, fontSize: 28, fontWeight: 900, marginTop: 14 },
  bossType: { color: '#FF9DAD', fontSize: 11, marginTop: 6 },
  bossNote: { color: COLORS.muted, fontSize: 12, lineHeight: '20px', textAlign: 'center', marginVertical: 16, maxWidth: 280 },
  hpRow: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9 },
  hpLabel: { color: COLORS.muted, fontFamily: mono, fontSize: 9 },
  hpNumber: { color: '#FF9DAD', fontFamily: mono, fontSize: 13, fontWeight: 700 },
  attackRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 18, gap: 10 },
  attack: { fontFamily: mono, fontSize: 36, fontWeight: 700, marginTop: 5 },
  muted: { color: COLORS.muted, fontSize: 10, lineHeight: '18px', marginTop: 4 },
  victory: { fontFamily: mono, fontSize: 10, letterSpacing: 1.5 },
  victoryTitle: { color: COLORS.text, fontSize: 20, fontWeight: 800, marginVertical: 10 },
  upgradeHeader: { marginTop: 28, marginBottom: 14 },
  statCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 15, borderRadius: 16, borderWidth: 1, borderStyle: 'solid', borderColor: COLORS.line, backgroundColor: '#0B1526' },
  statIcon: { width: 43, height: 43, alignItems: 'center', justifyContent: 'center', borderRadius: 13, borderWidth: 1, borderStyle: 'solid' },
  statTitleRow: { gap: 6, flexWrap: 'wrap', flexDirection: 'row', alignItems: 'center' },
  statTitle: { color: COLORS.text, fontSize: 15, fontWeight: 800 },
  statCode: { color: COLORS.muted, fontFamily: mono, fontSize: 8 },
  legend: { gap: 10, paddingTop: 22, paddingBottom: 10 },
} as Record<string, StyleInput>;
