import { clamp } from '../../base/variants.js';
import { MIN_CUSTOM_SIZE, MAX_CUSTOM_SIZE, UNSAFE_CSS } from './badge-constants.js';

/** True when the runtime `CSS.supports` can tell valid colours from invalid ones. */
export function hasReliableSupports(): boolean {
  try {
    return (
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('color', 'currentcolor') &&
      !CSS.supports('color', 'not-a-colour')
    );
  } catch {
    return false;
  }
}

/**
 * True for a single CSS colour (hex, functional notation or, when the browser
 * can verify it, a named colour). Anything that could carry other CSS is rejected.
 */
export function isValidColor(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const text = value.trim();
  if (!text || text.length > 100 || UNSAFE_CSS.test(text)) return false;
  if (/^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(text)) return true;
  const supported = hasReliableSupports();
  if (
    /^(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color)\([\d\s.,%/a-z+-]+\)$/i.test(
      text,
    )
  )
    return supported ? CSS.supports('color', text) : true;
  return /^[a-z]+$/i.test(text) && supported && CSS.supports('color', text);
}

/** True for a linear, radial or conic gradient made only of safe colour stops. */
export function isValidGradient(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const text = value.trim();
  if (!text || text.length > 300 || UNSAFE_CSS.test(text)) return false;
  if (!/^(?:repeating-)?(?:linear|radial|conic)-gradient\(.+\)$/is.test(text))
    return false;
  let depth = 0;
  for (const char of text) {
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if (depth < 0) return false;
  }
  if (depth !== 0) return false;
  return hasReliableSupports() ? CSS.supports('background-image', text) : true;
}

/** Parses `#rgb`, `#rrggbb` (alpha ignored) and `rgb()`/`rgba()` into 0-255 channels. */
export function parseRgb(value: string): [number, number, number] | undefined {
  const text = value.trim();
  const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(text)?.[1];
  if (hex) {
    const full = hex.length <= 4 ? [...hex].map((c) => c + c).join('') : hex;
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [
      number,
      number,
      number,
    ];
  }
  const fn = /^rgba?\(([^)]+)\)$/i.exec(text)?.[1];
  if (!fn) return undefined;
  const parts = fn
    .split(/[\s,/]+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((part) =>
      part.endsWith('%') ? (parseFloat(part) / 100) * 255 : parseFloat(part),
    );
  return parts.length === 3 && parts.every((n) => Number.isFinite(n))
    ? (parts.map((n) => clamp(n, 0, 255)) as [number, number, number])
    : undefined;
}

/** Computes the relative luminance of a colour from its 0-255 channels. */
export function computeLuminance([r, g, b]: [number, number, number]): number {
  const [lr, lg, lb] = [r, g, b].map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

/** WCAG contrast ratio of two parseable colours, or undefined when either cannot be parsed. */
export function computeContrastRatio(a: string, b: string): number | undefined {
  const first = parseRgb(a);
  const second = parseRgb(b);
  if (!first || !second) return undefined;
  const [high, low] = [computeLuminance(first), computeLuminance(second)].sort(
    (x, y) => y - x,
  ) as [number, number];
  return (high + 0.05) / (low + 0.05);
}

/** Splits a gradient value into its colour stops. */
export function parseColorStops(value: string): string[] {
  return value.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)/gi) ?? [];
}

/** Parses a custom badge size in pixels, or undefined when out of range. */
export function parseCustomSize(value: unknown): number | undefined {
  const text = typeof value === 'number' ? String(value) : value;
  if (typeof text !== 'string') return undefined;
  const match = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/.exec(text);
  if (!match) return undefined;
  return clamp(Number(match[1]), MIN_CUSTOM_SIZE, MAX_CUSTOM_SIZE);
}
