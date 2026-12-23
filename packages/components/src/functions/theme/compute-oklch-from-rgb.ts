import { computeLinearChannel } from './compute-linear-channel.js';

/** Converts an [r, g, b] colour (0-255) to [lightness, chroma, hue] in OKLCH. */
export function computeOklchFromRgb(
  rgb: readonly [number, number, number],
): [number, number, number] {
  const r = computeLinearChannel(rgb[0]);
  const g = computeLinearChannel(rgb[1]);
  const b = computeLinearChannel(rgb[2]);

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bk = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const C = Math.hypot(a, bk);
  const H = C < 1e-6 ? 0 : ((Math.atan2(bk, a) * 180) / Math.PI + 360) % 360;
  return [L, C, H];
}
