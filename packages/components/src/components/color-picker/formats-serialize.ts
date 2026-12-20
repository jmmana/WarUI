import { normalize, type WarColorPickerColor } from './color.js';
import { rgbUnit, hwbFromColor, cmykFromRgb, srgbToLab, toPolar, srgbToOklab, srgbToP3 } from './spaces.js';
import { nameForHex } from './named-colors.js';
import type { WarColorPickerFormatOptions, WarColorPickerTextFormat, WarColorPickerSyntax } from './formats-types.js';
import { emitsAlpha, alphaText, formatNumber, digitsFor, hexText, hueFactor } from './formats-text.js';
import { powerless, CUSTOM_FORMATS } from './formats-registry.js';

interface FormatContext {
  c: ReturnType<typeof normalize>;
  rgb: [number, number, number];
  o: WarColorPickerFormatOptions;
  format: WarColorPickerTextFormat;
  withA: boolean;
  fn: (name: string, body: string) => string;
  legacy: (syntax: WarColorPickerSyntax | undefined) => boolean;
  tail: (sep: ', ' | ' / ') => string;
  num: (n: number, ch: string, fb: number) => string;
}


/** Builds the shared helpers used by every text-format serializer. */
function createFormatContext(
  color: WarColorPickerColor,
  format: WarColorPickerTextFormat,
  o: WarColorPickerFormatOptions,
): FormatContext {
  const c = normalize(color);
  const rgb = rgbUnit(c);
  const withA = emitsAlpha(c.a, o);
  return {
    c,
    rgb,
    o,
    format,
    withA,
    fn: (name, body) => `${name}(${body})`,
    legacy: (syntax) => syntax !== 'modern',
    tail: (sep) => (withA ? `${sep}${alphaText(c.a, o)}` : ''),
    num: (n, ch, fb) => formatNumber(n, digitsFor(o, format, ch, fb), o),
  };
}


/** Formats the CSS colour name, falling back to hex. */
function formatNameText(ctx: FormatContext): string {
  const { c, o } = ctx;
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


/** Formats the rgb()/rgba() notation. */
function formatRgbText(ctx: FormatContext): string {
  const { rgb, o, withA, legacy, fn, num, tail } = ctx;
  const leg = legacy(o.rgbSyntax);
  const pct = o.rgbChannelUnit === 'percent';
  const parts = rgb.map((n, i) =>
    pct ? `${num(n * 100, 'rgb' + i, 0)}%` : num(n * 255, 'rgb' + i, 0),
  );
  const name = leg && withA ? 'rgba' : 'rgb';
  return fn(name, parts.join(leg ? ', ' : ' ') + tail(leg ? ', ' : ' / '));
}


/** Formats the hsl, hsv and hwb notations. */
function formatHueModelText(ctx: FormatContext): string {
  const { c, o, format, withA, legacy, fn, num, tail } = ctx;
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


/** Formats the cmyk() notation. */
function formatCmykText(ctx: FormatContext): string {
  const { rgb, o, fn, num, tail } = ctx;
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


/** Formats the lab() and lch() notations. */
function formatLabText(ctx: FormatContext): string {
  const { rgb, o, format, fn, num, tail } = ctx;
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


/** Formats the oklab() and oklch() notations. */
function formatOklabText(ctx: FormatContext): string {
  const { rgb, o, format, fn, num, tail } = ctx;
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


/** Formats the color(display-p3 ...) notation. */
function formatP3Text(ctx: FormatContext): string {
  const { rgb, o, format, fn, tail } = ctx;
  return fn(
    'color',
    `display-p3 ${srgbToP3(rgb)
      .map((n) => formatNumber(n, digitsFor(o, format, 'p3', 4), o))
      .join(' ')}${tail(' / ')}`,
  );
}


/** Serialise a colour using the chosen format and options. Never mutates the colour. */
export function formatColor(
  color: WarColorPickerColor,
  format: WarColorPickerTextFormat = 'hex',
  o: WarColorPickerFormatOptions = {},
): string {
  const ctx = createFormatContext(color, format, o);
  switch (format) {
    case 'hex':
      return hexText(ctx.c, o);
    case 'name':
      return formatNameText(ctx);
    case 'rgb':
      return formatRgbText(ctx);
    case 'hsl':
    case 'hsv':
    case 'hwb':
      return formatHueModelText(ctx);
    case 'cmyk':
      return formatCmykText(ctx);
    case 'lab':
    case 'lch':
      return formatLabText(ctx);
    case 'oklab':
    case 'oklch':
      return formatOklabText(ctx);
    case 'display-p3':
      return formatP3Text(ctx);
    default: {
      const custom = CUSTOM_FORMATS.get(format);
      return custom ? custom.serialize(ctx.c) : hexText(ctx.c, o);
    }
  }
}
