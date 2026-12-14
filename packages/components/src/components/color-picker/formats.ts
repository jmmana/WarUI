import {
  normalize,
  parseColor,
  type WarColorPickerColor,
  type WarColorPickerValue,
} from './color.js';
import {
  gamutDistance,
  gamutMapRgb,
  type WarColorPickerGamutMap,
  type WarColorPickerGamutMetric,
} from './gamut.js';
import { html } from 'lit';
import { WarColorPicker } from './war-color-picker.js';
import { features, type FormatHost } from './features.js';
import {
  cmykFromRgb,
  colorFromHwb,
  fromPolar,
  fromRgbUnit,
  hwbFromColor,
  inSrgbGamut,
  PREDEFINED_SPACES,
  type Vec3,
  labToSrgb,
  oklabToSrgb,
  rgbFromCmyk,
  rgbUnit,
  srgbToLab,
  srgbToP3,
  srgbToOklab,
  toPolar,
} from './spaces.js';
import { nameForHex, namedHex } from './named-colors.js';

/** Every textual format the picker can read and write. */
export type WarColorPickerTextFormat =
  | 'hex'
  | 'rgb'
  | 'hsl'
  | 'hsv'
  | 'hwb'
  | 'cmyk'
  | 'lab'
  | 'lch'
  | 'oklab'
  | 'oklch'
  | 'name'
  | 'display-p3'
  | (string & Record<never, never>);
export type WarColorPickerHexLength = 'auto' | 'short' | 'long';
export type WarColorPickerSyntax = 'legacy' | 'modern';
export type WarColorPickerChannelUnit = 'number' | 'percent';
export type WarColorPickerHueUnit = 'deg' | 'rad' | 'grad' | 'turn' | 'none';
export type WarColorPickerRoundingMode =
  'half-up' | 'half-even' | 'floor' | 'ceil' | 'trunc';
export type WarColorPickerAlphaOutput = 'auto' | 'always' | 'never';
/** A single number applies everywhere; a map is keyed by format, channel or `format.channel`. */
export type WarColorPickerPrecision = number | Readonly<Record<string, number>>;
export interface WarColorPickerFormatOptions {
  hexLength?: WarColorPickerHexLength;
  hexCase?: 'lower' | 'upper';
  hexPrefix?: boolean;
  rgbSyntax?: WarColorPickerSyntax;
  rgbChannelUnit?: WarColorPickerChannelUnit;
  alphaUnit?: WarColorPickerChannelUnit;
  hueUnit?: WarColorPickerHueUnit;
  hslSyntax?: WarColorPickerSyntax;
  hsvLabel?: 'HSV' | 'HSB';
  /** Template with {label}, {h}, {s}, {v} and {a} placeholders for hsv output. */
  hsvStringTemplate?: string;
  cmykConverter?: WarColorPickerCmykConverter;
  cmykStringTemplate?: string;
  acceptedSyntax?: 'css4' | 'css3' | 'loose';
  onParseError?: (error: WarColorPickerParseError) => void;
  emitNone?: boolean;
  gamutMap?: WarColorPickerGamutMap;
  customGamutMapper?: (rgb: number[]) => number[];
  gamutDistanceMetric?: WarColorPickerGamutMetric;
  fallbackFormat?: WarColorPickerTextFormat;
  valueType?: 'string' | 'object' | 'custom';
  serialize?: (color: WarColorPickerColor) => unknown;
  deserialize?: (value: unknown) => WarColorPickerValue;
  onError?: (error: unknown) => void;
  showGamutWarning?: boolean;
  onGamutChange?: (state: { outOfGamut: boolean; distance: number }) => void;
  detectDisplayGamut?: boolean;
  onDisplayGamutDetected?: (gamut: string) => void;
  showFormatTable?: boolean;
  formatTableFormats?: WarColorPickerTextFormat[];
  copyFormatter?: (format: string, text: string) => string;
  preserveHueOnAchromatic?: boolean;
  alphaOutput?: WarColorPickerAlphaOutput;
  alphaPrecision?: number;
  precision?: WarColorPickerPrecision;
  roundingMode?: WarColorPickerRoundingMode;
  trimTrailingZeros?: boolean;
  oklchLightnessUnit?: WarColorPickerChannelUnit;
  preferNamedOutput?: boolean;
  allowCurrentColor?: boolean;
  currentColorResolver?: () => string | WarColorPickerColor | undefined;
  namedColorMatch?: 'exact' | 'off';
}
/** Formats that are not valid CSS and are flagged in the interface. */
export const NON_CSS_FORMATS: readonly WarColorPickerTextFormat[] = [
  'hsv',
  'cmyk',
];

