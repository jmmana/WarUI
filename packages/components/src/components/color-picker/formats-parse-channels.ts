import { type WarColorPickerColor, normalize } from './color.js';
import { fromRgbUnit, colorFromHwb, rgbFromCmyk, fromPolar, oklabToSrgb, labToSrgb } from './spaces.js';
import { type WarColorPickerParseMeta, type WarColorPickerParseResult, type Token, token, hueDegrees, finishRgb, parseInner } from './formats-parse-function.js';
import type { WarColorPickerFormatOptions } from './formats-types.js';
import { alphaText } from './formats-text.js';

type ParseDone = (
  color: WarColorPickerColor,
  format: WarColorPickerParseMeta['format'],
) => WarColorPickerParseResult;


interface ParseContext {
  t: Token[];
  a: number;
  meta: WarColorPickerParseMeta;
  done: ParseDone;
  o: WarColorPickerFormatOptions;
  isLegacy: boolean;
  name: string;
  mark: (names: string[]) => void;
  clampTo: (n: number, lo: number, hi: number, label: string) => number;
  pctOrNum: (tk: Token, scale: number) => number;
}


/** Parses the hex digits of a #rgb, #rgba, #rrggbb or #rrggbbaa value. */
export function parseHexDigits(
  hexDigits: string,
  done: ParseDone,
): WarColorPickerParseResult | undefined {
  let d = hexDigits;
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


/** Splits a colour function body into channel parts and an alpha text. */
export function splitFunctionBody(body: string):
  | { parts: string[]; alphaText: string | undefined; isLegacy: boolean }
  | undefined {
  const isLegacy = body.includes(',');
  let parts: string[];
  let alphaText: string | undefined;
  if (isLegacy) {
    parts = body.split(',').map((p) => p.trim());
    if (parts.length === 4) alphaText = parts.pop();
    if (/[/]/.test(body)) return undefined;
  } else {
    const [main, a, extra] = body.split('/').map((p) => p.trim());
    if (extra !== undefined) return undefined;
    parts = main!.split(/\s+/);
    alphaText = a;
  }
  if (parts.some((p) => p === '')) return undefined;
  return { parts, alphaText, isLegacy };
}


/** Parses the alpha token, recording clamping; undefined when invalid. */
export function parseAlphaToken(
  alphaText: string | undefined,
  meta: WarColorPickerParseMeta,
): number | undefined {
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
  return a;
}


/** Parses the rgb()/rgba() channels. */
function parseRgbTokens(ctx: ParseContext): WarColorPickerParseResult | undefined {
  const { t, a, done, isLegacy, mark, clampTo, pctOrNum } = ctx;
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


/** Parses the hsl, hsv and hwb channels. */
function parseHueTokens(ctx: ParseContext): WarColorPickerParseResult | undefined {
  const { t, a, done, isLegacy, name, mark, clampTo } = ctx;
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


/** Parses the cmyk() channels. */
function parseCmykTokens(ctx: ParseContext): WarColorPickerParseResult | undefined {
  const { t, a, o, done, mark, clampTo } = ctx;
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


/** Parses the lab, lch, oklab and oklch channels. */
function parseLabTokens(ctx: ParseContext): WarColorPickerParseResult | undefined {
  const { t, a, o, meta, done, name, mark, pctOrNum } = ctx;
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


/** Resolves the currentcolor keyword through the configured resolver. */
export function parseCurrentColor(
  o: WarColorPickerFormatOptions,
  done: ParseDone,
): WarColorPickerParseResult | undefined {
  const resolved = o.allowCurrentColor
    ? o.currentColorResolver?.()
    : undefined;
  if (resolved === undefined) return undefined;
  return typeof resolved === 'string'
    ? parseInner(resolved, { ...o, allowCurrentColor: false })
    : done(resolved, 'name');
}


/** Builds the helpers shared by the channel parsers of one colour function. */
export function createParseContext(
  t: Token[],
  a: number,
  meta: WarColorPickerParseMeta,
  done: ParseDone,
  o: WarColorPickerFormatOptions,
  isLegacy: boolean,
  name: string,
): ParseContext {
  return {
    t,
    a,
    meta,
    done,
    o,
    isLegacy,
    name,
    mark: (names) =>
      t.forEach((tk, i) => tk.none && meta.missing.push(names[i]!)),
    clampTo: (n, lo, hi, label) => {
      if (n < lo || n > hi) meta.clamped.push(label);
      return Math.min(hi, Math.max(lo, n));
    },
    pctOrNum: (tk, scale) => (tk.unit === '%' ? (tk.n * scale) / 100 : tk.n),
  };
}


/** Dispatches to the channel parser of the colour model. */
export function parseChannels(ctx: ParseContext): WarColorPickerParseResult | undefined {
  switch (ctx.name) {
    case 'rgb':
      return parseRgbTokens(ctx);
    case 'hsl':
    case 'hsv':
    case 'hwb':
      return parseHueTokens(ctx);
    case 'cmyk':
      return parseCmykTokens(ctx);
    case 'lab':
    case 'oklab':
    case 'lch':
    case 'oklch':
      return parseLabTokens(ctx);
    default:
      return undefined;
  }
}


/** Creates the parse metadata and the completion callback that fills it. */
export function createParseState(): { meta: WarColorPickerParseMeta; done: ParseDone } {
  const meta: WarColorPickerParseMeta = {
    clamped: [],
    missing: [],
    format: 'hex',
  };
  const done: ParseDone = (color, format) => (
    (meta.format = format),
    { color: normalize(color), meta }
  );
  return { meta, done };
}
