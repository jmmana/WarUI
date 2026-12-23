import { type WarColorPickerColor, normalize } from './color.js';
import { rgbUnit, fromRgbUnit, type Vec3 } from './spaces.js';
import { parseColorOrThrow } from './color-utils.js';
import type { RgbColor } from './color-utils-types.js';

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
