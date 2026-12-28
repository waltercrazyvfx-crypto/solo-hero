import React from 'react';
import { Circle } from './svg';
import { usePlayer } from './player-provider';
import { COLORS, DEFAULT_THEME, getHero, getHeroImage } from '@shared/game/heroes';
import type { HeroId } from '@shared/game/types';
import { Image, LinearGradient, Text, View, Pressable, absoluteFill, useReducedMotion, type StyleInput } from './primitives';

export { useReducedMotion };

export function useTheme() {
  const { state } = usePlayer();
  return state.profile ? getHero(state.heroId).theme : DEFAULT_THEME;
}

export function tapFeedback(strong = false) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try { navigator.vibrate(strong ? 24 : 10); } catch { /* ignore */ }
  }
}
export function successFeedback() {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try { navigator.vibrate([18, 40, 30]); } catch { /* ignore */ }
  }
}

function hexOr(color: string) {
  // Keep 8-digit hex alpha suffixes the RN code uses; they are valid CSS.
  return color;
}

export function PageShell({ children, style }: { children: React.ReactNode; style?: StyleInput }) {
  const theme = useTheme();
  React.useEffect(() => {
    const scroller = document.querySelector('.sh-shell-scroll');
    scroller?.scrollTo?.(0, 0);
    window.scrollTo(0, 0);
  }, []);
  return (
    <View style={{ flex: 1, position: 'relative', minHeight: 0 }}>
      <div className="sh-web-bg" style={{ backgroundImage: `linear-gradient(180deg, ${theme.gradient[0]} 0%, ${theme.gradient[1]} 46%, ${theme.gradient[2]} 100%)` }} />
      <svg pointerEvents="none" style={{ ...absoluteFill, position: 'absolute' } as React.CSSProperties} width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 620 900">
        <defs>
          <linearGradient id="shBgLine" x1="0" x2="1">
            <stop offset="0" stopColor={theme.primary} stopOpacity="0" />
            <stop offset="1" stopColor={theme.primary} stopOpacity="0.14" />
          </linearGradient>
        </defs>
        {[100, 220, 350, 500, 690].map((y) => (
          <line key={y} x1="0" y1={y} x2="620" y2={y + 80} stroke="url(#shBgLine)" strokeWidth="1" />
        ))}
        <circle cx="590" cy="120" r="190" fill="none" stroke={theme.primary} strokeOpacity="0.07" />
        <circle cx="590" cy="120" r="230" fill="none" stroke={theme.primary} strokeOpacity="0.035" />
      </svg>
      <View style={{ flex: 1, minHeight: 0, position: 'relative', zIndex: 1 }}>
        <View style={[{ flex: 1, minHeight: 0, paddingTop: 'max(10px, env(safe-area-inset-top))', paddingBottom: 0 }, style]}>{children}</View>
      </View>
    </View>
  );
}

export function ScreenTitle({ kicker, title, subtitle }: { kicker: string; title: string; subtitle?: string }) {
  const theme = useTheme();
  return (
    <View style={styles.titleBlock}>
      <Text style={[styles.kicker, { color: theme.primary }]}>{kicker}</Text>
      <Text style={styles.pageTitle}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

export function Panel({ children, style, glow = false }: { children: React.ReactNode; style?: StyleInput; glow?: boolean }) {
  const theme = useTheme();
  return (
    <View style={[styles.panel, { backgroundColor: glow ? theme.soft : 'rgba(9,18,32,0.88)', borderColor: glow ? `${theme.primary}50` : COLORS.line }, style]}>{children}</View>
  );
}

export function PrimaryButton({ title, onPress, disabled = false, secondary = false, style, icon }: { title: string; onPress: () => void; disabled?: boolean; secondary?: boolean; style?: StyleInput; icon?: React.ReactNode }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => { tapFeedback(); onPress(); }}
      style={({ pressed }: { pressed: boolean }) => [styles.button, { backgroundColor: disabled ? COLORS.line : secondary ? 'transparent' : theme.primary, borderColor: secondary ? `${theme.primary}AA` : theme.primary, opacity: pressed ? 0.72 : 1, boxShadow: disabled ? 'none' : `0 0 24px ${theme.glow}` }, style]}
    >
      {icon && <View style={{ marginRight: 8, display: 'flex' }}>{icon}</View>}
      <Text style={[styles.buttonText, { color: secondary ? theme.primary : COLORS.background }]}>{title}</Text>
    </Pressable>
  );
}

export function GhostButton({ title, onPress, style, disabled }: { title: string; onPress: () => void; style?: StyleInput; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={() => { tapFeedback(); onPress(); }} style={({ pressed }: { pressed: boolean }) => [styles.ghost, { opacity: pressed ? 0.65 : 1, borderColor: COLORS.line }, style]}>
      <Text style={styles.ghostText}>{title}</Text>
    </Pressable>
  );
}

