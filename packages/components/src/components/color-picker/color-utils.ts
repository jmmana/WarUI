import {
  normalize,
  parseColor as parseStrict,
  serializeColor,
  type WarColorPickerColor,
} from './color.js';
import { namedHex } from './named-colors.js';
import {
  fromPolar,
  fromRgbUnit,
  rgbUnit,
  srgbToLab,
  srgbToOklab,
  toPolar,
  oklabToSrgb,
  labToSrgb,
  hwbFromColor,
  colorFromHwb,
  type Vec3,
} from './spaces.js';
import { gamutMapRgb } from './gamut.js';

/**
 * Standalone color utilities: no DOM, no UI imports. Safe to import in Node
 * and tree-shakable per function.
 */
export type ColorFormat =
  'hex' | 'rgb' | 'hsl' | 'hsv' | 'hwb' | 'lab' | 'oklab' | 'oklch';
export interface RgbColor {
  r: number;
  g: number;
  b: number;
  a: number;
}
export interface HslColor {
  h: number;
  s: number;
  l: number;
  a: number;
}
export interface OklchColor {
  l: number;
  c: number;
  h: number;
  a: number;
}
export type HexString = `#${string}`;
/** Maps a format to the value type an adapter reports for it. */
export interface ColorValueMap {
  hex: HexString;
  rgb: string;
  hsl: string;
  hsv: string;
  hwb: string;
  lab: string;
  oklab: string;
  oklch: string;
}
export type ColorValue<F extends ColorFormat = ColorFormat> = ColorValueMap[F];
export interface WarColorPickerOptions<F extends ColorFormat = 'hex'> {
  value?: ColorValue<F>;
  format?: F;
  disabled?: boolean;
  onChange?: (event: WarColorChangeEvent<F>) => void;
  onInput?: (event: WarColorChangeEvent<F>) => void;
}
export interface WarColorChangeEvent<F extends ColorFormat = 'hex'> {
  value: ColorValue<F>;
  format: F;
}
export type ParseErrorCode = 'empty' | 'syntax' | 'range' | 'unknown-name';
export interface ColorParseError {
  code: ParseErrorCode;
  message: string;
  input: string;
}
export type ColorParseResult =
  | { ok: true; color: Required<WarColorPickerColor> }
  | { ok: false; error: ColorParseError };

const fail = (
  code: ParseErrorCode,
  input: string,
  message: string,
): ColorParseResult => ({
  ok: false,
  error: { code, message, input },
});
const num = (s: string, scale = 1): number =>
  s.endsWith('%') ? (Number.parseFloat(s) / 100) * scale : Number.parseFloat(s);

