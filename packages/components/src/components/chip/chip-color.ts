/** Result of validating and analysing a custom colour or gradient for `war-chip`. */
export interface WarChipColorAnalysis {
  /** Validated CSS colour or gradient string. */
  readonly value: string;
  /** Whether the value is a solid colour, a CSS gradient, or a CSS custom property. */
  readonly kind: 'solid' | 'gradient' | 'token';
  /** Suggested readable foreground tone (`light` or `dark`) when statically measurable. */
  readonly foregroundTone?: 'light' | 'dark';
  /** Minimum WCAG 2.1 contrast ratio against `foregroundTone` (worst stop for gradients). */
  readonly contrastRatio?: number;
  /** True when `contrastRatio` meets WCAG 2.2 AA normal text (>= 4.5). */
  readonly passesAA?: boolean;
  /** True when contrast is statically measurable and falls below 4.5:1. */
  readonly lowContrast: boolean;
}

type Rgb = readonly [number, number, number];

const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const VAR_COLOR = /^var\(--[\w-]+(?:\s*,\s*[^;{}<>"'\\()]+)?\)$/;
const FUNC_COLOR =
  /^(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix)\([^;{}<>"'\\]*(?:\([^;{}<>"'\\]*\)[^;{}<>"'\\]*)*\)$/i;
const GRADIENT_COLOR =
  /^(?:repeating-)?(?:linear|radial|conic)-gradient\([^;{}<>"'\\]*(?:\([^;{}<>"'\\]*\)[^;{}<>"'\\]*)*\)$/i;
const UNSAFE_CSS = /url\s*\(|expression\s*\(|javascript:|@import|[;{}<>"'\\]/i;

function hasBalancedParens(text: string): boolean {
  let depth = 0;
  for (const ch of text) {
    if (ch === '(') depth += 1;
    else if (ch === ')') {
      depth -= 1;
      if (depth < 0) return false;
    }
  }
  return depth === 0;
}

function parseHexRgb(text: string): Rgb | undefined {
  if (!HEX_COLOR.test(text)) return undefined;
  const raw = text.slice(1);
  if (raw.length === 3 || raw.length === 4) {
    return [
      parseInt(raw[0]! + raw[0]!, 16),
      parseInt(raw[1]! + raw[1]!, 16),
      parseInt(raw[2]! + raw[2]!, 16),
    ];
  }
  return [
    parseInt(raw.slice(0, 2), 16),
    parseInt(raw.slice(2, 4), 16),
    parseInt(raw.slice(4, 6), 16),
  ];
}

function parseRgbFunction(text: string): Rgb | undefined {
  const match =
    /^rgba?\(\s*([\d.]+%?)\s*[,\s]\s*([\d.]+%?)\s*[,\s]\s*([\d.]+%?)(?:\s*[,/]\s*[\d.]+%?)?\s*\)$/i.exec(
      text,
    );
  if (!match) return undefined;
  const channel = (raw: string): number => {
    const n = parseFloat(raw);
    const scaled = raw.endsWith('%') ? (n / 100) * 255 : n;
    return Math.max(0, Math.min(255, Math.round(scaled)));
  };
  return [channel(match[1]!), channel(match[2]!), channel(match[3]!)];
}

function parseHslFunction(text: string): Rgb | undefined {
  const match =
    /^hsla?\(\s*(-?[\d.]+)(?:deg)?\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%(?:\s*[,/]\s*[\d.]+%?)?\s*\)$/i.exec(
      text,
    );
  if (!match) return undefined;
  const h = (((parseFloat(match[1]!) % 360) + 360) % 360) / 360;
  const s = Math.max(0, Math.min(1, parseFloat(match[2]!) / 100));
  const l = Math.max(0, Math.min(1, parseFloat(match[3]!) / 100));
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hue2rgb = (t: number): number => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return [
    Math.round(hue2rgb(h + 1 / 3) * 255),
    Math.round(hue2rgb(h) * 255),
    Math.round(hue2rgb(h - 1 / 3) * 255),
  ];
}

/** Parses a single solid CSS colour (`#hex`, `rgb()`, `hsl()`) to an sRGB triple. */
export function parseSolidRgb(text: string): Rgb | undefined {
  const trimmed = text.trim();
  return (
    parseHexRgb(trimmed) ??
    parseRgbFunction(trimmed) ??
    parseHslFunction(trimmed)
  );
}

/** WCAG 2.1 relative luminance for an sRGB triple. */
export function relativeLuminance([r, g, b]: Rgb): number {
  const linear = (channel: number): number => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** WCAG 2.1 contrast ratio between two sRGB colours (1..21). */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const l1 = relativeLuminance(a);
  const l2 = relativeLuminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

function chooseForegroundTone(stops: readonly Rgb[]): {
  foregroundTone: 'light' | 'dark';
  ratio: number;
} {
  const lightRef: Rgb = [255, 255, 255];
  const darkRef: Rgb = [0, 0, 0];
  let minLight = Infinity;
  let minDark = Infinity;
  for (const stop of stops) {
    minLight = Math.min(minLight, contrastRatio(stop, lightRef));
    minDark = Math.min(minDark, contrastRatio(stop, darkRef));
  }
  return minLight >= minDark
    ? { foregroundTone: 'light', ratio: minLight }
    : { foregroundTone: 'dark', ratio: minDark };
}

function extractGradientStops(gradient: string): Rgb[] {
  const open = gradient.indexOf('(');
  const body = gradient.slice(open + 1, -1);
  const stops: Rgb[] = [];
  const tokenPattern =
    /#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\b|(?:rgba?|hsla?)\([^)]*\)/gi;
  let match: RegExpExecArray | null;
  while ((match = tokenPattern.exec(body)) !== null) {
    const rgb = parseSolidRgb(match[0]);
    if (rgb) stops.push(rgb);
  }
  return stops;
}

/**
 * Validates a custom colour or CSS gradient for `war-chip` and computes WCAG
 * contrast against light and dark reference foregrounds.
 * Unsafe or malformed inputs return `undefined`.
 */
export function parseChipColor(
  value: unknown,
): WarChipColorAnalysis | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (!text || text.length > 400) return undefined;
  if (UNSAFE_CSS.test(text) || !hasBalancedParens(text)) return undefined;

  if (VAR_COLOR.test(text)) {
    return { value: text, kind: 'token', lowContrast: false };
  }

  if (GRADIENT_COLOR.test(text)) {
    const open = text.indexOf('(');
    const inner = text.slice(open + 1, -1).trim();
    if (!inner.includes(',')) return undefined;
    const stops = extractGradientStops(text);
    if (stops.length === 0) {
      return { value: text, kind: 'gradient', lowContrast: false };
    }
    const { foregroundTone, ratio } = chooseForegroundTone(stops);
    return {
      value: text,
      kind: 'gradient',
      foregroundTone,
      contrastRatio: ratio,
      passesAA: ratio >= 4.5,
      lowContrast: ratio < 4.5,
    };
  }

  if (HEX_COLOR.test(text) || FUNC_COLOR.test(text)) {
    const rgb = parseSolidRgb(text);
    if (!rgb) {
      return { value: text, kind: 'solid', lowContrast: false };
    }
    const { foregroundTone, ratio } = chooseForegroundTone([rgb]);
    return {
      value: text,
      kind: 'solid',
      foregroundTone,
      contrastRatio: ratio,
      passesAA: ratio >= 4.5,
      lowContrast: ratio < 4.5,
    };
  }

  return undefined;
}
