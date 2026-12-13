import { gamutMapRgb, deltaEOK, type WarColorPickerGamutMap } from './gamut.js';
import {
  fromPolar,
  inSrgbGamut,
  oklabToSrgb,
  srgbToOklab,
  srgbToP3,
  PREDEFINED_SPACES,
  toPolar,
  type Vec3,
} from './spaces.js';

export type WarColorPickerMapTarget = 'srgb' | 'display-p3';
export interface WarColorPickerGamutReport {
  strategy: WarColorPickerGamutMap;
  target: WarColorPickerMapTarget;
  /** The colour as written, gamma-encoded sRGB channels (may be outside 0..1). */
  original: number[];
  /** The mapped colour in the same coordinates. */
  mapped: number[];
  inGamut: boolean;
  mappedInGamut: boolean;
  /** Oklch differences between the original and the mapped colour. */
  delta: { lightness: number; chroma: number; hue: number; deltaE: number };
  warning?: string;
}
const clip = (rgb: readonly number[]) =>
  rgb.map((n) => Math.min(1, Math.max(0, n))) as Vec3;
/** True when the sRGB-encoded channels lie inside the target gamut. */
export function inTarget(
  rgb: readonly number[],
  target: WarColorPickerMapTarget,
): boolean {
  return target === 'display-p3'
    ? srgbToP3(rgb).every((n) => n >= -1e-6 && n <= 1 + 1e-6)
    : inSrgbGamut(rgb);
}
const clipTarget = (rgb: readonly number[], target: WarColorPickerMapTarget) =>
  target === 'display-p3'
    ? PREDEFINED_SPACES['display-p3']!(clip(srgbToP3(rgb)))
    : clip(rgb);
/** Reduces Oklch chroma at constant lightness and hue until the colour fits the target gamut. */
function chromaTarget(
  rgb: readonly number[],
  target: WarColorPickerMapTarget,
): Vec3 {
  if (inTarget(rgb, target)) return [...rgb] as Vec3;
  const [l, a, b] = srgbToOklab(rgb);
  if (l >= 1 || l <= 0) return clipTarget(rgb, target);
  const [c0, h] = toPolar(a, b);
  let lo = 0,
    hi = c0;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    const [ma, mb] = fromPolar(mid, Number.isNaN(h) ? 0 : h);
    if (inTarget(oklabToSrgb([l, ma, mb]), target)) lo = mid;
    else hi = mid;
  }
  const [fa, fb] = fromPolar(lo, Number.isNaN(h) ? 0 : h);
  return oklabToSrgb([l, fa, fb]);
}
const lch = (rgb: readonly number[]) => {
  const [l, a, b] = srgbToOklab(rgb);
  const [c, h] = toPolar(a, b);
  return { l, c, h: Number.isNaN(h) ? 0 : h };
};
/** Maps a colour into a target gamut with a strategy and reports what changed. */
export function mapGamut(
  rgb: readonly number[],
  strategy: WarColorPickerGamutMap = 'css4-chroma',
  target: WarColorPickerMapTarget = 'srgb',
  custom?: (rgb: number[]) => number[],
): WarColorPickerGamutReport {
  let mapped: number[];
  let warning: string | undefined;
  if (strategy === 'none') mapped = [...rgb];
  else if (strategy === 'custom' && custom) {
    mapped = custom([...rgb]);
    if (!inTarget(mapped, target)) {
      warning = 'Custom gamut mapper returned an out-of-gamut colour.';
      mapped = clipTarget(mapped, target);
    }
  } else if (target === 'srgb') {
    const r = gamutMapRgb(rgb, strategy, custom);
    mapped = r.rgb;
    warning = r.warning;
  } else
    mapped =
      strategy === 'css4-chroma'
        ? chromaTarget(rgb, target)
        : clipTarget(rgb, target);
  const o = lch(rgb),
    m = lch(mapped);
  const dh = Math.abs(o.h - m.h);
  return {
    strategy,
    target,
    original: [...rgb],
    mapped,
    inGamut: inTarget(rgb, target),
    mappedInGamut: inTarget(mapped, target),
    delta: {
      lightness: m.l - o.l,
      chroma: m.c - o.c,
      hue: Math.min(dh, 360 - dh),
      deltaE: deltaEOK(srgbToOklab(rgb), srgbToOklab(mapped)),
    },
    ...(warning ? { warning } : {}),
  };
}
/** color(display-p3 ...) text for sRGB-encoded channels, which may exceed the sRGB range. */
export const p3Text = (rgb: readonly number[], precision = 4): string =>
  `color(display-p3 ${srgbToP3(rgb)
    .map((n) => Number(n.toFixed(precision)))
    .join(' ')})`;
