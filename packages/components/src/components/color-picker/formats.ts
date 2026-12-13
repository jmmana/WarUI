import { normalize, type WarColorPickerColor } from './color.js';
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
  | 'name';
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
        num(h * hueFactor[unit], 'h', 3) + (unit === 'none' ? '' : unit);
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
              Number.isNaN(hh) ? 'none' : num(hh, 'h', 2),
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
              Number.isNaN(hh) ? 'none' : num(hh, 'h', 2),
            ];
      return fn(format, body.join(' ') + tail(' / '));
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

type ColorDone = (
  color: WarColorPickerColor,
  format: WarColorPickerParseMeta['format'],
) => WarColorPickerParseResult;
function parseColorFunction(
  parts: string[],
  alphaText: string | undefined,
  meta: WarColorPickerParseMeta,
  done: ColorDone,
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
  const rgb = convert(values as Vec3);
  if (!inSrgbGamut(rgb)) meta.clamped.push('gamut');
  return done(fromRgbUnit(rgb, a), 'color');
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
  if (name === 'color') return parseColorFunction(parts, alphaText, meta, done);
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
      if (!inSrgbGamut(rgb)) meta.clamped.push('gamut');
      return done(fromRgbUnit(rgb, a), name);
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
  const badge = NON_CSS_FORMATS.includes(h.inputFormat)
    ? html`<span class="non-css" role="note">Not a CSS format</span
        >${h.inputFormat === 'cmyk' && h.showApproximationNotice !== false ? html`<span class="approximation" role="note">Approximate, profile-free conversion</span>` : undefined}`
    : undefined;
  if (!h.showFormatSwitcher) return badge;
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
              switchFormat(
                h,
                (event.target as HTMLSelectElement)
                  .value as WarColorPickerTextFormat,
              )}
          >
            ${list.map(
              (f) =>
                html`<option value=${f} ?selected=${f === h.inputFormat}>
                  ${f}
                </option>`,
            )}
          </select>`;
  return html`${control}${badge}`;
}
function committed(h: FormatHost): void {
  const a = h.getColor().a;
  if (h.alphaOutput === 'never' && a < 1)
    h.event('alphaDiscarded', { alpha: a });
}
features.format = {
  format: formatColor,
  parse: parseFormatted,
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
])
  WarColorPicker.createProperty(name, { attribute: false });
WarColorPicker.parse = (text, options) => parseFormatted(text, options);
