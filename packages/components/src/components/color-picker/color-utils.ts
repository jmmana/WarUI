import { type Vec3, fromPolar, oklabToSrgb, labToSrgb, fromRgbUnit, hwbFromColor, rgbUnit, srgbToLab, srgbToOklab, toPolar, colorFromHwb } from './spaces.js';
import { normalize, type WarColorPickerColor, parseColor as parseStrict, serializeColor } from './color.js';
import { gamutMapRgb } from './gamut.js';
import { namedHex } from './named-colors.js';
import type { ParseErrorCode, ColorParseResult, ColorFormat, ColorParseError } from './color-utils-types.js';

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

export { colorFromHwb };
export type { ColorFormat, RgbColor, HslColor, OklchColor, HexString, ColorValueMap, ColorValue, WarColorPickerOptions, WarColorChangeEvent, ParseErrorCode, ColorParseError, ColorParseResult } from './color-utils-types.js';
export type { ContrastAlgorithm } from './color-utils-contrast.js';
export { relativeLuminance, WCAG2, registerContrastAlgorithm, contrastRatio, meetsContrast, suggestAccessible, toRgbObject } from './color-utils-contrast.js';
