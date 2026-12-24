import {
  createWorkCalendar,
  type WorkCalendar,
} from '@warlockcode/warui-core/gantt/calendar';
import { parseDay } from '@warlockcode/warui-core/gantt/days';
import {
  DAY_WIDTH,
  timelineRange,
  type GanttScale,
  type GanttTick,
} from '@warlockcode/warui-core/gantt/scale';
import { workingDays } from '@warlockcode/warui-core/gantt/span';
import {
  buildGanttModel,
  visibleNodes,
  type GanttModel,
  type GanttNode,
} from '@warlockcode/warui-core/gantt/tree';
import type { WarGanttChart } from './war-gantt-chart.js';

interface Cache {
  key: unknown[];
  calendar: WorkCalendar;
  model: GanttModel;
  bounds: [number, number];
}

interface RowCache {
  model: GanttModel;
  collapsed: ReadonlySet<string>;
  rows: GanttNode[];
  index: Map<GanttNode, number>;
}

export interface GanttLayout {
  dayWidth: number;
  range: GanttTick;
  /** Width of the whole timeline in pixels. */
  width: number;
}

const caches = new WeakMap<WarGanttChart, Cache>();
const rowCaches = new WeakMap<WarGanttChart, RowCache>();

/** Today as a day number, or the `today` property when it is set. */
export function getToday(host: WarGanttChart): number {
  return parseDay(host.today) ?? parseDay(new Date())!;
}

/** First day, and the day after the last one, over tasks and baselines. */
function computeBounds(model: GanttModel, today: number): [number, number] {
  let first = Infinity;
  let last = -Infinity;
  for (const node of model.nodes) {
    if (node.dated) {
      first = Math.min(first, node.start);
      last = Math.max(last, node.end);
    }
    if (node.baseline) {
      first = Math.min(first, node.baseline.start);
      last = Math.max(last, node.baseline.end);
    }
  }
  return first === Infinity ? [today, today + 1] : [first, last + 1];
}

/** The calendar and task tree of the current properties, rebuilt only when they change. */
export function getData(host: WarGanttChart): Cache {
  const { baselineStartField: start, baselineEndField: end } = host;
  const off = host.calendar?.nonWorkingDays ?? host.nonWorkingDays;
  const holidays = host.calendar?.holidays ?? host.holidays;
  const key = [host.tasks, off, holidays, start, end];
  let cache = caches.get(host);
  if (cache && key.every((value, i) => value === cache!.key[i])) return cache;
  const calendar = createWorkCalendar({ nonWorkingDays: off, holidays });
  const model = buildGanttModel(host.tasks ?? [], calendar, { start, end });
  cache = {
    key,
    calendar,
    model,
    bounds: computeBounds(model, getToday(host)),
  };
  caches.set(host, cache);
  return cache;
}

/** The rows that are not inside a collapsed summary. */
export function getRows(host: WarGanttChart): RowCache {
  const { model } = getData(host);
  let cache = rowCaches.get(host);
  if (cache?.model === model && cache.collapsed === host.collapsed)
    return cache;
  const rows = visibleNodes(model, host.collapsed);
  const index = new Map(rows.map((node, i) => [node, i]));
  cache = { model, collapsed: host.collapsed, rows, index };
  rowCaches.set(host, cache);
  return cache;
}

/** The days of `timelineRange`, when both are dates. */
function getFixedRange(host: WarGanttChart): GanttTick | undefined {
  const start = parseDay(host.timelineRange?.start);
  const end = parseDay(host.timelineRange?.end);
  if (start === undefined || end === undefined) return undefined;
  return { start, end: Math.max(start, end) + 1 };
}

/** The days shown and the pixels they take; `space` is the visible timeline width. */
export function computeLayout(host: WarGanttChart, space: number): GanttLayout {
  const scale: GanttScale = host.scale in DAY_WIDTH ? host.scale : 'day';
  const dayWidth = DAY_WIDTH[scale] * (host.zoom || 1);
  const fixed = getFixedRange(host);
  if (fixed)
    return {
      dayWidth,
      range: fixed,
      width: (fixed.end - fixed.start) * dayWidth,
    };
  let [first, last] = getData(host).bounds;
  if (host.zoomAnchor) {
    first = Math.min(first, Math.floor(host.zoomAnchor.from));
    last = Math.max(last, Math.ceil(host.zoomAnchor.to));
  }
  // A drag past the project makes room for itself.
  if (host.draft) {
    first = Math.min(first, host.draft.start);
    last = Math.max(last, host.draft.end + 1);
  }
  const range = timelineRange(
    scale,
    first,
    last,
    space / dayWidth,
    host.firstDayOfWeek,
  );
  return { dayWidth, range, width: (range.end - range.start) * dayWidth };
}

/** Working days of a node, 0 for a milestone or a task without dates. */
export function getDuration(host: WarGanttChart, node: GanttNode): number {
  return node.dated ? workingDays(getData(host).calendar, node) : 0;
}
