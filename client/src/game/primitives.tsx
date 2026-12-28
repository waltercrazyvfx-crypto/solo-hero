import React from 'react';

/**
 * Lightweight web equivalents of the React Native primitives used by the
 * original mobile build. They keep the same prop names and layout defaults
 * (flex column) so the game screens port over one-to-one.
 */
type Style = any;
export type StyleInput = Style;

const DROP = new Set([
  'shadowColor', 'shadowOpacity', 'shadowRadius', 'shadowOffset', 'elevation',
  'textAlignVertical', 'contentFit', 'contentPosition', 'transition', 'hitSlop',
  'resizeMode', 'shadow', 'textShadow',
]);

function hexAlpha(color: string, alpha: number) {
  const hex = color.replace('#', '');
  const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;
  const n = parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(n)) return color;
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

export function flat(style: StyleInput): React.CSSProperties {
  if (!style) return {};
  if (Array.isArray(style)) {
    return style.reduce((acc, item) => Object.assign(acc, flat(item)), {} as React.CSSProperties);
  }
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(style)) {
    if (value === undefined || value === null) continue;
    if (DROP.has(key)) continue;
    // React Native shorthands that are not valid CSSOM camelCase aliases.
    if (key === 'marginVertical') { out.marginTop = value; out.marginBottom = value; continue; }
    if (key === 'marginHorizontal') { out.marginLeft = value; out.marginRight = value; continue; }
    if (key === 'paddingVertical') { out.paddingTop = value; out.paddingBottom = value; continue; }
    if (key === 'paddingHorizontal') { out.paddingLeft = value; out.paddingRight = value; continue; }
    if (key === 'borderStartColor' || key === 'borderEndColor') continue;
    out[key] = value;
  }
  if (typeof style.shadowColor === 'string') {
    const off = style.shadowOffset ?? { width: 0, height: 4 };
    out.boxShadow = `${off.width}px ${off.height}px ${style.shadowRadius ?? 10}px ${hexAlpha(style.shadowColor, style.shadowOpacity ?? 0.3)}`;
  }
  return out as React.CSSProperties;
}

type CommonProps = {
  style?: StyleInput;
  children?: React.ReactNode;
  pointerEvents?: 'auto' | 'none' | 'box-none' | 'box-only';
  accessibilityLabel?: string;
  accessibilityRole?: string;
  accessibilityState?: { selected?: boolean; checked?: boolean | 'mixed'; disabled?: boolean; expanded?: boolean };
  accessibilityHint?: string;
  accessibilityLiveRegion?: 'polite' | 'assertive' | 'none';
  className?: string;
  id?: string;
};

function a11y(props: CommonProps) {
  const out: Record<string, unknown> = {};
  const roleMap: Record<string, string> = { button: 'button', tab: 'tab', checkbox: 'checkbox', link: 'link', header: 'heading', image: 'img' };
  if (props.accessibilityRole) out.role = (roleMap[props.accessibilityRole] ?? props.accessibilityRole) as React.AriaRole;
  if (props.accessibilityLabel) out['aria-label'] = props.accessibilityLabel;
  const st = props.accessibilityState;
  if (st) {
    if (st.selected !== undefined) out['aria-selected'] = st.selected;
    if (st.checked !== undefined) out['aria-checked'] = st.checked;
    if (st.disabled !== undefined) out['aria-disabled'] = st.disabled;
  }
  if (props.accessibilityLiveRegion && props.accessibilityLiveRegion !== 'none') out['aria-live'] = props.accessibilityLiveRegion;
  if (props.accessibilityHint) out.title = props.accessibilityHint;
  return out;
}

function pointerStyle(pointerEvents?: CommonProps['pointerEvents']) {
  if (!pointerEvents) return undefined;
  if (pointerEvents === 'none') return { pointerEvents: 'none' as const };
  if (pointerEvents === 'box-none') return { pointerEvents: 'none' as const };
  return undefined;
}

export function View({ style, children, pointerEvents, ...rest }: CommonProps & { onClick?: (e: React.MouseEvent) => void }) {
  const { className, id } = rest;
  return (
    <div className={className} id={id} {...a11y(rest)} style={{ display: 'flex', flexDirection: 'column', ...flat(style), ...pointerStyle(pointerEvents) }} onClick={rest.onClick}>
      {children}
    </div>
  );
}

