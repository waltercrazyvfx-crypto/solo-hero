import React from 'react';
import { Circle } from './svg';
import { usePlayer } from './player-provider';
import { COLORS, DEFAULT_THEME, getHero, getHeroImage } from '@shared/game/heroes';
import type { HeroId } from '@shared/game/types';
import { Image, LinearGradient, Pressable, Text, View, absoluteFill, useReducedMotion, type StyleInput } from './primitives';

export { useReducedMotion };

const MONO = '"SF Mono", ui-monospace, SFMono-Regular, Menlo, "Roboto Mono", monospace';
export const AMBER = '#FFB627';
export const MAGENTA = '#FF2E88';
export const CYAN = '#7AF5FF';
export const INK = '#06060A';
export const EDGE = '#34343F';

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

const CUT = 'polygon(var(--sh-cut, 14px) 0, 100% 0, 100% calc(100% - var(--sh-cut, 14px)), calc(100% - var(--sh-cut, 14px)) 100%, 0 100%, 0 var(--sh-cut, 14px))';

/* ------------------------------------------------------------------ shell */

export function PageShell({ children, style }: { children: React.ReactNode; style?: StyleInput }) {
  const theme = useTheme();
  return (
    <View className="sh-page-shell" style={{ flex: 1, position: 'relative', minHeight: 0, backgroundColor: INK, ['--sh-hero' as string]: theme.primary, ['--sh-hero-soft' as string]: theme.soft }}>
      <div className="sh-web-bg" style={{ backgroundImage: `radial-gradient(ellipse at 78% 12%, ${theme.primary}24 0%, transparent 52%), radial-gradient(ellipse at 8% 74%, ${MAGENTA}12 0%, transparent 48%), linear-gradient(155deg, ${theme.gradient[0]} 0%, ${theme.gradient[1]} 62%, #05070c 100%)` }} />
      <div className="sh-eva-bg" aria-hidden="true">
        <div className="sh-eva-slab sh-eva-slab-a" />
        <div className="sh-eva-slab sh-eva-slab-b" />
        <div className="sh-eva-slab sh-eva-slab-c" />
        <div className="sh-eva-grid" style={{ opacity: 0.8 }} />
        <div className="sh-eva-halftone" />
        <div className="sh-eva-vig" />
        <div className="sh-eva-sweep" />
        <div className="sh-eva-scan" />
      </div>
      <View style={{ flex: 1, minHeight: 0, position: 'relative', zIndex: 1, ...(style as object) }}>{children}</View>
    </View>
  );
}

export function HudBar({ code, page, right }: { code: string; page?: string; right?: React.ReactNode }) {
  const theme = useTheme();
  return (
    <div className="sh-hudbar" style={{ ['--hud' as string]: theme.primary }}>
      <b><span className="sh-hud-mark" aria-hidden="true" />SH</b>
      <span>/ {code}</span>
      {right}
      <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
        {page && <span className="sh-hud-page">{page}</span>}
        <span className="sh-hud-sig" aria-hidden="true"><i style={{ height: 6 }} /><i /><i /></span>
      </span>
    </div>
  );
}

export function TitleBand({ title, sub, accent = AMBER, vertical }: { title: string; sub?: string; accent?: string; vertical?: string }) {
  return (
    <>
      <div className="sh-bigtile sh-glitch on sh-title-command" style={{ ['--ttl' as string]: accent }} aria-hidden="false">
        <div className="sh-title-ghost" aria-hidden="true">{title}</div>
        <div className="sh-bigtile-bar" />
        <div className="sh-title-content">
          <div className="sh-title-bracket" aria-hidden="true"><i /><i /></div>
          <div className="sh-bigtile-text" data-t={title}>{title}</div>
          {sub && <div className="sh-bigtile-sub">{sub}</div>}
        </div>
      </div>
      {vertical && <span className="sh-vert" style={{ ['--v' as string]: accent }} aria-hidden="true">{vertical}</span>}
    </>
  );
}

