/** Composites an RGBA colour over an opaque [r, g, b] background. */
export function computeCompositeColor(
  fg: { r: number; g: number; b: number; a: number },
  bg: readonly [number, number, number],
): [number, number, number] {
  const a = Math.min(1, Math.max(0, fg.a));
  const mix = (f: number, b: number) =>
    Math.round(Math.min(255, Math.max(0, f * a + b * (1 - a))));
  return [mix(fg.r, bg[0]), mix(fg.g, bg[1]), mix(fg.b, bg[2])];
}
