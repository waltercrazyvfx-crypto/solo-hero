import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { Check } from 'lucide-react';
import { FadeIn, HeroImage, HudBack, HudBar, PageShell, PrimaryButton, PulseGlow, RingProgress, ScanOverlay, Spinning, Tag, successFeedback, tapFeedback, useReducedMotion } from '@/game/ui';
import { Image, LinearGradient, Pressable, Text, View, type StyleInput } from '@/game/primitives';
import { Circle, Svg } from '@/game/svg';
import { COLORS, SIGIL_URL, getHero } from '@shared/game/heroes';
import { usePlayer } from '@/game/player-provider';

const mono = 'ui-monospace, SFMono-Regular, Menlo, monospace';

export default function Ceremony() {
  const { state, completeOnboarding } = usePlayer();
  const [, navigate] = useLocation();
  const hero = getHero(state.heroId);
  const [progress, setProgress] = useState(0);
  const [contracted, setContracted] = useState(false);
  const reducedMotion = useReducedMotion();
  const [accessible, setAccessible] = useState(false);
  const [pressing, setPressing] = useState(false);
  const start = useRef<number | null>(null);
  const timer = useRef<number | null>(null);
  const theme = hero.theme;

  useEffect(() => { if (reducedMotion) setAccessible(true); }, [reducedMotion]);
  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); }, []);
  useEffect(() => { if (!state.profile) navigate('/', { replace: true }); }, [state.profile, navigate]);

  const release = () => {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null; start.current = null; setPressing(false);
    if (!contracted) setProgress(0);
  };
  const finish = () => {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
    setProgress(1); setContracted(true); setPressing(false); successFeedback();
  };
  const begin = () => {
    if (contracted || start.current !== null) return;
    if (accessible) { finish(); return; }
    tapFeedback();
    setPressing(true);
    start.current = Date.now();
    timer.current = window.setInterval(() => {
      if (start.current === null) return;
      const value = Math.min(1, (Date.now() - start.current) / 1500);
      setProgress(value);
      if (value >= 1) finish();
    }, 24);
  };

  if (!state.profile) return null;

  const accept = () => { successFeedback(); completeOnboarding(); navigate('/'); };
  const goBack = () => navigate('/');

  return (
    <PageShell>
      <div className="sh-ceremony-geometry" aria-hidden="true"><i /><i /><i /></div>
      <div className="sh-reveal sh-ceremony-hero" style={{ position: 'absolute', inset: 0 }}>
        <HeroImage heroId={hero.id} />
      </div>
      <LinearGradient
        colors={[`${theme.primary}20`, 'rgba(5,9,20,0.18)', 'rgba(5,9,20,0.55)', '#06060a', '#06060a']}
        locations={[0, 0.1, 0.4, 0.62, 1]}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      />
      <LinearGradient colors={['rgba(5,9,20,0.8)', 'rgba(5,9,20,0.4)', 'transparent']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.textWash} />
      <ScanOverlay />
      <Spinning duration={30000} style={{ position: 'absolute', top: '9%', left: '50%', marginLeft: -205, width: 410, pointerEvents: 'none' }}>
        <Svg width="410" height="410" viewBox="0 0 410 410">
          <Circle cx="205" cy="205" r="196" fill="none" stroke={`${theme.primary}33`} strokeWidth="1" strokeDasharray="3 24" />
          <Circle cx="205" cy="10" r="4" fill={theme.primary} />
        </Svg>
      </Spinning>
      <div className="sh-page">
        <HudBar code={`CONTRACT · ${hero.code}`} page="英雄契約" right={<HudBack onClick={goBack} label="重選" />} />
        <div className="sh-page-body sh-ob-scroll" style={{ justifyContent: 'flex-end', gap: 8, overflowY: 'auto', paddingBottom: 6 }}>
          <FadeIn delay={200} style={{ position: 'relative' }}>
            <span className="sh-ceremony-index" aria-hidden="true">{hero.code}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Image source={SIGIL_URL} style={styles.sigil} contentFit="contain" />
              <Text style={[styles.code, { color: theme.primary }]}>AWAKENING COMPLETE · {hero.title}</Text>
            </div>
            <Text className="sh-ceremony-name" style={[styles.name, contracted ? { fontSize: 26 } : null]}>{hero.name}</Text>
            <Text style={[styles.heroStyle, { color: theme.primary }]}>{hero.styleLabel}</Text>
            {!contracted && <View style={styles.traits}>{hero.traits.map((trait) => <Tag key={trait} label={trait} active />)}</View>}
          </FadeIn>
          {!contracted && (
            <FadeIn delay={450} style={{ marginTop: 4 }}>
              <Text style={styles.quote}>「{hero.quoteZh}」</Text>
              <Text style={[styles.quoteEn, { color: theme.primary }]}>{hero.quoteEn}</Text>
            </FadeIn>
          )}
          {contracted && (
            <FadeIn style={{ marginTop: 4 }}>
              <div className="sh-cut" style={{ display: 'flex', flexDirection: 'column', padding: 1, clipPath: 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)', background: `${theme.primary}88` }}>
                <div style={{ padding: '11px 13px 12px', background: 'rgba(6,6,10,0.88)', clipPath: 'polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)' }}>
                  <div style={styles.oathLabel}>HERO OATH CEREMONY · 英雄誓言</div>
                  <div style={styles.oathZh}>{hero.oathZh}</div>
                  <div style={styles.oathEn}>{hero.oathEn}</div>
                </div>
              </div>
            </FadeIn>
          )}
          <View style={styles.ringWrap} className="sh-contract-ringwrap">
            {!contracted && (
              <View style={{ position: 'absolute', left: '50%', top: '50%', marginLeft: -98, marginTop: -98, pointerEvents: 'none' }}>
                <PulseGlow>
                  <div style={{ width: 196, height: 196, borderRadius: 100, border: `1px solid ${theme.primary}20`, backgroundColor: `${theme.primary}10` }} />
                </PulseGlow>
              </View>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="長按 1.5 秒締結英雄契約"
              accessibilityHint="放開會取消。如需要，可啟用輕觸締約。"
              onPressIn={begin}
              onPressOut={release}
              onResponderTerminate={release}
              disabled={contracted}
              style={{ zIndex: 2 }}
            >
              <RingProgress progress={contracted ? 1 : progress} size={164} color={theme.primary}>
                <View className="sh-contract-core" style={[styles.contractCore, { backgroundColor: contracted ? theme.primary : `${theme.primary}18`, borderColor: theme.primary, boxShadow: `0 0 40px ${theme.glow}` }]}>
                  {contracted ? (
                    <Check size={38} color="#06060a" strokeWidth={3} />
                  ) : (
                    <Text style={[styles.ringPercent, { color: theme.primary }]}>{Math.round(progress * 100)}%</Text>
                  )}
                  <Text style={[styles.ringCaption, { color: contracted ? '#06060a' : COLORS.muted }]}>{contracted ? 'CONTRACTED' : 'HOLD TO SEAL'}</Text>
                </View>
              </RingProgress>
            </Pressable>
          </View>
          <Text style={styles.holdText}>{contracted ? `${state.playerName}，你的英雄故事從今天開始。` : accessible ? '輕觸光環，締結英雄契約' : '長按光環 1.5 秒 · 締結英雄契約'}</Text>
          <Text style={styles.note}>{contracted ? '介面已隨你的英雄覺醒。每天完成一個回合，就靠近理想身形一步。' : '英雄化身只作訓練靈感 · 非任何角色官方授權'}</Text>
        </div>
        <div className="sh-dock" style={{ ['--dock-accent' as string]: theme.primary, marginBottom: 'max(10px, env(safe-area-inset-bottom))' }}>
          {contracted ? (
            <PrimaryButton title="接受英雄使命 · 進入新世界" sub="ENTER THE NEW WORLD ▸" onPress={accept} />
          ) : (
            <>
              <Text style={styles.prompt}>讓你的選擇，不只是選擇。</Text>
              <Pressable onPress={() => { tapFeedback(); setAccessible((prev) => !prev); }} style={{ alignSelf: 'center', paddingVertical: 10 }}>
                <Text style={styles.accessibility}>{accessible ? '改回長按契約' : '無障礙模式 · 輕觸締約'}</Text>
              </Pressable>
            </>
          )}
        </div>
      </div>
    </PageShell>
  );
}

const styles = {
  screen: { flex: 1, minHeight: 0, backgroundColor: COLORS.background, position: 'relative', overflow: 'hidden' },
  textWash: { position: 'absolute', top: '20%', bottom: '15%', left: 0, right: 0 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 18, zIndex: 3 },
  cancel: { color: COLORS.muted, fontSize: 12 },
  systemCode: { color: COLORS.muted, fontFamily: mono, fontSize: 8, letterSpacing: 1 },
  content: { paddingHorizontal: 24, paddingBottom: 28, zIndex: 2 },
  sigil: { width: 22, height: 22 },
  code: { fontFamily: mono, fontSize: 9, letterSpacing: 1.6 },
  name: { color: COLORS.text, fontSize: 32, fontWeight: 900, letterSpacing: 1, textShadow: '0 2px 12px rgba(0,0,0,.8)' },
  title: { color: COLORS.muted, fontSize: 12, marginTop: 6 },
  heroStyle: { fontSize: 11, fontWeight: 700, marginTop: 4 },
  traits: { flexDirection: 'row', gap: 6, marginTop: 10 },
  quote: { color: COLORS.text, fontSize: 16, lineHeight: '25px', fontWeight: 700 },
  quoteEn: { fontFamily: mono, fontSize: 11, lineHeight: '18px', marginTop: 6 },
  prompt: { color: COLORS.text, fontSize: 13, textAlign: 'center', marginBottom: 4 },
  ringWrap: { alignItems: 'center', justifyContent: 'center', flexShrink: 0, position: 'relative', marginTop: 6 },
  contractCore: { width: 132, height: 132, borderRadius: 66, borderWidth: 1, borderStyle: 'solid', alignItems: 'center', justifyContent: 'center', transition: 'background-color .3s' },
  ringPercent: { fontFamily: mono, fontSize: 30, fontWeight: 700 },
  ringCaption: { fontFamily: mono, fontSize: 8, letterSpacing: 1.5, marginTop: 6 },
  holdText: { color: COLORS.text, textAlign: 'center', fontSize: 13, textShadow: '0 1px 6px #000' },
  accessibility: { color: COLORS.muted, fontSize: 10, textDecoration: 'underline' },
  oathLabel: { color: COLORS.gold, fontFamily: mono, letterSpacing: 1.4, fontSize: 9, marginBottom: 8 },
  oathZh: { color: COLORS.text, fontSize: 13, lineHeight: '22px' },
  oathEn: { fontFamily: mono, fontSize: 10, lineHeight: '17px', marginTop: 8 },
  note: { color: '#8b8b98', fontSize: 9, textAlign: 'center', lineHeight: '16px' },
} as Record<string, StyleInput>;