/** Fixed page: HUD bar → big title → flexible body → docked controls (tab bar sits below the dock). */
export function PageFrame({
  code, page, title, sub, vertical, accent, dock, children, right, noTabBar = false, back,
}: {
  code: string; page?: string; title: string; sub?: string; vertical?: string; accent?: string;
  dock?: React.ReactNode; children: React.ReactNode; right?: React.ReactNode; noTabBar?: boolean; back?: React.ReactNode;
}) {
  const theme = useTheme();
  return (
    <PageShell>
      <div className="sh-page sh-command-page">
        <div className="sh-command-corners" aria-hidden="true"><i /><i /><i /><i /></div>
        <HudBar code={code} page={page} right={<>{back}{right}</>} />
        <TitleBand title={title} sub={sub} accent={accent ?? theme.primary} vertical={vertical} />
        <div className="sh-page-body sh-command-body" style={{ marginTop: 10 }}>{children}</div>
        {dock && (
          <div className="sh-dock sh-command-dock" style={{ ['--dock-accent' as string]: theme.primary, ...(noTabBar ? { marginBottom: 'max(10px, env(safe-area-inset-bottom))' } : null) }}>{dock}</div>
        )}
      </div>
    </PageShell>
  );
}

/* -------------------------------------------------------------- surfaces */

export function CutPanel({
  children, style, fill = 'rgba(12,12,17,0.92)', line = 'rgba(72,72,86,0.9)', glow = false, className, bracket,
}: {
  children: React.ReactNode; style?: StyleInput; fill?: string; line?: string; glow?: boolean; className?: string; bracket?: string;
}) {
  return (
    <div className={`sh-cut ${className ?? ''}`} style={{ display: 'flex', flexDirection: 'column', padding: 1, clipPath: CUT, background: line, minHeight: 0, ...(style as object) }}>
      <div className="sh-cut-inner sh-eva-surface" style={{ clipPath: CUT, background: fill, boxShadow: glow ? 'inset 0 0 40px rgba(122,245,255,0.06)' : undefined, minHeight: 0 }}>
        {bracket && <span className="sh-brackets" style={{ color: bracket }} aria-hidden="true"><i /><i /><i /><i /></span>}
        {children}
      </div>
    </div>
  );
}

export function Panel({ children, style, glow = false, bracket = true }: { children: React.ReactNode; style?: StyleInput; glow?: boolean; bracket?: boolean }) {
  const theme = useTheme();
  return (
    <CutPanel glow={glow} bracket={bracket ? (glow ? theme.primary : '#5a5a6a') : undefined} line={glow ? `${theme.primary}99` : 'rgba(64,64,78,0.9)'} style={style}>
      {children}
    </CutPanel>
  );
}

export function ScreenTitle({ kicker, title, subtitle }: { kicker: string; title: string; subtitle?: string }) {
  const theme = useTheme();
  return (
    <View style={{ gap: 4, marginBottom: 12 }}>
      <Text style={[styles.kicker, { color: theme.primary }]}>{kicker}</Text>
      <Text style={styles.pageTitle}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

/** `[ 01 ] 標題 ———— CODE` section header. */
export function SectionLabel({ title, right, index, code, accent = AMBER }: { title: string; right?: React.ReactNode; index?: string; code?: string; accent?: string }) {
  return (
    <div className="sh-sec" style={{ ['--sec' as string]: accent }}>
      {index && <span className="sh-sec-chip">{index}</span>}
      <span className="sh-sec-title">{title}</span>
      {code && <span className="sh-sec-code">{code}</span>}
      <span className="sh-sec-line" />
      {right}
    </div>
  );
}

/* --------------------------------------------------------------- buttons */

export function PrimaryButton({ title, onPress, disabled = false, secondary = false, style, icon, sub }: { title: string; onPress: () => void; disabled?: boolean; secondary?: boolean; style?: StyleInput; icon?: React.ReactNode; sub?: string }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => { tapFeedback(); onPress(); }}
      className={secondary ? 'sh-btn sh-btn-ghost sh-command-button' : 'sh-btn sh-command-button'}
      style={({ pressed }: { pressed: boolean }) => [styles.button, {
        backgroundColor: disabled ? '#1b1b22' : secondary ? 'rgba(255,255,255,0.02)' : theme.primary,
        border: secondary ? `1px solid ${theme.primary}88` : 'none',
        opacity: pressed ? 0.72 : 1,
        transform: pressed ? 'translateY(1px)' : 'none',
        boxShadow: disabled ? 'none' : `0 0 32px ${theme.glow}, inset 0 2px 0 rgba(255,255,255,0.28), inset 0 -3px 0 rgba(0,0,0,0.22)`,
        filter: disabled ? 'saturate(0)' : 'none',
        ...(style as object),
      }]}
    >
      <span className="sh-btn-rail" aria-hidden="true" />
      {icon && <View style={{ marginRight: 8, display: 'flex' }}>{icon}</View>}
      <View style={{ alignItems: 'center', gap: 2 }}>
        <Text className="sh-button-text" style={[styles.buttonText, { color: disabled ? '#6b6b78' : secondary ? theme.primary : INK }]}>{title}</Text>
        {sub && <Text style={{ fontFamily: MONO, fontSize: 8, letterSpacing: 1.4, color: secondary ? theme.primary : 'rgba(6,6,10,0.7)' }}>{sub}</Text>}
      </View>
    </Pressable>
  );
}