/** Round to `digits` decimals with an explicit tie rule; ties are detected with a small tolerance. */
export function roundTo(
  n: number,
  digits = 0,
  mode: WarColorPickerRoundingMode = 'half-up',
): number {
  const k = 10 ** digits,
    x = n * k,
    f = Math.floor(x),
    d = x - f;
  let r: number;
  if (mode === 'floor') r = f;
  else if (mode === 'ceil') r = Math.ceil(x - 1e-9);
  else if (mode === 'trunc') r = Math.trunc(x + Math.sign(x) * 1e-9);
  else if (Math.abs(d - 0.5) < 1e-9)
    r = mode === 'half-even' ? (f % 2 === 0 ? f : f + 1) : n < 0 ? f : f + 1;
  else r = Math.round(x);
  return r / k;
}
function digitsFor(
  o: WarColorPickerFormatOptions,
  format: string,
  channel: string,
  fallback: number,
): number {
  const p = o.precision;
  if (typeof p === 'number') return p;
  return p?.[`${format}.${channel}`] ?? p?.[channel] ?? p?.[format] ?? fallback;
}
export function formatNumber(
  n: number,
  digits: number,
  o: WarColorPickerFormatOptions = {},
): string {
  const r = roundTo(n, digits, o.roundingMode);
  const text = (Object.is(r, -0) ? 0 : r).toFixed(Math.max(0, digits));
  return o.trimTrailingZeros === false || !text.includes('.')
    ? text
    : text.replace(/\.?0+$/, '');
}
const hueFactor: Record<WarColorPickerHueUnit, number> = {
  none: 1,
  deg: 1,
  rad: Math.PI / 180,
  grad: 400 / 360,
  turn: 1 / 360,
};
const hexByte = (n: number) =>
  Math.min(255, Math.max(0, Math.round(n)))
    .toString(16)
    .padStart(2, '0');
/** Alpha serialised as a hex byte using round-half-up on a 0..255 scale. */
export const alphaByte = (a: number) => Math.floor(a * 255 + 0.5);

