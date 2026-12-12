/** Domains of several value axes: shared zero and aligned ticks. */
export interface AxisDomain {
  low: number;
  high: number;
  /** Fixed ends the chart must not move. */
  fixedLow?: boolean;
  fixedHigh?: boolean;
}

const STEPS = [1, 2, 2.5, 5, 10];

/** Smallest nice step (1, 2, 2.5, 5 times a power of ten) that is at least `raw`. */
export function niceStep(raw: number): number {
  if (!(raw > 0)) return 1;
  const power = 10 ** Math.floor(Math.log10(raw));
  for (const s of STEPS) if (s * power >= raw * (1 - 1e-12)) return s * power;
  return 10 * power;
}

/** Share of the span below zero. */
const below = (d: AxisDomain) =>
  d.low < 0 && d.high > d.low ? -d.low / (d.high - d.low) : 0;

/**
 * Moves the domains so zero sits at the same relative position on all of them.
 * Domains only grow; a fixed end that would have to move is reported.
 */
export function syncZero(domains: AxisDomain[]): {
  domains: AxisDomain[];
  conflict: boolean;
} {
  const ratio = Math.max(0, ...domains.map(below));
  if (ratio <= 0 || ratio >= 0.999) return { domains, conflict: false };
  let conflict = false;
  const out = domains.map((d) => {
    const r = below(d);
    if (Math.abs(r - ratio) < 1e-9) return d;
    if (d.high <= 0) {
      // all-negative: grow the top so the zero line is at the shared position
      if (d.fixedHigh) return ((conflict = true), d);
      return { ...d, high: (-d.low * (1 - ratio)) / ratio };
    }
    if (d.fixedLow) return ((conflict = true), d);
    return { ...d, low: (-ratio * d.high) / (1 - ratio) };
  });
  return { domains: out, conflict };
}

/**
 * Secondary domain whose `count` ticks fall on the primary ticks. With
 * `zeroIndex` the tick at zero stays at the same index as the primary.
 */
export function alignDomain(
  secondary: AxisDomain,
  count: number,
  zeroIndex?: number,
): { low: number; high: number; step: number; ticks: number[] } {
  const slots = Math.max(1, count - 1);
  let step = niceStep(Math.max(secondary.high - secondary.low, 1e-12) / slots);
  for (let guard = 0; guard < 40; guard++) {
    let low: number;
    if (zeroIndex !== undefined) low = -zeroIndex * step;
    else low = Math.floor(secondary.low / step + 1e-9) * step;
    const high = low + step * slots;
    if (low <= secondary.low + 1e-9 && high >= secondary.high - 1e-9) {
      const ticks = Array.from(
        { length: slots + 1 },
        (_, i) => Math.round((low + i * step) / step) * step,
      );
      return { low, high, step, ticks };
    }
    step = niceStep(step * 1.0001 + step * 0.01);
  }
  const low = secondary.low;
  return { low, high: secondary.high, step, ticks: [low, secondary.high] };
}

/** Multiples of `step` inside the domain, free of float noise. */
export function ticksAt(low: number, high: number, step: number): number[] {
  const out: number[] = [];
  const first = Math.ceil(low / step - 1e-9);
  for (let i = first; i * step <= high + 1e-9; i++)
    out.push(Math.round(i * step * 1e9) / 1e9);
  return out;
}
