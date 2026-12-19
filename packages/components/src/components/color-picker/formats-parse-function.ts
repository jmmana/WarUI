import { gamutDistance, gamutMapRgb } from './gamut.js';
import type { WarColorPickerColor } from './color.js';
import { inSrgbGamut, fromRgbUnit, PREDEFINED_SPACES, type Vec3 } from './spaces.js';
import { namedHex } from './named-colors.js';
import type { WarColorPickerTextFormat, WarColorPickerFormatOptions } from './formats-types.js';
import { alphaText } from './formats-text.js';
import { createParseState, parseHexDigits, parseCurrentColor, splitFunctionBody, parseAlphaToken, createParseContext, parseChannels } from './formats-parse-channels.js';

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

export interface Token {
  n: number;
  unit: string;
  none: boolean;
}

const NUMBER =
  /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(%|deg|grad|rad|turn)?$/;

export function token(text: string): Token | undefined {
  if (text === 'none') return { n: 0, unit: '', none: true };
  const m = NUMBER.exec(text);
  return m ? { n: Number(m[1]), unit: m[2] ?? '', none: false } : undefined;
}

export const hueDegrees = (t: Token): number | undefined =>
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
export function finishRgb(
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


export function parseInner(
  input: string,
  o: WarColorPickerFormatOptions,
): WarColorPickerParseResult | undefined {
  const text = input
    .replace(/\/\*.*?\*\//g, ' ')
    .trim()
    .toLowerCase();
  const { meta, done } = createParseState();
  const hexMatch = /^#?([\da-f]+)$/.exec(text);
  if (hexMatch && (text.startsWith('#') || o.hexPrefix === false))
    return parseHexDigits(hexMatch[1]!, done);
  if (text === 'transparent') return done({ h: 0, s: 0, v: 0, a: 0 }, 'name');
  if (text === 'currentcolor') return parseCurrentColor(o, done);
  if (/^[a-z]+$/.test(text) && o.namedColorMatch !== 'off') {
    const hex = namedHex(text);
    return hex ? done(parseInner(`#${hex}`, {})!.color, 'name') : undefined;
  }
  const m = FUNCTION.exec(text);
  if (!m) return undefined;
  const fnName = m[1]!;
  const name = fnName === 'hsb' ? 'hsv' : fnName.replace(/^(rgb|hsl)a$/, '$1');
  const split = splitFunctionBody(m[2]!);
  if (!split) return undefined;
  const { parts, alphaText, isLegacy } = split;
  if (name === 'color')
    return parseColorFunction(parts, alphaText, meta, done, o);
  if (name === 'hwb' && isLegacy) return undefined;
  const toks = parts.map(token);
  if (toks.some((t) => !t)) return undefined;
  const t = toks as Token[];
  if (t.length !== (name === 'cmyk' ? 4 : 3)) return undefined;
  const a = parseAlphaToken(alphaText, meta);
  if (a === undefined) return undefined;
  const ctx = createParseContext(t, a, meta, done, o, isLegacy, name);
  return parseChannels(ctx);
}