function alphaText(a: number, o: WarColorPickerFormatOptions): string {
  const digits = o.alphaPrecision ?? digitsFor(o, 'alpha', 'a', 3);
  return o.alphaUnit === 'percent'
    ? `${formatNumber(a * 100, Math.max(0, digits - 2), o)}%`
    : formatNumber(a, digits, o);
}
/** True when the alpha policy removes real transparency from the output. */
export function alphaDiscarded(
  color: WarColorPickerColor,
  o: WarColorPickerFormatOptions = {},
): boolean {
  return o.alphaOutput === 'never' && normalize(color).a < 1;
}
function emitsAlpha(a: number, o: WarColorPickerFormatOptions): boolean {
  if (o.alphaOutput === 'never') return false;
  return o.alphaOutput === 'always' || a < 1;
}
function hexText(
  c: Required<WarColorPickerColor>,
  o: WarColorPickerFormatOptions,
) {
  const rgb = rgbUnit(c).map((n) => n * 255);
  const withAlpha = emitsAlpha(c.a, o);
  let digits = [...rgb, ...(withAlpha ? [alphaByte(c.a)] : [])].map(hexByte);
  if (
    o.hexLength === 'short' || o.hexLength === 'auto'
      ? digits.every((d) => d[0] === d[1])
      : false
  )
    digits = digits.map((d) => d[0]!);
  else if (o.hexLength === 'short') {
    // Lossy shorthand is never produced; fall through to the full form.
  }
  let text = digits.join('');
  if (o.hexCase === 'upper') text = text.toUpperCase();
  return (o.hexPrefix === false ? '' : '#') + text;
}
/** Serialise a colour using the chosen format and options. Never mutates the colour. */
export function formatColor(
  color: WarColorPickerColor,
  format: WarColorPickerTextFormat = 'hex',
  o: WarColorPickerFormatOptions = {},
): string {
  const c = normalize(color);
  const rgb = rgbUnit(c);
  const fn = (name: string, body: string) => `${name}(${body})`;
  const legacy = (syntax: WarColorPickerSyntax | undefined) =>
    syntax !== 'modern';
  const withA = emitsAlpha(c.a, o);
  const tail = (sep: ', ' | ' / ') =>
    withA ? `${sep}${alphaText(c.a, o)}` : '';
  const num = (n: number, ch: string, fb: number) =>
    formatNumber(n, digitsFor(o, format, ch, fb), o);
  switch (format) {
    case 'hex':
      return hexText(c, o);
    case 'name': {
      const hex = hexText(c, {
        ...o,
        hexPrefix: false,
        hexLength: 'long',
        hexCase: 'lower',
      });
      if (c.a === 0) return 'transparent';
      return (
        ((c.a >= 1 || o.alphaOutput === 'never') &&
          nameForHex(hex.slice(0, 6))) ||
        hexText(c, o)
      );
    }
    case 'rgb': {
      const leg = legacy(o.rgbSyntax);
      const pct = o.rgbChannelUnit === 'percent';
      const parts = rgb.map((n, i) =>
        pct ? `${num(n * 100, 'rgb' + i, 0)}%` : num(n * 255, 'rgb' + i, 0),
      );
      const name = leg && withA ? 'rgba' : 'rgb';
      return fn(name, parts.join(leg ? ', ' : ' ') + tail(leg ? ', ' : ' / '));
    }
    case 'hsl':
    case 'hsv':
    case 'hwb': {
      let [h, s, t] = [c.h, c.s, c.v];
      if (format === 'hsl') {
        t = c.v * (1 - c.s / 200);
        s = t === 0 || t === 100 ? 0 : ((c.v - t) / Math.min(t, 100 - t)) * 100;
      } else if (format === 'hwb') [h, s, t] = hwbFromColor(c);
      const unit = o.hueUnit ?? 'none';
      const hue =
        o.emitNone && powerless(c, format).length
          ? 'none'
          : num(h * hueFactor[unit], 'h', 3) + (unit === 'none' ? '' : unit);
      const leg =
        format === 'hwb'
          ? false
          : legacy(format === 'hsl' ? o.hslSyntax : 'legacy');
      const body = [hue, `${num(s, 's', 3)}%`, `${num(t, 'l', 3)}%`];
      const name = format === 'hsv' && o.hsvLabel === 'HSB' ? 'hsb' : format;
      if (format === 'hsv' && o.hsvStringTemplate)
        return o.hsvStringTemplate
          .replace('{label}', name)
          .replace('{h}', hue)
          .replace('{s}', num(s, 's', 3))
          .replace('{v}', num(t, 'l', 3))
          .replace('{a}', alphaText(c.a, o));
      return fn(
        leg && withA ? `${name}a` : name,
        body.join(leg ? ', ' : ' ') + tail(leg ? ', ' : ' / '),
      );
    }
    case 'cmyk': {
      const k = o.cmykConverter
        ? o.cmykConverter.fromRgb(rgb)
        : cmykFromRgb(rgb);
      const p = k.map((n, i) => `${num(n * 100, 'cmyk' + i, 1)}%`);
      if (o.cmykStringTemplate)
        return o.cmykStringTemplate
          .replace('{c}', p[0]!)
          .replace('{m}', p[1]!)
          .replace('{y}', p[2]!)
          .replace('{k}', p[3]!);
      return fn('cmyk', p.join(' ') + tail(' / '));
    }
    case 'lab':
    case 'lch': {
      const [l, a, b] = srgbToLab(rgb);
      const [cc, hh] = toPolar(a, b);
      const body =
        format === 'lab'
          ? [num(l, 'l', 2), num(a, 'a', 2), num(b, 'b', 2)]
          : [
              num(l, 'l', 2),
              num(cc, 'c', 2),
              Number.isNaN(hh) ? (o.emitNone ? 'none' : '0') : num(hh, 'h', 2),
            ];
      return fn(format, body.join(' ') + tail(' / '));
    }
    case 'oklab':
    case 'oklch': {
      const [l, a, b] = srgbToOklab(rgb);
      const [cc, hh] = toPolar(a, b);
      const light =
        o.oklchLightnessUnit === 'number'
          ? num(l, 'l', 4)
          : `${num(l * 100, 'l', 2)}%`;
      const body =
        format === 'oklab'
          ? [light, num(a, 'a', 4), num(b, 'b', 4)]
          : [
              light,
              num(cc, 'c', 4),
              Number.isNaN(hh) ? (o.emitNone ? 'none' : '0') : num(hh, 'h', 2),
            ];
      return fn(format, body.join(' ') + tail(' / '));
    }
    case 'display-p3':
      return fn(
        'color',
        `display-p3 ${srgbToP3(rgb)
          .map((n) => formatNumber(n, digitsFor(o, format, 'p3', 4), o))
          .join(' ')}${tail(' / ')}`,
      );
    default: {
      const custom = CUSTOM_FORMATS.get(format);
      return custom ? custom.serialize(c) : hexText(c, o);
    }
  }
}

