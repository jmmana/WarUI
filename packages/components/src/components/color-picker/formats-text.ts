import { type WarColorPickerColor, normalize } from './color.js';
import { rgbUnit } from './spaces.js';
import type { WarColorPickerTextFormat, WarColorPickerRoundingMode, WarColorPickerFormatOptions, WarColorPickerHueUnit } from './formats-types.js';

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

export function digitsFor(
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

export const hueFactor: Record<WarColorPickerHueUnit, number> = {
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


export function alphaText(a: number, o: WarColorPickerFormatOptions): string {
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

export function emitsAlpha(a: number, o: WarColorPickerFormatOptions): boolean {
  if (o.alphaOutput === 'never') return false;
  return o.alphaOutput === 'always' || a < 1;
}

export function hexText(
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
