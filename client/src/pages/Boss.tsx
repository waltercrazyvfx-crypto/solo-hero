import React, { useEffect, useState } from 'react';
import { Footprints, ShieldCheck, Sword } from 'lucide-react';
import { AlertStrip, CutPanel, MAGENTA, PageFrame, PrimaryButton, ProgressBar, SectionLabel, Tag, successFeedback, tapFeedback, useTheme } from '@/game/ui';
import { Pressable, Text, View } from '@/game/primitives';
import { getBossAttackPower, upgradeCost } from '@shared/game/engine';
import { COLORS } from '@shared/game/heroes';
import { usePlayer } from '@/game/player-provider';
import type { Attributes } from '@shared/game/types';

const mono = '"SF Mono", ui-monospace, Menlo, monospace';
const BOSS_RED = '#FF6A75';
const BOSS_PINK = '#FF9DAD';
const BOSS_REFERENCE = '/images/boss-reference.jpeg';

type BossVisualState = 'idle' | 'impact' | 'shatter';

function BossVisual({ state, damage, attackKey }: { state: BossVisualState; damage: number; attackKey: number }) {
  return (
    <div className={`sh-boss-stage sh-boss-state-${state}`} data-state={state} aria-label="BOSS reference animation">
      <div className="sh-boss-orbit sh-boss-orbit-a" />
      <div className="sh-boss-orbit sh-boss-orbit-b" />
      <div className="sh-boss-art" style={{ backgroundImage: `url(${BOSS_REFERENCE})` }} />
      <div className="sh-boss-scan" />
      <div className="sh-boss-crosshair" aria-hidden="true"><i /><i /></div>
      <span className="sh-boss-readout">FRAME // {state.toUpperCase()}</span>
      {state === 'impact' && <span className="sh-boss-damage" key={attackKey}>−{damage} DMG</span>}
      {state === 'shatter' && <span className="sh-boss-cleared-stamp">TARGET DOWN</span>}
    </div>
  );
}