/** Custom CMYK conversion pair; channels are 0..1. */
export interface WarColorPickerCmykConverter {
  fromRgb(rgb: [number, number, number]): [number, number, number, number];
  toRgb(cmyk: [number, number, number, number]): [number, number, number];
}
export interface WarColorPickerParseError {
  message: string;
  index: number;
  input: string;
}
export interface WarColorPickerParseMeta {
  /** Channels that were outside their range and have been clamped. */
  clamped: string[];
  /** Components written as `none`. */
  missing: string[];
  /** Distance between the written colour and its in-gamut version; 0 when inside sRGB. */
  gamutDistance?: number;
  /** Unclamped gamma-encoded sRGB channels as written, before any gamut mapping. */
  rgb?: number[];
  /** Detected source format. */
  format: WarColorPickerTextFormat | 'color';
}
export interface WarColorPickerParseResult {
  color: WarColorPickerColor;
  meta: WarColorPickerParseMeta;
}
interface Token {
  n: number;
  unit: string;
  none: boolean;
}
const NUMBER =
  /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(%|deg|grad|rad|turn)?$/;
function token(text: string): Token | undefined {
  if (text === 'none') return { n: 0, unit: '', none: true };
  const m = NUMBER.exec(text);
  return m ? { n: Number(m[1]), unit: m[2] ?? '', none: false } : undefined;
}
const hueDegrees = (t: Token): number | undefined =>
  t.unit === '' || t.unit === 'deg'
    ? t.n
    : t.unit === 'rad'
      ? (t.n * 180) / Math.PI
      : t.unit === 'grad'
        ? (t.n * 360) / 400
        : t.unit === 'turn'
          ? t.n * 360
          : undefined;
const FUNCTION = /^([a-z]+)\(\s*([^()]*?)\s*\)$/;