export function ProgressBar({ value, color, height = 5 }: { value: number; color?: string; height?: number }) {
  const theme = useTheme();
  const pct = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0)) * 100;
  return (
    <View style={[styles.progressTrack, { height }]}>
      <div className="sh-progress-fill" style={{ width: `${pct}%`, backgroundColor: hexOr(color ?? theme.primary), height, boxShadow: `0 0 10px ${theme.glow}` }} />
    </View>
  );
}

export function Tag({ label, active = false }: { label: string; active?: boolean }) {
  const theme = useTheme();
  return (
    <View style={[styles.tag, { borderColor: active ? `${theme.primary}88` : COLORS.line, backgroundColor: active ? `${theme.primary}15` : 'transparent' }]}>
      <Text style={[styles.tagText, { color: active ? theme.primary : COLORS.muted }]}>{label}</Text>
    </View>
  );
}

export function SectionLabel({ title, right }: { title: string; right?: React.ReactNode }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {right}
    </View>
  );
}

export function DataRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <View style={styles.dataRow}>
      <Text style={styles.dataLabel}>{label}</Text>
      <Text style={styles.dataValue}>{value}</Text>
    </View>
  );
}

export function HeroImage({ heroId, style, contained = false, position = 'center' }: { heroId: HeroId; style?: StyleInput; contained?: boolean; position?: 'center' | 'top' }) {
  const hero = getHero(heroId);
  return (
    <Image
      source={getHeroImage(hero.id)}
      contentFit={contained ? 'contain' : 'cover'}
      contentPosition={position}
      style={[{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }, style]}
      accessibilityLabel={`${hero.name}原創英雄插畫`}
    />
  );
}

export function ScanOverlay() {
  const theme = useTheme();
  return (
    <View pointerEvents="none" style={{ ...absoluteFill }}>
      <LinearGradient colors={['transparent', `${theme.primary}12`, 'transparent']} style={styles.scanBand} />
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} style={{ position: 'absolute', left: 0, right: 0, top: `${index * 18}%`, height: 1, backgroundColor: `${theme.primary}12` }} />
      ))}
    </View>
  );
}

export function RingProgress({ progress, size = 190, color, children }: { progress: number; size?: number; color?: string; children?: React.ReactNode }) {
  const theme = useTheme();
  const stroke = color ?? theme.primary;
  const r = (size - 16) / 2;
  const c = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <svg width={size} height={size} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={`${stroke}24`} strokeWidth={3} fill="none" />
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={stroke} strokeWidth={4} fill="none" strokeDasharray={`${c} ${c}`} strokeDashoffset={c * (1 - progress)} strokeLinecap="round" />
        </g>
      </svg>
      {children}
    </View>
  );
}

export function FadeIn({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: StyleInput }) {
  return <div className="sh-fadein" style={{ display: 'flex', flexDirection: 'column', animationDelay: `${delay}ms`, ...(style ?? {}) }}>{children}</div>;
}

export function PulseGlow({ children, style }: { children: React.ReactNode; style?: StyleInput }) {
  return <div className="sh-pulse" style={{ display: 'flex', flexDirection: 'column', ...(style ?? {}) }}>{children}</div>;
}

export function Spinning({ children, duration = 24000, style, reverse = false }: { children: React.ReactNode; duration?: number; style?: StyleInput; reverse?: boolean }) {
  return (
    <div className="sh-spin" style={{ display: 'flex', flexDirection: 'column', animationDuration: `${duration}ms`, animationDirection: reverse ? 'reverse' : 'normal', ...(style ?? {}) }}>
      {children}
    </div>
  );
}

export const styles = {
  titleBlock: { gap: 8, marginBottom: 24 },
  kicker: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', letterSpacing: 3, fontSize: 10, fontWeight: 700 },
  pageTitle: { color: COLORS.text, fontSize: 28, lineHeight: 1.3, fontWeight: 800, letterSpacing: 1 },
  subtitle: { color: COLORS.muted, fontSize: 13, lineHeight: '21px' },
  panel: { borderRadius: 20, borderWidth: 1, borderStyle: 'solid', padding: 18, overflow: 'hidden' },
  button: { minHeight: 52, borderRadius: 14, borderWidth: 1, borderStyle: 'solid', paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', transition: 'opacity .18s, transform .18s' },
  buttonText: { fontSize: 14, fontWeight: 800, letterSpacing: 0.8 },
  ghost: { minHeight: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderStyle: 'solid', borderRadius: 12 },
  ghostText: { color: COLORS.muted, fontSize: 13 },
  progressTrack: { backgroundColor: '#263346', overflow: 'hidden', borderRadius: 10, width: '100%' },
  tag: { borderWidth: 1, borderStyle: 'solid', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6, alignSelf: 'flex-start' },
  tagText: { fontSize: 10, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', letterSpacing: 0.5, whiteSpace: 'nowrap' },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 10 },
  sectionTitle: { color: COLORS.text, fontWeight: 800, fontSize: 16 },
  dataRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 7 },
  dataLabel: { color: COLORS.muted, fontSize: 12 },
  dataValue: { color: COLORS.text, fontSize: 12, fontWeight: 600, textAlign: 'right', flex: 1 },
  scanBand: { position: 'absolute', height: '24%', top: '35%', left: 0, right: 0 },
} as const;