export function GhostButton({ title, onPress, style, disabled }: { title: string; onPress: () => void; style?: StyleInput; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={() => { tapFeedback(); onPress(); }} className="sh-btn sh-btn-ghost sh-command-button" style={({ pressed }: { pressed: boolean }) => [styles.ghost, { opacity: pressed ? 0.65 : 1, border: `1px solid ${EDGE}`, ...(style as object) }]}>
      <Text style={styles.ghostText}>{title}</Text>
    </Pressable>
  );
}

/* ---------------------------------------------------------------- meters */

export function ProgressBar({ value, color, height = 6 }: { value: number; color?: string; height?: number }) {
  const theme = useTheme();
  const pct = Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0)) * 100;
  const fill = color ?? theme.primary;
  return (
    <div className="sh-meter" style={{ ['--meter' as string]: fill, position: 'relative', width: '100%', height, background: '#1d1d25', clipPath: 'polygon(0 0, 100% 0, 100% 100%, 4px 100%, 0 calc(100% - 3px))', overflow: 'hidden', border: '1px solid #2b2b35' }}>
      <div className="sh-progress-fill" style={{ width: `${pct}%`, backgroundColor: fill, height: '100%', boxShadow: `0 0 10px ${fill}` }} />
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, transparent 0 9px, rgba(0,0,0,0.55) 9px 11px)', pointerEvents: 'none' }} />
    </div>
  );
}

export function Tag({ label, active = false }: { label: string; active?: boolean }) {
  const theme = useTheme();
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', padding: '3px 7px', fontFamily: MONO, fontSize: 9, letterSpacing: 1, whiteSpace: 'nowrap',
      color: active ? INK : '#9a9aa8', background: active ? theme.primary : 'transparent', border: `1px solid ${active ? theme.primary : '#3a3a46'}`,
      clipPath: 'polygon(0 0, calc(100% - 6px) 0, 100% 6px, 100% 100%, 0 100%)',
    }}>{label}</span>
  );
}

export function DataRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <View style={styles.dataRow}>
      <Text style={styles.dataLabel}>{label}</Text>
      <View style={{ flex: 1, borderBottom: '1px dotted #33333d', marginBottom: 4 }} />
      <Text style={styles.dataValue}>{value}</Text>
    </View>
  );
}

/** Set progress readout: one square per set, current set pulsing. */
export function SetPips({ sets, done, color, size = 26, showIndex = true }: { sets: number; done: number; color?: string; size?: number; showIndex?: boolean }) {
  const theme = useTheme();
  const pip = color ?? theme.primary;
  return (
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', ['--pip' as string]: pip }}>
      {Array.from({ length: sets }).map((_, i) => {
        const state = i < done ? 'done' : i === done ? 'next' : '';
        return (
          <div key={i} className={`sh-pip ${state}`} style={{ width: size, height: size, maxWidth: size, maxHeight: size }} aria-label={`第 ${i + 1} 組${i < done ? '已完成' : '未完成'}`}>
            <span>{showIndex ? String(i + 1).padStart(2, '0') : ''}</span>
          </div>
        );
      })}
    </div>
  );
}

export function StatStrip({ items }: { items: { k: string; v: React.ReactNode; color?: string }[] }) {
  return (
    <div className="sh-stats sh-telemetry-strip">
      {items.map((item) => (
        <div className="sh-stat" key={item.k} style={{ ['--telemetry' as string]: item.color }}>
          <span className="sh-stat-k">{item.k}</span>
          <span className="sh-stat-v" style={{ color: item.color }}>{item.v}</span>
        </div>
      ))}
    </div>
  );
}

