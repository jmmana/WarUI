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
export const clamp = (n: number, max = 100) => Math.min(max, Math.max(0, n));
export function normalize(
  c: WarColorPickerColor,
): Required<WarColorPickerColor> {
  return {
    h: ((c.h % 360) + 360) % 360,
    s: clamp(c.s),
    v: clamp(c.v),
    a: clamp(c.a ?? 1, 1),
  };
}
export function channels(c: WarColorPickerColor): number[] {
  const { h, s, v } = normalize(c);
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round(
      ((255 * v) / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1))),
    );
  };
  return [f(5), f(3), f(1)];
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
/** Strict parser: functional RGB/HSL/HSV and short/long hexadecimal; rejects names and trailing semicolons. */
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

/** Hue in degrees for a vector from the centre; 0 is at the top, increasing clockwise. */
export function angleHue(dx: number, dy: number): number {
  return ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
}
const SIN60 = Math.sqrt(3) / 2;
/** Triangle corners for circumradius R: pure hue on top, white bottom-left, black bottom-right. */
export function triangleCorners(R: number) {
  return {
    pure: { x: 0, y: -R },
    white: { x: -SIN60 * R, y: R / 2 },
    black: { x: SIN60 * R, y: R / 2 },
  };
}
/** Barycentric weights [pure, white, black] of a point, clamped into the triangle. */
export function triangleWeights(
  x: number,
  y: number,
  R: number,
  clampInside = true,
): [number, number, number] {
  const { pure, white, black } = triangleCorners(R);
  const d =
    (white.y - black.y) * (pure.x - black.x) +
    (black.x - white.x) * (pure.y - black.y);
  const wp =
    ((white.y - black.y) * (x - black.x) +
      (black.x - white.x) * (y - black.y)) /
    d;
  const ww =
    ((black.y - pure.y) * (x - black.x) + (pure.x - black.x) * (y - black.y)) /
    d;
  let w: [number, number, number] = [wp, ww, 1 - wp - ww];
  if (clampInside) {
    w = [Math.max(0, w[0]), Math.max(0, w[1]), Math.max(0, w[2])];
    const sum = w[0] + w[1] + w[2] || 1;
    w = [w[0] / sum, w[1] / sum, w[2] / sum];
  }
  return w;
}
/** Maps triangle weights to saturation/value percentages (keeps `fallbackS` at zero value). */
export function weightsToSv(
  w: readonly [number, number, number],
  fallbackS: number,
): { s: number; v: number } {
  const v = (w[0] + w[1]) * 100;
  return {
    v,
    s: w[0] + w[1] > 1e-9 ? (w[0] / (w[0] + w[1])) * 100 : fallbackS,
  };
}
/** Position of a saturation/value pair inside the triangle. */
export function svToTriangle(s: number, v: number, R: number) {
  const { pure, white, black } = triangleCorners(R);
  const wp = (v / 100) * (s / 100),
    ww = (v / 100) * (1 - s / 100),
    wb = 1 - v / 100;
  return {
    x: wp * pure.x + ww * white.x + wb * black.x,
    y: wp * pure.y + ww * white.y + wb * black.y,
  };
}
