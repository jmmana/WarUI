/** Overlay math of `war-bar-chart`. */
/** A repeatable pseudo-random number between -0.5 and 0.5. */
export function computeAt(seed: number, category: number, point: number) {
  const x = Math.sin(seed * 997 + category * 131 + point * 17) * 43758.5453;
  return x - Math.floor(x) - 0.5;
}

/** Round steps from at or under `low` to at or over `high`. */
export function computeDomain(low: number, high: number): [number, number] {
  const span = high - low || Math.abs(high) || 1;
  const rough = span / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].find((m) => m * power >= rough)! * power;
  return [Math.floor(low / step) * step, Math.ceil(high / step) * step];
}

/** Moves one end of a domain so zero sits at `share` of its height. */
export function computeZero(
  [low, high]: [number, number],
  share: number,
): [number, number] {
  if (share <= 0) return [0, Math.max(high, 0)];
  if (share >= 1) return [Math.min(low, 0), 0];
  const size = Math.max(-low / share, high / (1 - share));
  return [-share * size, (1 - share) * size];
}
