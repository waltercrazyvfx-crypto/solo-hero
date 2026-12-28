import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { Check } from 'lucide-react';
import { FadeIn, HeroImage, PrimaryButton, PulseGlow, RingProgress, ScanOverlay, Spinning, Tag, successFeedback, tapFeedback, useReducedMotion } from '@/game/ui';
import { Image, LinearGradient, Pressable, ScrollView, Text, View, type StyleInput } from '@/game/primitives';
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
    <View style={styles.screen}>
      <div className="sh-reveal" style={{ position: 'absolute', inset: 0 }}>
        <HeroImage heroId={hero.id} />
      </div>
      <LinearGradient
        colors={[`${theme.primary}24`, 'rgba(5,9,20,0.22)', 'rgba(5,9,20,0.62)', '#050914', '#050914']}
        locations={[0, 0.12, 0.44, 0.67, 1]}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      />
      <LinearGradient colors={['rgba(5,9,20,0.82)', 'rgba(5,9,20,0.45)', 'transparent']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.textWash} />
      <ScanOverlay />

      <View style={styles.top}>
        <Pressable onPress={goBack} accessibilityRole="button" accessibilityLabel="重新選擇英雄"><Text style={styles.cancel}>‹ 重新選擇</Text></Pressable>
        <Text style={styles.systemCode}>CONTRACT PROTOCOL / {hero.code}</Text>
        <View style={{ width: 58 }} />
      </View>

      <div
        className={pressing ? undefined : 'sh-hold-glow'}
        style={{ position: 'absolute', width: '82%', height: 200, bottom: 210, left: '9%', borderWidth: 1, borderStyle: 'solid', borderColor: theme.primary, borderRadius: 150, transform: 'scaleY(0.35)', opacity: pressing ? 0.5 : undefined, pointerEvents: 'none' }}
      />
      <Spinning duration={30000} style={{ position: 'absolute', top: '7%', left: '50%', marginLeft: -205, width: 410, pointerEvents: 'none' }}>
        <Svg width="410" height="410" viewBox="0 0 410 410">
          <Circle cx="205" cy="205" r="196" fill="none" stroke={`${theme.primary}33`} strokeWidth="1" strokeDasharray="3 24" />
          <Circle cx="205" cy="10" r="4" fill={theme.primary} />
        </Svg>
      </Spinning>

      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end', paddingTop: 96, paddingBottom: 28 }} className="rn-scroll">
      <View style={styles.content}>
        <FadeIn delay={300}>
          <View style={styles.heroCodeRow}>
            <Image source={SIGIL_URL} style={styles.sigil} contentFit="contain" />
            <Text style={[styles.code, { color: theme.primary }]}>AWAKENING COMPLETE</Text>
          </View>
          <Text style={styles.name}>{hero.name}</Text>
          <Text style={styles.title}>{hero.title} · {hero.physique}</Text>
          <Text style={[styles.heroStyle, { color: theme.primary }]}>{hero.styleLabel}</Text>
          <View style={styles.traits}>{hero.traits.map((trait) => <Tag key={trait} label={trait} active />)}</View>
        </FadeIn>
        <FadeIn delay={650} style={{ marginTop: 25 }}>
          <Text style={styles.quote}>「{hero.quoteZh}」</Text>
          <Text style={[styles.quoteEn, { color: theme.primary }]}>{hero.quoteEn}</Text>
        </FadeIn>
        <FadeIn delay={900} style={{ marginTop: 26 }}>
          <Text style={styles.prompt}>{contracted ? '契約已刻入靈魂。' : '讓你的選擇，不只是選擇。'}</Text>
          <View style={styles.ringWrap}>
            <PulseGlow style={{ position: 'absolute' }}>
              <div style={{ width: 214, height: 214, borderRadius: 110, border: `1px solid ${theme.primary}20`, backgroundColor: `${theme.primary}10` }} />
            </PulseGlow>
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
              <RingProgress progress={progress} size={174} color={theme.primary}>
                <View style={[styles.contractCore, { backgroundColor: contracted ? theme.primary : `${theme.primary}18`, borderColor: theme.primary, boxShadow: `0 0 40px ${theme.glow}` }]}>
                  {contracted ? (
                    <Check size={40} color="#07101B" strokeWidth={3} />
                  ) : (
                    <Text style={[styles.ringPercent, { color: theme.primary }]}>{Math.round(progress * 100)}%</Text>
                  )}
                  <Text style={[styles.ringCaption, { color: contracted ? '#07101B' : COLORS.muted }]}>{contracted ? 'CONTRACTED' : 'HOLD TO SEAL'}</Text>
                </View>
              </RingProgress>
            </Pressable>
          </View>
          <Text style={styles.holdText}>{contracted ? `${state.playerName}，你的英雄故事從今天開始。` : accessible ? '輕觸光環，締結英雄契約' : '長按光環 1.5 秒 · 締結英雄契約'}</Text>
          {!contracted && (
            <Pressable onPress={() => { tapFeedback(); setAccessible((prev) => !prev); }} style={{ alignSelf: 'center', paddingVertical: 10 }}>
              <Text style={styles.accessibility}>{accessible ? '改回長按契約' : '無障礙模式 · 輕觸締約'}</Text>
            </Pressable>
          )}
        </FadeIn>
        {contracted && (
          <FadeIn style={{ gap: 14 }}>
            <View style={[styles.oath, { borderColor: `${theme.primary}55` }]}>
              <Text style={styles.oathLabel}>HERO OATH CEREMONY · 英雄誓言</Text>
              <Text style={styles.oathZh}>{hero.oathZh}</Text>
              <Text style={[styles.oathEn, { color: theme.primary }]}>{hero.oathEn}</Text>
            </View>
            <PrimaryButton title="接受英雄使命 · 進入新世界" onPress={accept} />
            <Text style={styles.note}>介面已隨你的英雄覺醒。每天完成一個回合，就靠近理想身形一步。</Text>
          </FadeIn>
        )}
        {!contracted && <Text style={styles.note}>原創英雄化身 · 台詞為精神意譯的原創契約語句</Text>}
      </View>
      </ScrollView>
    </View>
  );
}