const statDefs: { key: keyof Attributes; label: string; code: string; Icon: typeof Sword; desc: string }[] = [
  { key: 'power', label: '力量', code: 'POW', Icon: Sword, desc: '+3 DMG' },
  { key: 'agility', label: '敏捷', code: 'AGI', Icon: Footprints, desc: '+2 DMG' },
  { key: 'vitality', label: '體質', code: 'VIT', Icon: ShieldCheck, desc: '+1 DMG' },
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
  const [impacting, setImpacting] = useState(false);
  const [attackKey, setAttackKey] = useState(0);

  useEffect(() => {
    if (!impacting) return undefined;
    const timeout = window.setTimeout(() => setImpacting(false), 1100);
    return () => window.clearTimeout(timeout);
  }, [impacting]);

  const releaseAttack = () => {
    if (!result || claimed) return;
    tapFeedback(true);
    setAttackKey((value) => value + 1);
    setImpacting(true);
    claimBoss();
  };

  const visualState: BossVisualState = impacting ? 'impact' : defeated ? 'shatter' : 'idle';

  return (
    <PageFrame
      code="BOSS-ALERT"
      page="03/04"
      title="月度討伐"
      sub={`MONTHLY ARCHENEMY · ${boss.month} · ${boss.code}`}
      vertical="討伐"
      accent={BOSS_PINK}
      right={<span style={{ color: BOSS_PINK }}>{defeated ? 'TARGET DOWN' : 'HOSTILE'}</span>}
      dock={(
        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <Text style={{ fontFamily: mono, fontSize: 9, color: '#8b8b98', letterSpacing: 1.5, flex: 1 }}>TODAY OUTPUT · 預估攻擊力</Text>
            <Text style={{ fontFamily: mono, fontSize: 22, fontWeight: 800, color: theme.primary }}>{attack}<small style={{ fontSize: 10, color: '#8b8b98' }}> DMG</small></Text>
            <Text style={{ fontFamily: mono, fontSize: 9, color: '#8b8b98' }}>+{streakBonus} 連勝</Text>
          </View>
          <PrimaryButton
            title={claimed ? '今日成果已刻入 BOSS 契約' : result ? '確認 · 釋放今日訓練成果' : '先完成今日訓練 · 解鎖攻擊'}
            sub={claimed ? `DEALT ${result?.bossDamage ?? 0} DMG` : result ? 'DAILY ATTACK READY' : 'LOCKED · COMPLETE TRAINING'}
            disabled={!result || claimed}
            onPress={() => { successFeedback(); releaseAttack(); }}
          />
        </View>
      )}
    >
      <div className="sh-hazard-mag" style={{ marginTop: -2 }} />
      <CutPanel line="#5a3346" fill="#0d0b12" bracket={BOSS_PINK} style={{ flex: 1, minHeight: 0 }}>
        <View style={{ flex: 1, minHeight: 0, alignItems: 'center', justifyContent: 'center', position: 'relative', padding: 10 }}>
          <span className="sh-corner-label" style={{ left: 10, top: 8, color: BOSS_PINK }}>TARGET // {boss.code}</span>
          <span className="sh-corner-label sh-blink" style={{ right: 10, top: 8, color: defeated ? '#72F1C0' : BOSS_RED }}>{defeated ? '● CLEARED' : '● ENGAGED'}</span>
          <View style={{ flexShrink: 1, minHeight: 0, width: '100%', alignItems: 'center', justifyContent: 'center' }}>
            <BossVisual state={visualState} damage={result?.bossDamage ?? attack} attackKey={attackKey} />
          </View>
          <View style={{ alignItems: 'center', gap: 4, marginTop: 6 }}>
            <Text style={{ color: COLORS.text, fontSize: 24, fontWeight: 900, letterSpacing: 2, textAlign: 'center' }}>{boss.name}</Text>
            <Text style={{ color: BOSS_PINK, fontSize: 10, fontFamily: mono, letterSpacing: 1.5 }}>{boss.type} · {defeated ? '已擊破' : '等待你的回合'}</Text>
          </View>
        </View>
        <View style={{ padding: '10px 14px 12px', gap: 6, borderTop: '1px solid #2a2230', flexShrink: 0 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Text style={{ fontFamily: mono, fontSize: 9, color: '#8b8b98', letterSpacing: 1.5 }}>BOSS HP</Text>
            <Text style={{ fontFamily: mono, fontSize: 13, fontWeight: 800, color: BOSS_PINK }}>{remaining.toLocaleString()}<span style={{ color: '#6b6b78', fontSize: 10 }}> / {boss.maxHp.toLocaleString()}</span></Text>
          </View>
          <ProgressBar value={remaining / boss.maxHp} color={BOSS_PINK} height={8} />
          <Text style={{ color: '#8b8b98', fontSize: 10, lineHeight: '15px' }}>{boss.note}</Text>
        </View>
      </CutPanel>

      <View style={{ gap: 6, flexShrink: 0 }}>
        <SectionLabel index="SP" title="英雄進化" code="HERO SP" right={<Tag label={`${state.sp} SP`} active />} accent={COLORS.gold} />
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {statDefs.map((stat) => {
            const cost = upgradeCost(state.attributes[stat.key]);
            const can = state.sp >= cost;
            return (
              <Pressable
                key={stat.key}
                accessibilityRole="button"
                accessibilityLabel={`升級${stat.label}，需要 ${cost} SP`}
                accessibilityState={{ disabled: !can }}
                disabled={!can}
                onPress={() => { tapFeedback(); upgradeStat(stat.key); }}
                style={{
                  flex: 1, minHeight: 84, padding: '8px 9px', gap: 3, justifyContent: 'space-between',
                  background: can ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.015)', border: `1px solid ${can ? COLORS.gold + '66' : '#2c2c36'}`,
                  clipPath: 'polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px)', cursor: can ? 'pointer' : 'default',
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <stat.Icon size={16} color={can ? COLORS.gold : '#6b6b78'} strokeWidth={1.75} />
                  <Text style={{ color: COLORS.text, fontWeight: 900, fontSize: 13 }}>{stat.label}</Text>
                  <Text style={{ fontFamily: mono, fontSize: 9, color: '#8b8b98', marginLeft: 'auto' }}>LV.{state.attributes[stat.key]}</Text>
                </View>
                <Text style={{ fontFamily: mono, fontSize: 8, color: '#8b8b98', letterSpacing: 1 }}>{stat.code} · {stat.desc}</Text>
                <View style={{ minHeight: 24, alignItems: 'center', justifyContent: 'center', background: can ? COLORS.gold : '#1d1d25', color: '#06060a' }}>
                  <Text style={{ fontFamily: mono, fontSize: 11, fontWeight: 800, color: can ? '#06060a' : '#6b6b78' }}>▲ {cost} SP</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
      {defeated && <AlertStrip color="#72F1C0"><Text style={{ color: '#b8f6dc', fontSize: 11, flex: 1 }}>MONTHLY CONTRACT CLEARED · 本月光之徽章已解鎖，下個月會有新的 BOSS。</Text></AlertStrip>}
    </PageFrame>
  );
}