/** Maps an unclamped colour into sRGB with the chosen strategy and records the gamut distance. */
function finishRgb(
  rgb: readonly number[],
  a: number,
  meta: WarColorPickerParseMeta,
  o: WarColorPickerFormatOptions,
): WarColorPickerColor {
  const distance = gamutDistance(rgb, o.gamutDistanceMetric);
  meta.gamutDistance = distance;
  meta.rgb = [...rgb];
  if (distance > 0 || !inSrgbGamut(rgb)) meta.clamped.push('gamut');
  const mapped = gamutMapRgb(rgb, o.gamutMap, o.customGamutMapper);
  if (mapped.warning) o.onError?.(new Error(mapped.warning));
  return fromRgbUnit(mapped.rgb, a);
}
type ColorDone = (
  color: WarColorPickerColor,
  format: WarColorPickerParseMeta['format'],
) => WarColorPickerParseResult;
function parseColorFunction(
  parts: string[],
  alphaText: string | undefined,
  meta: WarColorPickerParseMeta,
  done: ColorDone,
  o: WarColorPickerFormatOptions,
): WarColorPickerParseResult | undefined {
  const [space, ...rest] = parts;
  const convert = space ? PREDEFINED_SPACES[space] : undefined;
  if (!convert || rest.length !== 3) return undefined;
  const values: number[] = [];
  for (const [i, p] of rest.entries()) {
    const tk = token(p);
    if (!tk || (tk.unit && tk.unit !== '%')) return undefined;
    if (tk.none) meta.missing.push('rgb'[i]!);
    values.push(tk.unit === '%' ? tk.n / 100 : tk.n);
  }
  let a = 1;
  if (alphaText !== undefined) {
    const at = token(alphaText);
    if (!at || (at.unit && at.unit !== '%')) return undefined;
    a = Math.min(1, Math.max(0, at.unit === '%' ? at.n / 100 : at.n));
  }
  return done(finishRgb(convert(values as Vec3), a, meta, o), 'color');
}
const MODERN_ONLY = /^(?:hwb|lab|lch|oklab|oklch|color)\(/;
function diagnose(input: string): WarColorPickerParseError {
  const text = input.trim();
  const open = text.indexOf('(');
  if (open > 0 && !text.endsWith(')'))
    return {
      message: 'Missing closing parenthesis',
      index: text.length,
      input,
    };
  if (open < 0) return { message: 'Unknown color syntax', index: 0, input };
  const isColor = text.toLowerCase().startsWith('color(');
  const bad = text
    .slice(open + 1, -1)
    .split(/[\s,/]+/)
    .filter(Boolean)
    .find((p, i) => !token(p.toLowerCase()) && !(isColor && i === 0));
  return bad === undefined
    ? { message: 'Invalid channel list', index: open + 1, input }
    : { message: `Invalid token "${bad}"`, index: text.indexOf(bad), input };
}
/** Parse any supported textual colour; returns undefined and reports through onParseError for invalid input. */
export function parseFormatted(
  input: string,
  o: WarColorPickerFormatOptions = {},
): WarColorPickerParseResult | undefined {
  const lower = input.trim().toLowerCase();
  const syntax = o.acceptedSyntax ?? 'css4';
  let result: WarColorPickerParseResult | undefined;
  if (
    syntax === 'css3' &&
    (MODERN_ONLY.test(lower) ||
      /\/|\bnone\b/.test(lower) ||
      (/^(?:rgba?|hsla?)\(/.test(lower) && !lower.includes(',')))
  )
    result = undefined;
  else
    result = parseInner(
      input,
      syntax === 'loose' ? { ...o, hexPrefix: false } : o,
    );
  if (!result && input.trim() !== '') o.onParseError?.(diagnose(input));
  return result;
}
function parseInner(
  input: string,
  o: WarColorPickerFormatOptions,
): WarColorPickerParseResult | undefined {
  const text = input
    .replace(/\/\*.*?\*\//g, ' ')
    .trim()
    .toLowerCase();
  const meta: WarColorPickerParseMeta = {
    clamped: [],
    missing: [],
    format: 'hex',
  };
  const done = (
    color: WarColorPickerColor,
    format: WarColorPickerParseMeta['format'],
  ) => ((meta.format = format), { color: normalize(color), meta });
  const hexMatch = /^#?([\da-f]+)$/.exec(text);
  if (hexMatch && (text.startsWith('#') || o.hexPrefix === false)) {
    let d = hexMatch[1]!;
    if (d.length === 3 || d.length === 4) d = [...d].map((x) => x + x).join('');
    if (d.length !== 6 && d.length !== 8) return undefined;
    const b = [0, 2, 4, 6].map((i) => parseInt(d.slice(i, i + 2), 16));
    return done(
      fromRgbUnit(
        b.slice(0, 3).map((n) => n / 255),
        d.length === 8 ? b[3]! / 255 : 1,
      ),
      'hex',
    );
  }
  if (text === 'transparent') return done({ h: 0, s: 0, v: 0, a: 0 }, 'name');
  if (text === 'currentcolor') {
    const resolved = o.allowCurrentColor
      ? o.currentColorResolver?.()
      : undefined;
    if (resolved === undefined) return undefined;
    return typeof resolved === 'string'
      ? parseInner(resolved, { ...o, allowCurrentColor: false })
      : done(resolved, 'name');
  }
  if (/^[a-z]+$/.test(text) && o.namedColorMatch !== 'off') {
    const hex = namedHex(text);
    return hex ? done(parseInner(`#${hex}`, {})!.color, 'name') : undefined;
  }
  const m = FUNCTION.exec(text);
  if (!m) return undefined;
  const fnName = m[1]!;
  const name = fnName === 'hsb' ? 'hsv' : fnName.replace(/^(rgb|hsl)a$/, '$1');
  const isLegacy = m[2]!.includes(',');
  let parts: string[];
  let alphaText: string | undefined;
  if (isLegacy) {
    parts = m[2]!.split(',').map((p) => p.trim());
    if (parts.length === 4) alphaText = parts.pop();
    if (/[/]/.test(m[2]!)) return undefined;
  } else {
    const [body, a, extra] = m[2]!.split('/').map((p) => p.trim());
    if (extra !== undefined) return undefined;
    parts = body!.split(/\s+/);
    alphaText = a;
  }
  if (parts.some((p) => p === '')) return undefined;
  if (name === 'color')
    return parseColorFunction(parts, alphaText, meta, done, o);
  if (name === 'hwb' && isLegacy) return undefined;
  const toks = parts.map(token);
  if (toks.some((t) => !t)) return undefined;
  const t = toks as Token[];
  const arity = name === 'cmyk' ? 4 : 3;
  if (t.length !== arity) return undefined;
  let a = 1;
  if (alphaText !== undefined) {
    const at = token(alphaText);
    if (!at || (at.unit && at.unit !== '%')) return undefined;
    if (at.none) meta.missing.push('alpha');
    a = at.unit === '%' ? at.n / 100 : at.n;
    if (a < 0 || a > 1) {
      meta.clamped.push('alpha');
      a = Math.min(1, Math.max(0, a));
    }
  }
  const mark = (names: string[]) =>
    t.forEach((tk, i) => tk.none && meta.missing.push(names[i]!));
  const clampTo = (n: number, lo: number, hi: number, label: string) => {
    if (n < lo || n > hi) meta.clamped.push(label);
    return Math.min(hi, Math.max(lo, n));
  };
  const pctOrNum = (tk: Token, scale: number) =>
    tk.unit === '%' ? (tk.n * scale) / 100 : tk.n;
  switch (name) {
    case 'rgb': {
      const pct = t.map((x) => x.unit === '%');
      if (t.some((x) => x.unit && x.unit !== '%')) return undefined;
      if (isLegacy && pct.some((p) => p !== pct[0])) return undefined;
      mark(['r', 'g', 'b']);
      const ch = t.map((x, i) => clampTo(pctOrNum(x, 255), 0, 255, 'rgb'[i]!));
      return done(
        fromRgbUnit(
          ch.map((n) => n / 255),
          a,
        ),
        'rgb',
      );
    }
    case 'hsl':
    case 'hsv':
    case 'hwb': {
      const hue = hueDegrees(t[0]!);
      if (hue === undefined) return undefined;
      if (
        isLegacy &&
        (name === 'hwb' || name === 'hsl') &&
        (t[1]!.unit !== '%' || t[2]!.unit !== '%')
      )
        return undefined;
      if (
        (t[1]!.unit && t[1]!.unit !== '%') ||
        (t[2]!.unit && t[2]!.unit !== '%')
      )
        return undefined;
      mark([
        'h',
        name === 'hwb' ? 'w' : 's',
        name === 'hsl' ? 'l' : name === 'hsv' ? 'v' : 'b',
      ]);
      const s = clampTo(t[1]!.n, 0, 100, name === 'hwb' ? 'w' : 's');
      const third = clampTo(
        t[2]!.n,
        0,
        100,
        name === 'hsl' ? 'l' : name === 'hsv' ? 'v' : 'b',
      );
      if (name === 'hsv') return done({ h: hue, s, v: third, a }, 'hsv');
      if (name === 'hwb') return done(colorFromHwb(hue, s, third, a), 'hwb');
      const v = third + (s * Math.min(third, 100 - third)) / 100;
      return done(
        { h: hue, s: v === 0 ? 0 : 200 * (1 - third / v), v, a },
        'hsl',
      );
    }
    case 'cmyk': {
      if (t.some((x) => x.unit && x.unit !== '%')) return undefined;
      mark(['c', 'm', 'y', 'k']);
      const k = t.map((x, i) =>
        clampTo(
          x.unit === '%' ? x.n / 100 : x.n > 1 ? x.n / 100 : x.n,
          0,
          1,
          'cmyk'[i]!,
        ),
      );
      return done(
        fromRgbUnit(
          o.cmykConverter
            ? o.cmykConverter.toRgb(k as [number, number, number, number])
            : rgbFromCmyk(k),
          a,
        ),
        'cmyk',
      );
    }
    case 'lab':
    case 'oklab':
    case 'lch':
    case 'oklch': {
      const ok = name.startsWith('ok');
      const polar = name.endsWith('ch');
      const lScale = ok ? 1 : 100;
      if (t[0]!.unit && t[0]!.unit !== '%') return undefined;
      mark(['l', polar ? 'c' : 'a', polar ? 'h' : 'b']);
      const l = pctOrNum(t[0]!, lScale);
      let x: number, y: number;
      if (polar) {
        const hue = hueDegrees(t[2]!);
        if (hue === undefined || (t[1]!.unit && t[1]!.unit !== '%'))
          return undefined;
        const chroma = Math.max(
          0,
          t[1]!.unit === '%' ? (t[1]!.n * (ok ? 0.4 : 150)) / 100 : t[1]!.n,
        );
        [x, y] = fromPolar(chroma, hue);
      } else {
        if (t[1]!.unit === 'deg' || t[2]!.unit === 'deg') return undefined;
        x = t[1]!.unit === '%' ? (t[1]!.n * (ok ? 0.4 : 125)) / 100 : t[1]!.n;
        y = t[2]!.unit === '%' ? (t[2]!.n * (ok ? 0.4 : 125)) / 100 : t[2]!.n;
      }
      const lab = [Math.max(0, l), x, y];
      const rgb = ok ? oklabToSrgb(lab) : labToSrgb(lab);
      return done(finishRgb(rgb, a, meta, o), name);
    }
    default:
      return undefined;
  }
}
const SWITCHER_DEFAULT: WarColorPickerTextFormat[] = [
  'hex',
  'rgb',
  'hsl',
  'hsv',
];
function switchFormat(h: FormatHost, next: WarColorPickerTextFormat): void {
  const previous = h.inputFormat;
  if (next === previous) return;
  h.inputFormat = next;
  h.event('formatChange', { previous, next });
  h.requestUpdate();
}
function extras(h: FormatHost) {
  const list = h.formats ?? SWITCHER_DEFAULT;
  const o = h.formatOptions;
  detectGamut(h, o);
  const warn =
    o.showGamutWarning && gamutState.get(h)
      ? html`<span class="gamut-warning" role="status"
          >Out of gamut: clipped</span
        >`
      : undefined;
  const badge = isNonCss(h.inputFormat)
    ? html`<span class="non-css" role="note">Not a CSS format</span
        >${h.inputFormat === 'cmyk' && h.showApproximationNotice !== false ? html`<span class="approximation" role="note">Approximate, profile-free conversion</span>` : undefined}`
    : undefined;
  const grid = o.showFormatTable ? table(h, o) : undefined;
  if (!h.showFormatSwitcher) return html`${badge}${warn}${grid}`;
  const variant = h.formatSwitcherVariant;
  const control =
    variant === 'cycle'
      ? html`<button
          type="button"
          data-action="cycle-format"
          aria-label="Color format"
          @click=${() =>
            switchFormat(
              h,
              list[(list.indexOf(h.inputFormat) + 1) % list.length]!,
            )}
        >
          ${h.inputFormat}
        </button>`
      : variant === 'tabs'
        ? html`<div role="tablist" aria-label="Color format">
            ${list.map(
              (f) =>
                html`<button
                  type="button"
                  role="tab"
                  aria-selected=${String(f === h.inputFormat)}
                  @click=${() => switchFormat(h, f)}
                >
                  ${f}
                </button>`,
            )}
          </div>`
        : html`<select
            aria-label="Color format"
            @change=${(event: Event) =>
              switchFormat(h, (event.target as HTMLSelectElement).value)}
          >
            ${list.map(
              (f) =>
                html`<option value=${f} ?selected=${f === h.inputFormat}>
                  ${f}
                </option>`,
            )}
          </select>`;
  return html`${control}${badge}${warn}${grid}`;
}
/** Components that carry no information for the colour: hue of an achromatic colour. */
export function powerless(
  color: WarColorPickerColor,
  format: WarColorPickerTextFormat,
): string[] {
  const c = normalize(color);
  if (['hsl', 'hsv', 'lch', 'oklch'].includes(format) || format === 'hwb')
    return c.s < 1e-9 || c.v < 1e-9 ? ['h'] : [];
  return [];
}
/** Object form of a colour: space, coordinates, alpha and powerless components. */
export function valueObject(
  color: WarColorPickerColor,
  format: WarColorPickerTextFormat = 'hsv',
) {
  const c = normalize(color);
  return {
    space: 'srgb' as const,
    coords: rgbUnit(c),
    alpha: c.a,
    missing: powerless(c, format),
  };
}
export interface WarColorPickerCustomFormat {
  id: string;
  label: string;
  parse(text: string): WarColorPickerColor | undefined;
  serialize(color: Required<WarColorPickerColor>): string;
  isCss?: boolean;
  priority?: number;
}
const CUSTOM_FORMATS = new Map<string, WarColorPickerCustomFormat>();
const registered: ((format: WarColorPickerCustomFormat) => void)[] = [];
/** Registers a text format; duplicate ids throw. */
export function registerFormat(def: WarColorPickerCustomFormat): void {
  if (CUSTOM_FORMATS.has(def.id) || BUILT_IN.includes(def.id))
    throw new Error(
      `WarColorPicker: format "${def.id}" is already registered.`,
    );
  CUSTOM_FORMATS.set(def.id, def);
  for (const cb of registered) cb(def);
}
export function unregisterFormat(id: string): boolean {
  return CUSTOM_FORMATS.delete(id);
}
export const onFormatRegistered = (
  cb: (f: WarColorPickerCustomFormat) => void,
) => void registered.push(cb);
const BUILT_IN = [
  'hex',
  'rgb',
  'hsl',
  'hsv',
  'hwb',
  'cmyk',
  'lab',
  'lch',
  'oklab',
  'oklch',
  'name',
  'display-p3',
];
const isNonCss = (format: string) =>
  NON_CSS_FORMATS.includes(format) ||
  CUSTOM_FORMATS.get(format)?.isCss === false;
function parseCustom(text: string): WarColorPickerColor | undefined {
  const defs = [...CUSTOM_FORMATS.values()].sort(
    (a, b) => (b.priority ?? 0) - (a.priority ?? 0),
  );
  for (const def of defs) {
    const color = def.parse(text);
    if (color) return normalize(color);
  }
  return undefined;
}
const gamutState = new WeakMap<object, boolean>();
function trackGamut(
  h: FormatHost,
  o: WarColorPickerFormatOptions,
  r: WarColorPickerParseResult | undefined,
): void {
  if (!r) return;
  const out = r.meta.clamped.includes('gamut');
  if ((gamutState.get(h) ?? false) === out) return;
  gamutState.set(h, out);
  const detail = { outOfGamut: out, distance: r.meta.gamutDistance ?? 0 };
  h.event('gamutChange', detail);
  o.onGamutChange?.(detail);
  h.requestUpdate();
}
/** Parses a value of any supported kind: text, HSV object, coordinate object or custom serialized data. */
function parseValue(
  h: FormatHost,
  value: unknown,
): WarColorPickerColor | undefined {
  if (value === null || value === undefined) return undefined;
  const o = h.formatOptions;
  let input = value;
  if (o.valueType === 'custom' && o.deserialize) {
    try {
      input = o.deserialize(value);
    } catch (error) {
      o.onError?.(error);
      h.event('error', { error });
      return undefined;
    }
  }
  if (typeof input === 'string') {
    const r = parseFormatted(input, o);
    trackGamut(h, o, r);
    return r?.color ?? parseCustom(input);
  }
  const obj = input as { coords?: number[]; alpha?: number } | undefined;
  if (obj?.coords && obj.coords.length === 3)
    return fromRgbUnit(obj.coords, obj.alpha ?? 1);
  return parseColor(input as WarColorPickerValue);
}
function getValue(h: FormatHost): unknown {
  const state = h as unknown as { empty?: boolean; emptyValue?: unknown };
  if (state.empty) return state.emptyValue === '' ? '' : null;
  const o = h.formatOptions;
  const color = h.getColor();
  if (o.valueType === 'object') return valueObject(color, h.format);
  if (o.valueType === 'custom' && o.serialize) return o.serialize(color);
  return formatColor(color, h.format, o);
}
const PROBES = ['rec2020', 'p3', 'srgb'] as const;
function detectGamut(h: FormatHost, o: WarColorPickerFormatOptions): void {
  if (!o.detectDisplayGamut || gamutState.has(h.ownerDocument)) return;
  gamutState.set(h.ownerDocument, true);
  const win = h.ownerDocument.defaultView;
  const found =
    PROBES.find((g) => win?.matchMedia?.(`(color-gamut: ${g})`).matches) ??
    'srgb';
  h.event('displayGamutDetected', { gamut: found });
  o.onDisplayGamutDetected?.(found);
}
const lastCopy = new WeakMap<object, string>();
function table(h: FormatHost, o: WarColorPickerFormatOptions) {
  const color = h.getColor();
  const formats = o.formatTableFormats ?? SWITCHER_DEFAULT;
  const copy = async (format: string, text: string) => {
    const out = o.copyFormatter ? o.copyFormatter(format, text) : text;
    h.event('copy', { format, text: out });
    lastCopy.set(h, out);
    const nav = h.ownerDocument.defaultView?.navigator;
    if (nav?.clipboard?.writeText) await nav.clipboard.writeText(out);
    else h.event('copyFallback', { format, text: out });
  };
  return html`<table class="format-table">
    ${formats.map((f) => {
      const text = formatColor(color, f, o);
      return html`<tr>
        <th scope="row">${f}</th>
        <td>
          <input
            readonly
            aria-label=${`${f} value`}
            .value=${text}
            @focus=${(e: Event) => (e.target as HTMLInputElement).select()}
          />
        </td>
        <td>
          <button
            type="button"
            data-copy=${f}
            @click=${() => void copy(f, text)}
          >
            Copy
          </button>
        </td>
      </tr>`;
    })}
  </table>`;
}
function committed(h: FormatHost): void {
  if (h.formatOptions.valueType && h.formatOptions.valueType !== 'string')
    h.event('valueCommit', {
      value: getValue(h),
      meta: { color: h.getColor(), format: h.format },
    });
  const a = h.getColor().a;
  if (h.alphaOutput === 'never' && a < 1)
    h.event('alphaDiscarded', { alpha: a });
}
features.format = {
  format: formatColor,
  parse: parseFormatted,
  parseValue,
  extras,
  committed,
};
// Options that have no attribute are added at runtime to keep the main entry small.
for (const name of [
  'cmykConverter',
  'cmykStringTemplate',
  'showApproximationNotice',
  'acceptedSyntax',
  'onParseError',
  'valueType',
  'serialize',
  'deserialize',
  'onError',
  'roundOnlyOnOutput',
  'workingGamut',
  'detectDisplayGamut',
  'onDisplayGamutDetected',
  'fallbackFormat',
  'gamutCheck',
  'showGamutWarning',
  'gamutDistanceMetric',
  'gamutMap',
  'gamutMapTarget',
  'customGamutMapper',
  'mapOn',
  'showFormatTable',
  'formatTableFormats',
  'copyFormatter',
  'emitNone',
  'preserveHueOnAchromatic',
  'outputFormat',
  'onGamutChange',
])
  WarColorPicker.createProperty(name, { attribute: false });
WarColorPicker.parse = (text, options) => parseFormatted(text, options);
Object.assign(WarColorPicker, {
  registerFormat,
  unregisterFormat,
  onFormatRegistered,
});
Object.defineProperties(WarColorPicker.prototype, {
  getValue: {
    value(this: FormatHost) {
      return getValue(this);
    },
  },
  internalSpace: { get: () => 'hsv' },
});
