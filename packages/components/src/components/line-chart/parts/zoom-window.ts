/**
 * The window of the x axis as two fractions of the full axis, from the side
 * the first category is on.
 */
import { isKnownZone } from './time-zone.js';
import type { LineChartHost } from '../line-chart-host.js';
import type { LineScene } from '../line-chart-scene.js';
import type { WarLineChartViewportEnd } from '../line-chart-zoom-types.js';
import { getRangePosition } from './area-range.js';
import { lineParts } from '../line-chart-parts.js';

export type Span = [number, number];

/** The full x axis of one render: its values and where each category sits. */
export interface ZoomAxis {
  keys: readonly string[];
  /** Values at the two ends of the axis. */
  first: number;
  last: number;
  getShare: (index: number) => number;
  isTime: boolean;
}

/** Reads the axis from the scene before any zoom. */
export function createZoomAxis(chart: LineChartHost, scene: LineScene) {
  const { cats: keys, xAt, left, pw, time } = scene;
  const n = keys.length;
  const isEdge = chart.xAxis?.placement === 'edge' && n > 1;
  const at = (index: number) =>
    time ? lineParts.time!.getInstant(chart, keys[index]!)! : index;
  const pad = time || isEdge ? 0 : 0.5;
  const first = at(0) - pad;
  const last = at(n - 1) + pad;
  const getShare = (index: number) => (xAt(index) - left) / pw;
  return { keys, first, last, getShare, isTime: !!time } satisfies ZoomAxis;
}

/** The zone dates are read and written in: `xAxis.timeZone` of a time axis. */
export function getAxisZone(chart: LineChartHost, axis: ZoomAxis): string {
  const zone = axis.isTime ? chart.xAxis?.timeZone : undefined;
  return zone && isKnownZone(zone) ? zone : 'UTC';
}

/** The value at a fraction of the axis. */
export const getValueAt = (axis: ZoomAxis, share: number): number =>
  axis.first + share * (axis.last - axis.first);

/** The fraction of one end of `viewport`; `side` is 0 for `from`, 1 for `to`. */
export function getEndShare(
  axis: ZoomAxis,
  end: WarLineChartViewportEnd | undefined,
  side: 0 | 1,
): number {
  if (end === null || end === undefined) return side;
  const { keys, first, last, isTime } = axis;
  let value = typeof end === 'number' ? end : NaN;
  if (typeof end === 'string') {
    const index = keys.indexOf(end);
    if (index >= 0) return axis.getShare(index) + getHalfSlot(axis, side);
    value = isTime ? Date.parse(end) : getRangePosition(end, keys);
  }
  const share = (value - first) / (last - first);
  return Number.isFinite(share) ? share : side;
}

/** Half a category towards the end a key closes, so it shows in full. */
function getHalfSlot({ keys, first, isTime }: ZoomAxis, side: 0 | 1) {
  if (isTime || first === 0) return 0;
  return (side - 0.5) / keys.length;
}

/** How narrow and how wide the window may be. */
export interface SpanLimits {
  min: number;
  max: number;
  bounds: Span;
}

/** Holds a window to the range limits around `anchor`, then inside the bounds. */
export function getClampedSpan(
  [from, to]: Span,
  { min, max, bounds }: SpanLimits,
  anchor = 0.5,
): Span {
  const room = bounds[1] - bounds[0];
  const width = to - from;
  const next = Math.min(
    room,
    Math.max(Math.min(min, max), Math.min(max, width)),
  );
  const share = width ? (anchor - from) / width : 0.5;
  const start = Math.max(
    bounds[0],
    Math.min(bounds[1] - next, anchor - share * next),
  );
  return [start, start + next];
}

/** The first category at or after a fraction of the axis. */
export function getFirstIndexFrom(axis: ZoomAxis, share: number): number {
  let low = 0;
  let high = axis.keys.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (axis.getShare(middle) < share) low = middle + 1;
    else high = middle;
  }
  return low;
}

/** The first and last category inside a window; first > last when none is. */
export const getShownRange = (axis: ZoomAxis, [from, to]: Span): Span => [
  getFirstIndexFrom(axis, from - 1e-9),
  getFirstIndexFrom(axis, to + 1e-9) - 1,
];
