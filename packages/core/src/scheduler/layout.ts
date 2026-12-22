import { DAY_MS, MINUTE_MS } from './civil.js';
import type { SchedulerOccurrence } from './types.js';

/** A timed occurrence placed in one day column; minutes are after midnight. */
export interface SchedulerBlock {
  item: SchedulerOccurrence;
  from: number;
  to: number;
  /** Position among the blocks that overlap it, and how many there are. */
  lane: number;
  lanes: number;
}

/** An occurrence placed across the cells of one row of days (inclusive indexes). */
export interface SchedulerBar {
  item: SchedulerOccurrence;
  first: number;
  last: number;
  lane: number;
  /** It goes on before or after this row. */
  before: boolean;
  after: boolean;
}

/** Whether it belongs in the all-day strip: all day, or a day long or more. */
export const isLong = (item: SchedulerOccurrence): boolean =>
  item.allDay || item.endMs - item.startMs >= DAY_MS;

/** Gives each block of a cluster of overlapping ones the first free lane. */
function placeCluster(cluster: SchedulerBlock[], minimum: number): void {
  const ends: number[] = [];
  for (const block of cluster) {
    let lane = ends.findIndex((end) => end <= block.from);
    if (lane < 0) lane = ends.length;
    ends[lane] = Math.max(block.to, block.from + minimum);
    block.lane = lane;
  }
  for (const block of cluster) block.lanes = ends.length;
}

/**
 * Places the timed occurrences of one day side by side where they overlap.
 * `minimum` is the shortest length, in minutes, a block takes up on screen.
 */
export function layoutDay(
  items: readonly SchedulerOccurrence[],
  day: number,
  minimum = 15,
): SchedulerBlock[] {
  const blocks = items
    .filter((item) => !isLong(item))
    .filter((item) => item.startWall < day + DAY_MS)
    .filter((item) => Math.max(item.endWall, item.startWall + 1) > day)
    .map((item) => ({
      item,
      from: Math.max(0, (item.startWall - day) / MINUTE_MS),
      to: Math.min(1440, (item.endWall - day) / MINUTE_MS),
      lane: 0,
      lanes: 1,
    }))
    .sort((a, b) => a.from - b.from || b.to - a.to);
  let cluster: SchedulerBlock[] = [];
  let end = -1;
  for (const block of blocks) {
    if (block.from >= end && cluster.length) {
      placeCluster(cluster, minimum);
      cluster = [];
    }
    cluster.push(block);
    end = Math.max(end, block.to, block.from + minimum);
  }
  if (cluster.length) placeCluster(cluster, minimum);
  return blocks;
}

/** Places occurrences as bars over consecutive or filtered days, longest first. */
export function layoutRow(
  items: readonly SchedulerOccurrence[],
  days: readonly number[],
): SchedulerBar[] {
  const bars: SchedulerBar[] = [];
  for (const item of items) {
    const end = Math.max(item.endWall, item.startWall + 1);
    const touches = (day: number) =>
      item.startWall < day + DAY_MS && end > day;
    const first = days.findIndex(touches);
    if (first < 0) continue;
    let last = days.length - 1;
    while (!touches(days[last]!)) last--;
    const before = item.startWall < days[first]!;
    const after = end > days[last]! + DAY_MS;
    bars.push({ item, first, last, lane: 0, before, after });
  }
  bars.sort((a, b) => a.first - b.first || b.last - a.last);
  const lanes: number[] = [];
  for (const bar of bars) {
    let lane = lanes.findIndex((last) => last < bar.first);
    if (lane < 0) lane = lanes.length;
    lanes[lane] = bar.last;
    bar.lane = lane;
  }
  return bars;
}

/**
 * Keeps at most `max` lanes: where a day has more, its last lane gives way to
 * the count of hidden events.
 */
export function limitRow(
  bars: readonly SchedulerBar[],
  columns: number,
  max: number,
): { shown: SchedulerBar[]; more: number[] } {
  const over = Array.from({ length: columns }, (_, i) =>
    bars.some((b) => b.lane >= max && b.first <= i && b.last >= i),
  );
  const shown = bars.filter((bar) => {
    if (bar.lane >= max) return false;
    if (bar.lane < max - 1) return true;
    return !over.slice(bar.first, bar.last + 1).some(Boolean);
  });
  const more = over.map((_, i) => {
    const has = (b: SchedulerBar) => b.first <= i && b.last >= i;
    return bars.filter(has).length - shown.filter(has).length;
  });
  return { shown, more };
}