export function SegControl<T extends string>({ value, options, onChange, accent = AMBER }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; accent?: string }) {
  return (
    <div className="sh-seg sh-command-seg" style={{ ['--seg' as string]: accent }} role="tablist">
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={o.value === value} className={o.value === value ? 'on' : ''} onClick={() => { tapFeedback(); onChange(o.value); }}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function AlertStrip({ children, color = MAGENTA, onClick, dismiss }: { children: React.ReactNode; color?: string; onClick?: () => void; dismiss?: () => void }) {
  return (
    <div className="sh-alert" style={{ ['--al' as string]: color }} onClick={onClick} role={onClick ? 'button' : undefined}>
      {children}
      {dismiss && (
        <button type="button" aria-label="關閉通知" onClick={(e) => { e.stopPropagation(); dismiss(); }}
          style={{ flexShrink: 0, width: 24, height: 24, border: '1px solid #3a3a46', background: 'transparent', color: '#9a9aa8', font: `700 12px ${MONO}`, cursor: 'pointer' }}>✕</button>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- artwork */

export function HeroImage({ heroId, style, contained = false, position = 'center' }: { heroId: HeroId; style?: StyleInput; contained?: boolean; position?: 'center' | 'top' }) {
  const hero = getHero(heroId);
  return (
    <Image
      source={getHeroImage(hero.id)}
      contentFit={contained ? 'contain' : 'cover'}
      contentPosition={position}
      style={[{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }, style]}
      accessibilityLabel={`${hero.name}英雄插畫`}
    />
  );
}

export function ScanOverlay() {
  const theme = useTheme();
  return (
    <View pointerEvents="none" style={{ ...absoluteFill }}>
      <LinearGradient colors={['transparent', `${theme.primary}14`, 'transparent']} style={styles.scanBand} />
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} style={{ position: 'absolute', left: 0, right: 0, top: `${index * 13}%`, height: 1, backgroundColor: `${theme.primary}14` }} />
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
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={stroke} strokeWidth={4} fill="none" strokeDasharray={`${c} ${c}`} strokeDashoffset={c * (1 - progress)} strokeLinecap="butt" />
        </g>
      </svg>
      {children}
    </View>
  );
}

export function FadeIn({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: StyleInput }) {
  return <div className="sh-fadein" style={{ display: 'flex', flexDirection: 'column', minHeight: 0, animationDelay: `${delay}ms`, ...(style ?? {}) }}>{children}</div>;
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
  kicker: { fontFamily: MONO, letterSpacing: 3, fontSize: 10, fontWeight: 700 },
  pageTitle: { color: COLORS.text, fontSize: 28, lineHeight: 1.3, fontWeight: 900, letterSpacing: 2 },
  subtitle: { color: COLORS.muted, fontSize: 13, lineHeight: '21px' },
  button: { minHeight: 50, paddingLeft: 22, paddingRight: 22, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', transition: 'opacity .18s, transform .18s' },
  buttonText: { fontSize: 15, fontWeight: 900, letterSpacing: 2 },
  ghost: { minHeight: 40, alignItems: 'center', justifyContent: 'center' },
  ghostText: { color: '#b8b8c4', fontSize: 13, letterSpacing: 1 },
  dataRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, paddingVertical: 5 },
  dataLabel: { color: COLORS.muted, fontSize: 11 },
  dataValue: { color: COLORS.text, fontSize: 12, fontWeight: 700, fontFamily: MONO, textAlign: 'right' },
  scanBand: { position: 'absolute', height: '24%', top: '35%', left: 0, right: 0 },
} as const;

/** Small “‹ 返回” control for the HUD bar on pages without the tab bar. */
export function HudBack({ onClick, label = '返回' }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="sh-hud-back"
      style={{ marginLeft: 8, padding: '2px 7px', border: '1px solid #3a3a46', background: 'rgba(255,255,255,0.03)', color: '#d8d8e0', font: '700 10px/1.2 ' + MONO, letterSpacing: 1, cursor: 'pointer' }}>
      ‹ {label}
    </button>
  );
}