export function Text({ style, children, ...rest }: CommonProps & { numberOfLines?: number; selectable?: boolean }) {
  const css = flat(style);
  if (rest.numberOfLines && rest.numberOfLines > 0) {
    Object.assign(css, { display: '-webkit-box', WebkitLineClamp: rest.numberOfLines, WebkitBoxOrient: 'vertical', overflow: 'hidden' });
  }
  if (rest.selectable) Object.assign(css, { userSelect: 'text' });
  return (
    <span className={rest.className} {...a11y(rest)} style={css}>
      {children}
    </span>
  );
}

export function Pressable({
  style, children, onPress, disabled, onPressIn, onPressOut, onResponderTerminate, ...rest
}: CommonProps & {
  onPress?: () => void;
  disabled?: boolean;
  onPressIn?: () => void;
  onPressOut?: () => void;
  onResponderTerminate?: () => void;
}) {
  const [pressed, setPressed] = React.useState(false);
  const css = flat(typeof style === 'function' ? style({ pressed }) : style);
  const up = () => {
    if (!pressed) return;
    setPressed(false);
    onPressOut?.();
  };
  return (
    <div
      className={rest.className}
      {...a11y({ ...rest, accessibilityState: { disabled, ...rest.accessibilityState } })}
      role={(rest.accessibilityRole ? a11y(rest).role : 'button') as React.AriaRole}
      tabIndex={disabled ? -1 : 0}
      style={{ display: 'flex', flexDirection: 'column', cursor: disabled ? 'default' : 'pointer', userSelect: 'none', WebkitTapHighlightColor: 'transparent', outline: 'none', ...css }}
      onClick={(e) => { e.stopPropagation(); if (disabled) return; onPress?.(); }}
      onKeyDown={(e) => { if (!disabled && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onPress?.(); } }}
      onPointerDown={() => { if (disabled) return; setPressed(true); onPressIn?.(); }}
      onPointerUp={up}
      onPointerLeave={() => { if (pressed) { setPressed(false); onResponderTerminate?.(); } }}
      onPointerCancel={() => { setPressed(false); onResponderTerminate?.(); }}
    >
      {children}
    </div>
  );
}

export function ScrollView({ style, contentContainerStyle, children, refreshControl }: CommonProps & {
  contentContainerStyle?: StyleInput;
  keyboardShouldPersistTaps?: string;
  showsVerticalScrollIndicator?: boolean;
  refreshControl?: React.ReactNode;
}) {
  return (
    <div className="rn-scroll" style={{ flex: 1, minHeight: 0, overflowX: 'hidden', overflowY: 'auto', WebkitOverflowScrolling: 'touch', ...flat(style) }}>
      {refreshControl}
      <div style={{ display: 'flex', flexDirection: 'column', ...flat(contentContainerStyle) }}>{children}</div>
    </div>
  );
}

// React Native-only props that must never reach the DOM.
const INPUT_PROPS = new Set(['onChangeText', 'placeholderTextColor', 'keyboardType', 'autoCapitalize', 'selectionColor', 'secureTextEntry', 'autoComplete', 'returnKeyType', 'onSubmitEditing', 'blurOnSubmit']);
// Native <input> attributes that are safe to forward.
const NATIVE_INPUT_PROPS = new Set([
  'placeholder', 'maxLength', 'autoFocus', 'type', 'min', 'max', 'step', 'inputMode', 'disabled', 'readOnly',
  'required', 'name', 'id', 'title', 'enterKeyHint', 'pattern', 'list', 'spellCheck', 'tabIndex',
  'onFocus', 'onBlur', 'onKeyDown', 'onKeyUp', 'onClick', 'onInput', 'onPaste', 'className',
]);

/** dataLoc / ariaLabel style camelCase keys → data-loc / aria-label DOM attribute names. */
function domAttrName(key: string) {
  const kebab = (s: string) => s.replace(/^[A-Z]/, (c) => c.toLowerCase()).replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  if (/^data[A-Z]/.test(key)) return `data-${kebab(key.slice(4))}`;
  if (/^aria[A-Z]/.test(key)) return `aria-${kebab(key.slice(4))}`;
  return key;
}

