/* Summary figures of a sparkline series. */
import { extent, type WarSparklinePoint } from './sparkline-core-part-1.js';

export interface WarSparklineStats {
  count: number;
  first: number;
  last: number;
  min: number;
  max: number;
  delta: number;
  /** Relative change against the first value, `null` when the first value is 0. */
  ratio: number | null;
}


/** Count, ends, extremes and change of the known values of a series. */
export function getSeriesStats(
  points: readonly WarSparklinePoint[],
  from: 'first' | 'previous' = 'first',
): WarSparklineStats | undefined {
  const values = points.flatMap((p) => (p.y === null ? [] : [p.y]));
  if (!values.length) return undefined;
  const [min, max] = extent(values);
  const last = values.at(-1)!;
  const first = values[0]!;
  const base = from === 'previous' ? (values.at(-2) ?? last) : first;
  const delta = last - base;
  return {
    count: values.length,
    first,
    last,
    min,
    max,
    delta,
    ratio: base === 0 ? null : delta / Math.abs(base),
  };
}
