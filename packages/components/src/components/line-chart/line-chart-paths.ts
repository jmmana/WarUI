import { type LineDash, type XY } from './line-chart-core-types.js';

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
/** SVG path text of a marker shape centred on x, y. */
export function getMarkerPath(
  shape: string,
  x: number,
  y: number,
  r: number,
): string {
  if (shape === 'cross')
    return `M${formatNumber(x - r)} ${formatNumber(y - r)}L${formatNumber(x + r)} ${formatNumber(y + r)}M${formatNumber(x - r)} ${formatNumber(y + r)}L${formatNumber(x + r)} ${formatNumber(y - r)}`;
  if (shape === 'triangleDown')
    return `M${formatNumber(x)} ${formatNumber(y + r * 1.2)}L${formatNumber(x + r * 1.1)} ${formatNumber(y - r * 0.9)}L${formatNumber(x - r * 1.1)} ${formatNumber(y - r * 0.9)}z`;
  if (shape === 'square')
    return `M${formatNumber(x - r)} ${formatNumber(y - r)}h${formatNumber(2 * r)}v${formatNumber(2 * r)}h${formatNumber(-2 * r)}z`;
  if (shape === 'diamond')
    return `M${formatNumber(x)} ${formatNumber(y - r * 1.3)}L${formatNumber(x + r * 1.3)} ${formatNumber(y)}L${formatNumber(x)} ${formatNumber(y + r * 1.3)}L${formatNumber(x - r * 1.3)} ${formatNumber(y)}z`;
  return `M${formatNumber(x)} ${formatNumber(y - r * 1.2)}L${formatNumber(x + r * 1.1)} ${formatNumber(y + r * 0.9)}L${formatNumber(x - r * 1.1)} ${formatNumber(y + r * 0.9)}z`;
}

export { getRuns as runs };

export { getLinearPath as linearPath };

export { formatDashArray as dashArray };

export { getMarkerPath as markerPath };

export {
  getMonotonePath,
  getCardinalPath,
  getNaturalPath,
  getStepPath,
  getSeriesPath,
  monotonePath,
  cardinalPath,
  naturalPath,
  stepPath,
  seriesPath,
} from './line-chart-curves.js';
