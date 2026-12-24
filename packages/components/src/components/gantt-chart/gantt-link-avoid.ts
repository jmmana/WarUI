/**
 * A line that goes round the bars: along the edges between rows, where there
 * is none, and down one upright stretch that is clear of every row it passes.
 */
import type { DiagramPoint } from '@warlockcode/warui-core/diagram/model';
import { computeChannel, type Span } from './gantt-link-channel.js';
import { getRows } from './gantt-state.js';
import { computePlace, type GanttView } from './gantt-view.js';

/** What the lines drawn before this one already use. */
export interface Channels {
  upright: { x: number; low: number; high: number }[];
  level: { y: number; low: number; high: number }[];
}

/** Nothing used yet: one for each drawing. */
export const createChannels = (): Channels => ({ upright: [], level: [] });

export interface AvoidEnds {
  a: DiagramPoint;
  b: DiagramPoint;
  /** 1 when the line leaves or enters to the right, -1 to the left. */
  out: 1 | -1;
  into: 1 | -1;
  rows: readonly [number, number];
}

/** The x of the bars of the rows strictly between two, with room around. */
function getBars(view: GanttView, first: number, last: number): Span[] {
  const { rows } = getRows(view.host);
  const { draft } = view.host;
  return rows.slice(first + 1, last).flatMap((node) => {
    const span = draft?.id === node.id ? draft : node;
    if (!node.dated) return [];
    const { x, width } = computePlace(view, span.start, span.end);
    const room = node.type === 'milestone' ? 12 : 4;
    return [[x - room, x + width + room] as const];
  });
}

/** A level run a little off those it would lie on, as far as the gap allows. */
function computeLevel(
  view: GanttView,
  channels: Channels,
  y: number,
  ends: readonly [number, number],
): number {
  const spacing = view.host.linkSegmentSpacing ?? 4;
  const [low, high] = [Math.min(...ends), Math.max(...ends)];
  // Bars are 18 pixels tall and centred: the rest of the row is the gap.
  const reach = Math.max(0, (view.host.rowHeight - 18) / 2 - 1);
  const isTaken = (at: number) =>
    channels.level.some(
      (run) =>
        Math.abs(run.y - at) < spacing && run.low < high && run.high > low,
    );
  let found = y;
  for (let step = 1; isTaken(found) && step * spacing <= reach; step++) {
    found = y + step * spacing;
    if (isTaken(found)) found = y - step * spacing;
  }
  channels.level.push({ y: found, low, high });
  return found;
}

/** An x clear of the bars between the two rows and of the lines beside. */
function computeUpright(
  view: GanttView,
  channels: Channels,
  [first, last]: readonly [number, number],
  wanted: number,
): number {
  const spacing = view.host.linkSegmentSpacing ?? 4;
  const [low, high] = [first, last].map(
    (row) => (row + 0.5) * view.host.rowHeight,
  ) as [number, number];
  const used = channels.upright
    .filter((run) => run.low < high && run.high > low)
    .map((run) => [run.x - spacing, run.x + spacing] as const);
  const x = computeChannel([...getBars(view, first, last), ...used], wanted);
  channels.upright.push({ x, low, high });
  return x;
}

/** The corners of the line, or `undefined` when the budget is not enough. */
export function computeAvoidRoute(
  view: GanttView,
  { a, b, out, into, rows }: AvoidEnds,
  channels: Channels,
): DiagramPoint[] | undefined {
  const { host } = view;
  const [from, to] = rows;
  const [first, last] = [Math.min(from, to), Math.max(from, to)];
  if (from === to || last - first > (host.linkRoutingBudget ?? 5000))
    return undefined;
  const down = to > from ? 1 : -1;
  const half = host.rowHeight / 2;
  const start = a.x + out * host.linkStubLength;
  const end = b.x + into * host.linkStubLength;
  const x = computeUpright(view, channels, [first, last], end);
  const near = computeLevel(view, channels, a.y + down * half, [start, x]);
  const far =
    last - first === 1
      ? near
      : computeLevel(view, channels, b.y - down * half, [x, end]);
  return [
    a,
    { x: start, y: a.y },
    { x: start, y: near },
    { x, y: near },
    { x, y: far },
    { x: end, y: far },
    { x: end, y: b.y },
    b,
  ];
}
