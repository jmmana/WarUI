import {
  inSrgbGamut,
  labToSrgb,
  oklabToSrgb,
  srgbToLab,
  srgbToOklab,
  toPolar,
  fromPolar,
  type Vec3,
} from './spaces.js';

export type WarColorPickerGamutMap = 'clip' | 'css4-chroma' | 'custom' | 'none';
export type WarColorPickerGamutMetric = 'deltaEOK' | 'deltaE2000';

const clip = (rgb: readonly number[]): Vec3 =>
  rgb.map((n) => Math.min(1, Math.max(0, n))) as Vec3;
/** Euclidean distance in Oklab. */
export function deltaEOK(a: readonly number[], b: readonly number[]): number {
  return Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
}
/** CIEDE2000 colour difference between two CIE Lab triples. */
export function deltaE2000(a: readonly number[], b: readonly number[]): number {
  const rad = (d: number) => (d * Math.PI) / 180,
    deg = (r: number) => (r * 180) / Math.PI;
  const [L1, a1, b1] = a as Vec3,
    [L2, a2, b2] = b as Vec3;
  const C1 = Math.hypot(a1, b1),
    C2 = Math.hypot(a2, b2),
    Cm = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const ap1 = (1 + G) * a1,
    ap2 = (1 + G) * a2;
  const Cp1 = Math.hypot(ap1, b1),
    Cp2 = Math.hypot(ap2, b2);
  const hp = (y: number, x: number) =>
    y === 0 && x === 0 ? 0 : (deg(Math.atan2(y, x)) + 360) % 360;
  const hp1 = hp(b1, ap1),
    hp2 = hp(b2, ap2);
  const dL = L2 - L1,
    dC = Cp2 - Cp1;
  let dh = hp2 - hp1;
  if (Cp1 * Cp2 === 0) dh = 0;
  else if (dh > 180) dh -= 360;
  else if (dh < -180) dh += 360;
  const dH = 2 * Math.sqrt(Cp1 * Cp2) * Math.sin(rad(dh / 2));
  const Lm = (L1 + L2) / 2,
    Cpm = (Cp1 + Cp2) / 2;
  let hm = hp1 + hp2;
  if (Cp1 * Cp2 === 0) hm = hp1 + hp2;
  else if (Math.abs(hp1 - hp2) <= 180) hm /= 2;
  else hm = hm < 360 ? (hm + 360) / 2 : (hm - 360) / 2;
  const T =
    1 -
    0.17 * Math.cos(rad(hm - 30)) +
    0.24 * Math.cos(rad(2 * hm)) +
    0.32 * Math.cos(rad(3 * hm + 6)) -
    0.2 * Math.cos(rad(4 * hm - 63));
  const dTheta = 30 * Math.exp(-(((hm - 275) / 25) ** 2));
  const Rc = 2 * Math.sqrt(Cpm ** 7 / (Cpm ** 7 + 25 ** 7));
  const Sl = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2);
  const Sc = 1 + 0.045 * Cpm,
    Sh = 1 + 0.015 * Cpm * T;
  const Rt = -Math.sin(rad(2 * dTheta)) * Rc;
  return Math.sqrt(
    (dL / Sl) ** 2 +
      (dC / Sc) ** 2 +
      (dH / Sh) ** 2 +
      Rt * (dC / Sc) * (dH / Sh),
  );
}
/** Distance between an unclamped colour (gamma-encoded sRGB) and its clipped version; 0 when inside the gamut. */
export function gamutDistance(
  rgb: readonly number[],
  metric: WarColorPickerGamutMetric = 'deltaEOK',
): number {
  if (inSrgbGamut(rgb)) return 0;
  const clipped = clip(rgb);
  return metric === 'deltaE2000'
    ? deltaE2000(srgbToLab(rgb), srgbToLab(clipped))
    : deltaEOK(srgbToOklab(rgb), srgbToOklab(clipped));
}
/** CSS Color 4 gamut mapping: reduce Oklch chroma until the clipped colour is within a just-noticeable difference. */
export function mapChroma(rgb: readonly number[]): Vec3 {
  if (inSrgbGamut(rgb)) return clip(rgb);
  const [L, a, b] = srgbToOklab(rgb);
  if (L >= 1) return [1, 1, 1];
  if (L <= 0) return [0, 0, 0];
  const [c0, h] = toPolar(a, b);
  const jnd = 0.02,
    eps = 0.0001;
  let lo = 0,
    hi = c0;
  let best = clip(oklabToSrgb([L, 0, 0]));
  let minInGamut = true;
  while (hi - lo > eps) {
    const mid = (lo + hi) / 2;
    const [ma, mb] = fromPolar(mid, Number.isNaN(h) ? 0 : h);
    const cand = oklabToSrgb([L, ma, mb]);
    if (minInGamut && inSrgbGamut(cand)) {
      lo = mid;
      best = cand;
      continue;
    }
    const clipped = clip(cand);
    const e = deltaEOK(srgbToOklab(clipped), [L, ma, mb]);
    if (e < jnd) {
      if (jnd - e < eps) return clipped;
      minInGamut = false;
      lo = mid;
      best = clipped;
    } else hi = mid;
  }
  return clip(best);
}
export function gamutMapRgb(
  rgb: readonly number[],
  strategy: WarColorPickerGamutMap = 'clip',
  custom?: (rgb: number[]) => number[],
): { rgb: Vec3; warning?: string } {
  if (strategy === 'none') return { rgb: rgb as Vec3 };
  if (strategy === 'css4-chroma') return { rgb: mapChroma(rgb) };
  if (strategy === 'custom' && custom) {
    const mapped = custom([...rgb]) as Vec3;
    return inSrgbGamut(mapped)
      ? { rgb: mapped }
      : {
          rgb: clip(mapped),
          warning: 'Custom gamut mapper returned an out-of-gamut colour.',
        };
  }
  return { rgb: clip(rgb) };
}
export { labToSrgb };
