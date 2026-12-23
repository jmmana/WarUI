/** Converts a linear-light value (0-1) to an sRGB channel (0-255). */
export function computeSrgbChannel(linear: number): number {
  const clamped = Math.min(1, Math.max(0, linear));
  const c =
    clamped <= 0.0031308
      ? 12.92 * clamped
      : 1.055 * clamped ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(255, Math.max(0, c * 255)));
}