/**
 * Keep only props that are valid DOM attributes for an <input>. Unknown props
 * (e.g. editor/tooling helpers such as `dataLoc`) are dropped instead of being
 * spread onto the DOM element, which triggers React unknown-prop warnings.
 */
function pickInputProps(rest: Record<string, unknown>) {
  const extra: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(rest)) {
    if (v === undefined || INPUT_PROPS.has(k)) continue;
    if (k.startsWith('data-') || k.startsWith('aria-') || NATIVE_INPUT_PROPS.has(k)) extra[k] = v;
    else if (/^(data|aria)[A-Z]/.test(k)) extra[domAttrName(k)] = v;
  }
  return extra;
}

export function TextInput({
  style, onChangeText, placeholderTextColor, keyboardType, autoCapitalize, selectionColor, value, ...rest
}: CommonProps & {
  onChangeText?: (text: string) => void;
  placeholderTextColor?: string;
  keyboardType?: string;
  autoCapitalize?: string;
  selectionColor?: string;
  value?: string;
  placeholder?: string;
  maxLength?: number;
  autoFocus?: boolean;
  type?: string;
  min?: number;
  max?: number;
  step?: number;
}) {
  const inputMode = keyboardType === 'number-pad' ? 'numeric' : keyboardType === 'decimal-pad' ? 'decimal' : undefined;
  const extra = pickInputProps(rest as Record<string, unknown>);
  const color = selectionColor;
  return (
    <input
      {...extra}
      value={value}
      placeholder={rest.placeholder}
      maxLength={rest.maxLength}
      autoFocus={rest.autoFocus}
      inputMode={inputMode as React.HTMLAttributes<HTMLInputElement>['inputMode']}
      autoCapitalize={autoCapitalize as string}
      onChange={(e) => onChangeText?.(e.target.value)}
      style={{
        background: 'transparent', border: 'none', outline: 'none', font: 'inherit', color: 'inherit',
        accentColor: color, caretColor: color, minWidth: 0, width: '100%', padding: 0,
        ...(placeholderTextColor ? ({ ['--ph' as string]: placeholderTextColor } as React.CSSProperties) : {}),
        ...flat(style),
      }}
    />
  );
}

export function Image({
  source, style, contentFit = 'cover', contentPosition = 'center', accessibilityLabel, alt,
}: CommonProps & {
  source: string | { uri: string };
  contentFit?: 'cover' | 'contain';
  contentPosition?: 'center' | 'top' | 'bottom';
  transition?: number;
  alt?: string;
}) {
  const uri = typeof source === 'string' ? source : source.uri;
  const pos = contentPosition === 'top' ? '50% 0%' : contentPosition === 'bottom' ? '50% 100%' : '50% 50%';
  return (
    <img
      src={uri}
      alt={alt ?? accessibilityLabel ?? ''}
      draggable={false}
      loading="lazy"
      style={{ objectFit: contentFit, objectPosition: pos, ...flat(style) }}
    />
  );
}

export function LinearGradient({
  colors, locations, start, end, style, children, pointerEvents,
}: CommonProps & {
  colors: string[];
  locations?: number[];
  start?: { x: number; y: number };
  end?: { x: number; y: number };
}) {
  const s = start ?? { x: 0.5, y: 0 };
  const e = end ?? { x: 0.5, y: 1 };
  const angle = (Math.atan2(e.x - s.x, -(e.y - s.y)) * 180) / Math.PI;
  const stops = colors.map((c, i) => {
    const p = locations?.[i] ?? (colors.length === 1 ? 0 : i / (colors.length - 1));
    return `${c} ${Math.round(p * 100)}%`;
  });
  return (
    <div
      style={{
        display: 'flex', flexDirection: 'column',
        backgroundImage: `linear-gradient(${angle}deg, ${stops.join(', ')})`,
        ...flat(style), ...pointerStyle(pointerEvents),
      }}
    >
      {children}
    </div>
  );
}

export const absoluteFill: React.CSSProperties = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 };

export function useReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);
  return reduced;
}