const styles = {
  screen: { flex: 1, minHeight: 0, backgroundColor: COLORS.background, position: 'relative', overflow: 'hidden' },
  textWash: { position: 'absolute', top: '20%', bottom: '15%', left: 0, right: 0 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 18, zIndex: 3 },
  cancel: { color: COLORS.muted, fontSize: 12 },
  systemCode: { color: COLORS.muted, fontFamily: mono, fontSize: 8, letterSpacing: 1 },
  content: { paddingHorizontal: 24, paddingBottom: 28, zIndex: 2 },
  heroCodeRow: { flexDirection: 'row', gap: 10, alignItems: 'center', marginBottom: 8 },
  sigil: { width: 24, height: 24 },
  code: { fontFamily: mono, fontSize: 9, letterSpacing: 2 },
  name: { color: COLORS.text, fontSize: 35, fontWeight: 900, letterSpacing: 1 },
  title: { color: COLORS.muted, fontSize: 12, marginTop: 6 },
  heroStyle: { fontSize: 11, fontWeight: 700, marginTop: 6 },
  traits: { flexDirection: 'row', gap: 8, marginTop: 13 },
  quote: { color: COLORS.text, fontSize: 17, lineHeight: '27px', fontWeight: 700 },
  quoteEn: { fontFamily: mono, fontSize: 11, lineHeight: '18px', marginTop: 6 },
  prompt: { color: COLORS.text, fontSize: 13, textAlign: 'center', marginBottom: 10 },
  ringWrap: { alignItems: 'center', justifyContent: 'center', minHeight: 180, position: 'relative' },
  contractCore: { width: 140, height: 140, borderRadius: 70, borderWidth: 1, borderStyle: 'solid', alignItems: 'center', justifyContent: 'center', transition: 'background-color .3s' },
  ringPercent: { fontFamily: mono, fontSize: 32, fontWeight: 700 },
  ringCaption: { fontFamily: mono, fontSize: 8, letterSpacing: 1.5, marginTop: 6 },
  holdText: { color: COLORS.text, textAlign: 'center', fontSize: 13, marginTop: 2 },
  accessibility: { color: COLORS.muted, fontSize: 10, textDecoration: 'underline' },
  oath: { borderWidth: 1, borderStyle: 'solid', borderRadius: 16, padding: 18, backgroundColor: 'rgba(8,15,28,0.9)', marginBottom: 12 },
  oathLabel: { color: COLORS.gold, fontFamily: mono, letterSpacing: 1.4, fontSize: 9, marginBottom: 12 },
  oathZh: { color: COLORS.text, fontSize: 13, lineHeight: '23px' },
  oathEn: { fontFamily: mono, fontSize: 10, lineHeight: '18px', marginTop: 10 },
  note: { color: COLORS.muted, fontSize: 9, textAlign: 'center', marginTop: 14, lineHeight: '17px' },
} as Record<string, StyleInput>;
