import { WAR_TONES, clamp } from '../../base/variants.js';

/** Icon names that are flipped in right-to-left layouts by `mirror="auto"`. Plain data: add or remove names. */
export const WAR_MIRRORED_ICONS: Set<string> = new Set([
  'arrow-left',
  'arrow-right',
  'chevron-left',
  'chevron-right',
  'undo',
  'redo',
  'back',
  'forward',
  'send',
  'reply',
]);

/** Animation presets, played once per state change. */
export const WAR_ICON_ANIMATIONS = [
  'none',
  'spin',
  'bounce',
  'pulse',
  'shake',
] as const;

export const LABEL_POSITIONS = ['end', 'start', 'top', 'bottom'] as const;

export const MIRRORS = ['auto', 'always', 'never'] as const;

export const TYPES = ['button', 'submit', 'reset'] as const;

export const FONT_SHEETS = new WeakMap<object, CSSStyleSheet>();

export const MIN_ICON_PX = 8;

export const MAX_ICON_PX = 128;

export const COLOR =
  /^(#[\da-f]{3,8}|[a-z]{3,30}|(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch)\([\d\s.,%/a-z-]{1,60}\)|var\(--[\w-]{1,60}\))$/i;

/** Parses `icon-size`: a number or `<n>px` (8-128) or `<n>rem|em` (0.5-8). Anything else is `undefined`. @exception default-path */
export function parseIconSize(value: unknown): string | undefined {
  const match = /^\s*(\d+(?:\.\d+)?)\s*(px|rem|em)?\s*$/.exec(
    typeof value === 'number' || typeof value === 'string' ? String(value) : '',
  );
  if (!match) return undefined;
  const n = Number(match[1]);
  if (match[2] === 'rem' || match[2] === 'em')
    return `${clamp(n, 0.5, 8)}${match[2]}`;
  return `${clamp(n, MIN_ICON_PX, MAX_ICON_PX)}px`;
}

/** Validates `color`: a safe CSS colour or a tone name. `currentColor`/`inherit` resolve to `undefined` (inherit). @exception default-path */
export function parseIconColor(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (/^(currentcolor|inherit)$/i.test(text) || !COLOR.test(text))
    return undefined;
  return (WAR_TONES as readonly string[]).includes(text)
    ? `var(--war-color-${text})`
    : text;
}

/** Accepts only gradients and plain colours; URLs, scripts and braces are dropped. @exception default-path */
export function safeBackground(value: unknown): string | undefined {
  const v = typeof value === 'string' ? value.trim() : '';
  if (!v || v.length > 300 || /url\(|expression|[;{}<>\\]|@import/i.test(v))
    return undefined;
  return /^(linear-gradient|radial-gradient|conic-gradient|#|rgb|hsl|var\()/i.test(
    v,
  ) || /^[a-z]+$/i.test(v)
    ? v
    : undefined;
}
