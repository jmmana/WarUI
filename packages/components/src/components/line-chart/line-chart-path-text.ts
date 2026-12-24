import type { LineDash, XY } from './line-chart-core-types.js';

/** Formats a coordinate with at most two decimals. */
export const formatNumber = (n: number): string =>
  String(Math.round(n * 100) / 100);

/** Splits points into runs; `connect` bridges missing points, otherwise they break the line. */
export function getRuns(
  points: readonly (XY | null)[],
  connect: boolean,
): XY[][] {
  const out: XY[][] = [];
  let run: XY[] = [];
  for (const p of points) {
    if (p) run.push(p);
    else if (!connect && run.length) {
      out.push(run);
      run = [];
    }
  }
  if (run.length) out.push(run);
  return out;
}

/** Builds the straight-segment path of a run of points. */
export function getLinearPath(run: readonly XY[]): string {
  return run
    .map((p, i) => `${i ? 'L' : 'M'}${formatNumber(p.x)} ${formatNumber(p.y)}`)
    .join('');
}

export const DASHES: Record<string, number[]> = {
  solid: [],
  dashed: [6, 4],
  dotted: [1, 4],
  dashDot: [8, 4, 1, 4],
};

/** Dash array text of a preset or custom pattern; empty for solid. */
export function formatDashArray(dash: LineDash | undefined): string {
  const list = Array.isArray(dash) ? dash : (DASHES[dash ?? 'solid'] ?? []);
  return list.join(' ');
}

/**
 * Cumulative tops per series. Stacks are keyed by `stack.id`; with `percent` every column sums to 100.
 * A missing point counts as 0 in the stack; negatives either stack on their own baseline or together.
 */
export { getRuns as runs };

export { getLinearPath as linearPath };

export { formatDashArray as dashArray };
