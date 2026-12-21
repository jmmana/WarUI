/** Supported serialization formats. */
import type { WarColorPickerTextFormat } from './formats.js';
export type WarColorPickerFormat = WarColorPickerTextFormat;
type BaseFormat = 'hex' | 'rgb' | 'hsl' | 'hsv';
/** HSV channels use degrees, percentages and unit opacity. */
export interface WarColorPickerColor {
  h: number;
  s: number;
  v: number;
  a?: number;
}
export type WarColorPickerValue = string | WarColorPickerColor;
/** Limits a number to the range 0 to max. @exception default-path */
export const clamp = (n: number, max = 100) => Math.min(max, Math.max(0, n));
/** Wraps the hue into 0-360 and clamps the other channels, filling the alpha. @exception default-path */
export function normalize(
  c: WarColorPickerColor,
): Required<WarColorPickerColor> {
  return {
    h: c.h >= 0 && c.h < 360 ? c.h : ((c.h % 360) + 360) % 360,
    s: clamp(c.s),
    v: clamp(c.v),
    a: clamp(c.a ?? 1, 1),
  };
}
/** Stays in the core because the public API or its teardown runs channels synchronously. @exception sync-public-contract */
export function channels(c: WarColorPickerColor): number[] {
  const { h, s, v } = normalize(c);
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round(
      ((255 * v) / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1))),
    );
  };
  return [f(5), f(3), f(1)];
/** Stays in the core because the public API or its teardown runs fromChannels synchronously. @exception sync-public-contract */
}
function fromChannels(
  r: number,
  g: number,
  b: number,
  a = 1,
): WarColorPickerColor {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    delta = max - min;
  const h =
    delta === 0
      ? 0
      : max === r
        ? ((g - b) / delta) % 6
        : max === g
          ? (b - r) / delta + 2
          : (r - g) / delta + 4;
  return normalize({
    h: h * 60,
    s: max === 0 ? 0 : (delta / max) * 100,
    v: max * 100,
    a,
  });
}
/** Strict parser: functional RGB/HSL/HSV and short/long hexadecimal; rejects names and trailing semicolons. @exception default-path */
export function parseColor(
  value: WarColorPickerValue,
): WarColorPickerColor | undefined {
  if (typeof value !== 'string') {
    return [value.h, value.s, value.v, value.a ?? 1].every(Number.isFinite)
      ? normalize(value)
      : undefined;
  }
  const text = value.trim().toLowerCase();
  if (/^#[\da-f]{3,8}$/.test(text)) {
    let digits = text.slice(1);
    if (digits.length === 3 || digits.length === 4)
      digits = [...digits].map((c) => c + c).join('');
    if (digits.length !== 6 && digits.length !== 8) return undefined;
    return fromChannels(
      parseInt(digits.slice(0, 2), 16),
      parseInt(digits.slice(2, 4), 16),
      parseInt(digits.slice(4, 6), 16),
      digits.length === 8 ? parseInt(digits.slice(6), 16) / 255 : 1,
    );
  }
  const match = /^(rgb|hsl|hsv)a?\(([^)]+)\)$/.exec(text);
  if (!match) return undefined;
  const parts = match[2]!.trim().split(/\s*[,/]\s*|\s+/);
  if (
    parts.length < 3 ||
    parts.length > 4 ||
    parts.some((p) => !/^[+-]?(?:\d+\.?\d*|\.\d+)%?$/.test(p))
  )
    return undefined;
  const nums = parts.map((p) => Number.parseFloat(p));
  const a = parts[3]?.endsWith('%') ? nums[3]! / 100 : (nums[3] ?? 1);
  if (a < 0 || a > 1) return undefined;
  if (match[1] === 'rgb') {
    const rgb = nums
      .slice(0, 3)
      .map((n, i) => (parts[i]!.endsWith('%') ? (n * 255) / 100 : n));
    if (rgb.some((n) => n < 0 || n > 255)) return undefined;
    return fromChannels(rgb[0]!, rgb[1]!, rgb[2]!, a);
  }
  const [h, s, third] = nums as [number, number, number];
  if (s < 0 || s > 100 || third < 0 || third > 100) return undefined;
  if (match[1] === 'hsv') return normalize({ h, s, v: third, a });
  const v = third + (s * Math.min(third, 100 - third)) / 100;
  /** Stays in the core because the public API or its teardown runs serializeColor synchronously. @exception sync-public-contract */
  return normalize({ h, s: v === 0 ? 0 : 200 * (1 - third / v), v, a });
}
export function serializeColor(
  color: WarColorPickerColor,
  format: BaseFormat = 'hex',
): string {
  const c = normalize(color),
    rgb = channels(c);
  const rounded = (n: number) => Math.round(n * 1000) / 1000;
  if (format === 'hex')
    return (
      '#' +
      [...rgb, ...(c.a < 1 ? [Math.round(c.a * 255)] : [])]
        .map((n) => n.toString(16).padStart(2, '0'))
        .join('')
    );
  if (format === 'rgb')
    return `rgb${c.a < 1 ? 'a' : ''}(${rgb.join(', ')}${c.a < 1 ? `, ${rounded(c.a)}` : ''})`;
  let s = c.s,
    third = c.v;
  if (format === 'hsl') {
    third = c.v * (1 - c.s / 200);
    s =
      third === 0 || third === 100
        ? 0
        : ((c.v - third) / Math.min(third, 100 - third)) * 100;
  }
  return `${format}${c.a < 1 ? 'a' : ''}(${rounded(c.h)}, ${rounded(s)}%, ${rounded(third)}%${c.a < 1 ? `, ${rounded(c.a)}` : ''})`;
}