function modern(text: string): ColorParseResult | undefined {
  const m = /^(oklch|oklab|lab)\(\s*([^)]+)\)$/.exec(text);
  if (!m) return undefined;
  const parts = m[2]!.trim().split(/\s*\/\s*|\s+/);
  if (
    parts.length < 3 ||
    parts.length > 4 ||
    parts.some((p) => !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:%|deg)?$/.test(p))
  )
    return fail('syntax', text, `Invalid ${m[1]!} syntax.`);
  const a = parts[3] ? Math.min(1, Math.max(0, num(parts[3]))) : 1;
  let rgb: Vec3;
  if (m[1] === 'oklch') {
    const [ab, bb] = fromPolar(
      num(parts[1]!, 0.4),
      Number.parseFloat(parts[2]!),
    );
    rgb = oklabToSrgb([num(parts[0]!), ab, bb]);
  } else if (m[1] === 'oklab')
    rgb = oklabToSrgb([
      num(parts[0]!),
      num(parts[1]!, 0.4),
      num(parts[2]!, 0.4),
    ]);
  else
    rgb = labToSrgb([
      num(parts[0]!, 100),
      num(parts[1]!, 125),
      num(parts[2]!, 125),
    ]);
  return {
    ok: true,
    color: normalize({
      ...fromRgbUnit(gamutMapRgb(rgb, 'css4-chroma').rgb, a),
    }),
  };
}
/** Result-object parser; never throws. */
export function tryParseColor(
  input: string | WarColorPickerColor,
  options: { strict?: boolean } = {},
): ColorParseResult {
  if (typeof input !== 'string') {
    const c = parseStrict(input);
    return c
      ? { ok: true, color: normalize(c) }
      : fail(
          'range',
          JSON.stringify(input),
          'Channels must be finite numbers.',
        );
  }
  const text = input.trim().toLowerCase();
  if (!text) return fail('empty', input, 'Empty color string.');
  // Strict mode accepts only modern space-separated functions: no commas, no rgba/hsla.
  if (options.strict && /^(rgb|hsl|hsv)a\(|^(rgb|hsl|hsv)\([^)]*,/.test(text))
    return fail(
      'syntax',
      input,
      'Legacy comma or rgba/hsla syntax is not allowed in strict mode.',
    );
  const named = namedHex(text);
  if (named) return tryParseColor(`#${named}`);
  const strict = parseStrict(text);
  if (strict)
    return {
      ok: true,
      color: normalize(strict),
    };
  const wide = modern(text);
  if (wide) return wide;
  if (/^[a-z]+$/.test(text))
    return fail('unknown-name', input, `Unknown color name "${input}".`);
  return /^(#|(rgb|hsl|hsv)a?\()/.test(text)
    ? fail('range', input, 'Color channels are out of range or malformed.')
    : fail('syntax', input, 'Unrecognised color syntax.');
}
/** Throwing variant of {@link tryParseColor}. */
export function parseColorOrThrow(
  input: string | WarColorPickerColor,
): Required<WarColorPickerColor> {
  const r = tryParseColor(input);
  if (!r.ok) throw new SyntaxError(r.error.message);
  return r.color;
}
export const isValidColor = (
  input: string | WarColorPickerColor,
  options?: { strict?: boolean },
): boolean => tryParseColor(input, options).ok;
export interface ConvertOptions {
  precision?: number;
  gamut?: 'clip' | 'map';
}
const round = (n: number, p: number) => Number(n.toFixed(p));
/** Formats a parsed color in any supported space. */
export function formatColor(
  color: WarColorPickerColor,
  format: ColorFormat,
  options: ConvertOptions = {},
): string {
  const p = options.precision ?? 3;
  const c = normalize(color);
  const alpha = c.a < 1 ? ` / ${round(c.a, p)}` : '';
  if (
    format === 'hex' ||
    format === 'rgb' ||
    format === 'hsl' ||
    format === 'hsv'
  )
    return serializeColor(c, format);
  if (format === 'hwb') {
    const [h, w, b] = hwbFromColor(c);
    return `hwb(${round(h, p)} ${round(w, p)}% ${round(b, p)}%${alpha})`;
  }
  const rgb = rgbUnit(c);
  if (format === 'lab') {
    const [l, a, b] = srgbToLab(rgb);
    return `lab(${round(l, p)} ${round(a, p)} ${round(b, p)}${alpha})`;
  }
  const [l, a, b] = srgbToOklab(rgb);
  if (format === 'oklab')
    return `oklab(${round(l, p)} ${round(a, p)} ${round(b, p)}${alpha})`;
  const [ch, hue] = toPolar(a, b);
  return `oklch(${round(l, p)} ${round(ch, p)} ${Number.isNaN(hue) ? 'none' : round(hue, p)}${alpha})`;
}
export type ConvertResult =
  { ok: true; value: string } | { ok: false; error: ColorParseError };
/** Parses and converts in one step. */
export function convert(
  input: string | WarColorPickerColor,
  to: ColorFormat,
  options: ConvertOptions = {},
): ConvertResult {
  const r = tryParseColor(input);
  return r.ok ? { ok: true, value: formatColor(r.color, to, options) } : r;
}
/** The color as a CSS string usable in any stylesheet (hex, with alpha when needed). */
export function toCss(input: string | WarColorPickerColor): string | undefined {
  const r = tryParseColor(input);
  return r.ok ? serializeColor(r.color, 'hex') : undefined;
}

/* ---- contrast ---- */
const lin = (n: number) =>
  n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
export function relativeLuminance(color: WarColorPickerColor): number {
  const [r, g, b] = rgbUnit(color);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
export interface ContrastAlgorithm {
  name: string;
  ratio(
    fg: Required<WarColorPickerColor>,
    bg: Required<WarColorPickerColor>,
  ): number;
  /** Minimum ratio for a level and text size. */
  threshold(level: 'AA' | 'AAA', size: 'normal' | 'large'): number;
}
const compositeOver = (
  fg: Required<WarColorPickerColor>,
  bg: Required<WarColorPickerColor>,
) => {
  if (fg.a >= 1) return fg;
  const f = rgbUnit(fg),
    b = rgbUnit(bg);
  return fromRgbUnit(
    f.map((n, i) => n * fg.a + b[i]! * (1 - fg.a)),
    1,
    fg.h,
  ) as Required<WarColorPickerColor>;
};
export const WCAG2: ContrastAlgorithm = {
  name: 'wcag2',
  ratio(fg, bg) {
    const l1 = relativeLuminance(compositeOver(fg, bg));
    const l2 = relativeLuminance(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  },
  threshold: (level, size) =>
    level === 'AAA' ? (size === 'large' ? 4.5 : 7) : size === 'large' ? 3 : 4.5,
};
const algorithms = new Map<string, ContrastAlgorithm>([[WCAG2.name, WCAG2]]);
export const registerContrastAlgorithm = (a: ContrastAlgorithm): void =>
  void algorithms.set(a.name, a);
function pick(name?: string): ContrastAlgorithm {
  return algorithms.get(name ?? 'wcag2') ?? WCAG2;
}
export function contrastRatio(
  fg: string | WarColorPickerColor,
  bg: string | WarColorPickerColor,
  algorithm?: string,
): number {
  return pick(algorithm).ratio(parseColorOrThrow(fg), parseColorOrThrow(bg));
}
export function meetsContrast(
  ratio: number,
  level: 'AA' | 'AAA' = 'AA',
  size: 'normal' | 'large' = 'normal',
  algorithm?: string,
): boolean {
  return ratio >= pick(algorithm).threshold(level, size);
}
/** Nudges lightness (brightness) of the foreground, keeping hue and saturation, until the target is met. */
export function suggestAccessible(
  fg: string | WarColorPickerColor,
  bg: string | WarColorPickerColor,
  options: {
    level?: 'AA' | 'AAA';
    size?: 'normal' | 'large';
    algorithm?: string;
  } = {},
): { color: Required<WarColorPickerColor>; ratio: number; changed: boolean } {
  const a = pick(options.algorithm);
  const target = a.threshold(options.level ?? 'AA', options.size ?? 'normal');
  const b = parseColorOrThrow(bg);
  const start = parseColorOrThrow(fg);
  const r0 = a.ratio(start, b);
  if (r0 >= target) return { color: start, ratio: r0, changed: false };
  let best = { color: start, ratio: r0 };
  for (const dir of [-1, 1]) {
    let lo = 0,
      hi = 100;
    const at = (v: number) => normalize({ ...start, v });
    const dark = dir < 0;
    let found:
      { color: Required<WarColorPickerColor>; ratio: number } | undefined;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      const c = at(dark ? mid : 100 - mid);
      const r = a.ratio(c, b);
      if (r >= target) {
        found = { color: c, ratio: r };
        hi = mid;
      } else lo = mid;
    }
    if (found && found.ratio > best.ratio) best = found;
    if (found && found.ratio >= target && best.ratio >= target) break;
  }
  return { ...best, changed: best.color !== start };
}
export const toRgbObject = (c: WarColorPickerColor): RgbColor => {
  const [r, g, b] = rgbUnit(c).map((n) => Math.round(n * 255)) as Vec3;
  return { r, g, b, a: normalize(c).a };
};
export { colorFromHwb };
