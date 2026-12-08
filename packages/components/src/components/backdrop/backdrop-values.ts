import { clamp } from '../../base/variants.js';

/** Named stacking layers; each maps to the token `--war-z-<layer>` with the fallback below. */
export const WAR_BACKDROP_LAYERS = {
  base: 0,
  dropdown: 1000,
  sticky: 1100,
  overlay: 1200,
  modal: 1300,
  popover: 1400,
  toast: 1500,
  tooltip: 1600,
} as const;
export type WarBackdropLayer = keyof typeof WAR_BACKDROP_LAYERS;

export const WAR_BACKDROP_TRANSITIONS = [
  'fade',
  'scale',
  'slide',
  'none',
] as const;
export const WAR_BACKDROP_STACKS = ['shared', 'accumulate'] as const;
export const WAR_BACKDROP_CAUSES = [
  'property',
  'method',
  'escape',
  'outside-click',
  'close-button',
  'swipe',
  'hover',
  'route',
] as const;
export const WAR_BACKDROP_SHAPES = ['rect', 'rounded', 'circle'] as const;

export const DEFAULT_OPACITY = 0.5;
export const DEFAULT_DURATION = 200;
export const DEFAULT_EASING = 'ease-out';
export const MAX_BLUR = 40;
export const MAX_DURATION = 5000;
export const MAX_DELAY = 10000;

/** Finite number or `undefined`; accepts numeric strings (attributes). */
export function toNumber(value: unknown): number | undefined {
  if (typeof value === 'string' && value.trim() === '') return undefined;
  if (typeof value !== 'number' && typeof value !== 'string') return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

/** Opacity in 0..1; invalid input falls back to the default, out-of-range values are clamped. */
export function parseOpacity(value: unknown): number {
  const n = toNumber(value);
  return n === undefined ? DEFAULT_OPACITY : clamp(n, 0, 1);
}

/** Non-negative integer milliseconds, clamped to `max`; invalid input becomes `fallback`. */
export function parseMs(value: unknown, fallback: number, max: number): number {
  const n = toNumber(value);
  return n === undefined ? fallback : Math.round(clamp(n, 0, max));
}

/** Blur radius in px (0..MAX_BLUR); invalid input disables the blur. */
export function parseBlur(value: unknown): number {
  const n = toNumber(value);
  return n === undefined ? 0 : clamp(n, 0, MAX_BLUR);
}

/** Integer z-index or `undefined` when the value is not a finite number. */
export function parseZIndex(value: unknown): number | undefined {
  const n = toNumber(value);
  return n === undefined ? undefined : Math.trunc(clamp(n, -1e6, 1e6));
}

const BODY = String.raw`[^;{}<>"'\\]*`;
const COLOR = new RegExp(
  [
    String.raw`^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$`,
    '^[a-z]+$',
    String.raw`^(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix)\(${BODY}(?:\(${BODY}\)${BODY})*\)$`,
    String.raw`^var\(--[\w-]+(?:,[^;{}<>"'\\()]*)?\)$`,
  ].join('|'),
  'i',
);

/** Returns a CSS colour that cannot break out of a declaration, or `undefined`. */
export function parseColor(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  return text && text.length <= 200 && COLOR.test(text) ? text : undefined;
}

const GRADIENT = new RegExp(
  String.raw`^(?:repeating-)?(?:linear|radial|conic)-gradient\(${BODY}(?:\(${BODY}\)${BODY})*\)$`,
  'i',
);
const IMAGE_URL =
  /^(?:https?:\/\/|\/(?!\/)|\.{1,2}\/|data:image\/(?:png|jpe?g|gif|webp|avif);base64,)[^\s"'()\\<>]+$/i;

export type WarBackdropFill =
  { kind: 'gradient'; css: string } | { kind: 'image'; url: string };

/** Accepts a gradient function or a plain image URL; anything else (scripts, other schemes) is rejected. */
export function parseBackground(value: unknown): WarBackdropFill | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (!text || text.length > 4000) return undefined;
  if (GRADIENT.test(text)) return { kind: 'gradient', css: text };
  if (IMAGE_URL.test(text)) return { kind: 'image', url: text };
  return undefined;
}

const BEZIER =
  /^cubic-bezier\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\)$/i;
const KEYWORDS = ['linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out'];

/** Validated CSS easing; invalid input becomes the default. */
export function parseEasing(value: unknown): string {
  if (typeof value !== 'string') return DEFAULT_EASING;
  const text = value.trim().toLowerCase();
  if (KEYWORDS.includes(text)) return text;
  const match = BEZIER.exec(text);
  if (match) {
    const p = match.slice(1).map(Number);
    if (
      p.every(Number.isFinite) &&
      p[0]! >= 0 &&
      p[0]! <= 1 &&
      p[2]! >= 0 &&
      p[2]! <= 1
    )
      return `cubic-bezier(${p.join(', ')})`;
  }
  return DEFAULT_EASING;
}

export interface Hole {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * `clip-path` value that paints everything except the hole (even-odd), so the
 * hole neither dims nor blocks pointer events. Coordinates are relative to the backdrop box.
 */
export function spotlightPath(
  hole: Hole,
  shape: (typeof WAR_BACKDROP_SHAPES)[number],
  radius: number,
): string {
  const r = (n: number) => Math.round(n * 100) / 100;
  const { x, y, width: w, height: h } = hole;
  const big = 100000;
  const outer = `M${-big} ${-big}H${big}V${big}H${-big}Z`;
  if (shape === 'circle') {
    const rx = w / 2;
    const ry = h / 2;
    const cx = x + rx;
    return `path(evenodd, "${outer}M${r(cx - rx)} ${r(y + ry)}a${r(rx)} ${r(ry)} 0 1 0 ${r(w)} 0a${r(rx)} ${r(ry)} 0 1 0 ${r(-w)} 0Z")`;
  }
  const c = shape === 'rounded' ? clamp(radius, 0, Math.min(w, h) / 2) : 0;
  const inner = c
    ? `M${r(x + c)} ${r(y)}H${r(x + w - c)}a${r(c)} ${r(c)} 0 0 1 ${r(c)} ${r(c)}V${r(y + h - c)}a${r(c)} ${r(c)} 0 0 1 ${r(-c)} ${r(c)}H${r(x + c)}a${r(c)} ${r(c)} 0 0 1 ${r(-c)} ${r(-c)}V${r(y + c)}a${r(c)} ${r(c)} 0 0 1 ${r(c)} ${r(-c)}Z`
    : `M${r(x)} ${r(y)}h${r(w)}v${r(h)}h${r(-w)}Z`;
  return `path(evenodd, "${outer}${inner}")`;
}
