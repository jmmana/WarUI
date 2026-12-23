import { computeSrgbChannel } from './compute-srgb-channel.js';

/** Converts an OKLCH colour to an [r, g, b] colour (0-255). */
export function computeRgbFromOklch(L: number, C: number, H: number): [number, number, number] {
  const rad = (H * Math.PI) / 180;
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bk = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

  return [computeSrgbChannel(r), computeSrgbChannel(g), computeSrgbChannel(bk)];
}
