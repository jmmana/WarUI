/**
 * A line that goes round the bars: along the edges between rows, where there
 * is none, and down one upright stretch that is clear of every row it passes.
 */
import { getRowCentre } from './gantt-row-centre.js';
import { getRowTop } from './gantt-row-geometry.js';
import type { DiagramPoint } from '@warlockcode/warui-core/diagram/model';
import { computeChannel, type Span } from './gantt-link-channel.js';
import { getRows } from './gantt-state.js';
import { computePlace, type GanttView } from './gantt-view.js';

/** A drawn stretch; its `keys` name the bar edges its lines start or end at. */
interface Run {
  low: number;
  high: number;
  keys: readonly string[];
}

/** What the lines drawn before this one already use. */
interface Channels {
  upright: (Run & { x: number })[];
  level: (Run & { y: number })[];
}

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

/** True when two lines start or end at the same edge of a bar. */
const isKin = (run: Run, keys: readonly string[]): boolean =>
  run.keys.some((key) => keys.includes(key));

/**
 * The height of a level run: the one its bar edge already has, or a free one
 * of the gap between the rows. A gap with no lane left gives `y` itself.
 */
function computeLevel(
  view: GanttView,
  channels: Channels,
  y: number,
  ends: readonly [number, number],
  keys: readonly string[],
): number {
  const spacing = Math.max(1, view.host.linkSegmentSpacing ?? 4);
  const [low, high] = [Math.min(...ends), Math.max(...ends)];
  // Bars are 18 pixels tall and centred: the rest of the row is the gap.
  const reach = Math.max(0, (view.host.rowHeight - 18) / 2 - 1);
  const lanes = [y];
  for (let at = spacing; at <= reach; at += spacing) lanes.push(y + at, y - at);
  const shared = channels.level.find(
    (run) => Math.abs(run.y - y) <= reach && isKin(run, keys),
  );
  if (shared) lanes.unshift(shared.y);
  const found =
    lanes.find((at) =>
      channels.level.every(
        (run) =>
          Math.abs(run.y - at) >= spacing ||
          (run.y === at && isKin(run, keys)) ||
          run.low >= high ||
          run.high <= low,
      ),
    ) ?? y;
  channels.level.push({ y: found, low, high, keys });
  return found;
}

/**
 * An x for an upright stretch, clear of `blocked` and of the lines beside; a
 * line of the same bar edge is joined instead.
 */
function computeUpright(
  view: GanttView,
  channels: Channels,
  ends: readonly [number, number],
  wanted: number,
  keys: readonly string[],
  blocked: readonly Span[],
): number {
  const spacing = Math.max(1, view.host.linkSegmentSpacing ?? 4);
  const [low, high] = [Math.min(...ends), Math.max(...ends)];
  const beside = channels.upright.filter(
    (run) => run.low < high && run.high > low,
  );
  const taken = [
    ...blocked,
    ...beside
      .filter((run) => !isKin(run, keys))
      .map((run) => [run.x - spacing, run.x + spacing] as const),
  ];
  const free = computeChannel(taken, wanted);
  const x =
    beside.find(
      (run) =>
        isKin(run, keys) &&
        Math.abs(run.x - free) < spacing &&
        computeChannel(taken, run.x) === run.x,
    )?.x ?? free;
  channels.upright.push({ x, low, high, keys });
  return x;
}

/** The heights under the source and over the target: one for rows that touch. */
function computeLevels(
  view: GanttView,
  channels: Channels,
  turns: {
    wanted: readonly [number, number];
    run: readonly [number, number, number];
    keys: readonly [readonly string[], readonly string[]];
    isNext: boolean;
  },
): [number, number] {
  const { wanted, keys, isNext } = turns;
  const [start, across, end] = turns.run;
  const near = computeLevel(
    view,
    channels,
    wanted[0],
    [start, across],
    isNext ? keys.flat() : keys[0],
  );
  if (isNext) return [near, near];
  return [
    near,
    computeLevel(view, channels, wanted[1], [across, end], keys[1]),
  ];
}

interface Turn {
  point: DiagramPoint;
  side: 1 | -1;
  toward: 1 | -1;
  room: number;
  keys: readonly string[];
}

/** A short stretch beside a bar, never back over the edge it starts at. */
function computeTurn(
  view: GanttView,
  channels: Channels,
  { point, side, toward, room, keys }: Turn,
): number {
  return computeUpright(
    view,
    channels,
    [point.y, point.y + toward * view.host.rowHeight * 0.75],
    point.x + side * view.host.linkStubLength,
    keys,
    side === 1 ? [[-Infinity, point.x + room]] : [[point.x - room, Infinity]],
  );
}

/** The two short stretches of a line: where it leaves and where it enters. */
const computeTurns = (
  view: GanttView,
  channels: Channels,
  [leave, enter]: readonly [Turn, Turn],
) =>
  [
    computeTurn(view, channels, leave),
    computeTurn(view, channels, enter),
  ] as const;

/** The line from `a` to `b` over its three uprights and two level runs. */
const formatCorners = (
  [a, b]: readonly [DiagramPoint, DiagramPoint],
  [start, across, end]: readonly [number, number, number],
  [near, far]: readonly [number, number],
): DiagramPoint[] => [
  a,
  { x: start, y: a.y },
  { x: start, y: near },
  { x: across, y: near },
  { x: across, y: far },
  { x: end, y: far },
  { x: end, y: b.y },
  b,
];

/** The corners of the line, or `undefined` when the budget is not enough. */
function computeAvoidRoute(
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
  const getHalf = (at: number) => getRowCentre(host, at) - getRowTop(host, at);
  const leave = [`${from}:${out}`];
  const enter = [`${to}:${into}`];
  const [start, end] = computeTurns(view, channels, [
    { point: a, side: out, toward: down, room: 2, keys: leave },
    {
      point: b,
      side: into,
      toward: down === 1 ? -1 : 1,
      room: host.linkArrowSize + 1,
      keys: enter,
    },
  ]);
  const x = computeUpright(
    view,
    channels,
    [getRowCentre(host, first), getRowCentre(host, last)],
    end,
    [...leave, ...enter],
    getBars(view, first, last),
  );
  const isNext = last - first === 1;
  const across = isNext ? end : x;
  const [near, far] = computeLevels(view, channels, {
    wanted: [a.y + down * getHalf(from), b.y - down * getHalf(to)],
    run: [start, across, end],
    keys: [leave, enter],
    isNext,
  });
  return formatCorners([a, b], [start, across, end], [near, far]);
}

/** The routes of one drawing: each line keeps clear of those before it. */
export function createRouter() {
  const channels: Channels = { upright: [], level: [] };
  return (view: GanttView, ends: AvoidEnds) =>
    computeAvoidRoute(view, ends, channels);
}

export type Router = ReturnType<typeof createRouter>;
