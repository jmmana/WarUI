import { DAY_MS, fromDayKey } from '@warlockcode/warui-core/scheduler/civil';
import type { SchedulerContext } from './scheduler-context.js';

/** What is under the pointer. */
export interface SchedulerSpot {
  day: number;
  /** Column of the time grid. */
  col?: number;
  /** Minutes after midnight; absent over the all-day strip and the month. */
  minute?: number;
}

/** Whether `x` falls between the sides of an element. */
const isWithin = (box: DOMRect, x: number): boolean =>
  x >= box.left && x < box.right;

/** The day of the month view under a point. */
function getDayAt(
  root: ParentNode,
  x: number,
  y: number,
): SchedulerSpot | undefined {
  for (const cell of root.querySelectorAll<HTMLElement>('[data-day]')) {
    const box = cell.getBoundingClientRect();
    if (isWithin(box, x) && y >= box.top && y < box.bottom)
      return { day: fromDayKey(cell.dataset['day']!)! };
  }
  return undefined;
}

/** The column and time of the time grid under a point. */
export function getSpotAt(
  root: ParentNode,
  ctx: SchedulerContext,
  days: readonly number[],
  x: number,
  y: number,
): SchedulerSpot | undefined {
  if (ctx.view === 'month') return getDayAt(root, x, y);
  const cells = [...root.querySelectorAll<HTMLElement>('.all-day-cell')];
  const col = cells.findIndex((c) => isWithin(c.getBoundingClientRect(), x));
  const slots = root.querySelector('.slots');
  if (col < 0 || !slots) return undefined;
  const day = days[col]!;
  if (y < cells[col]!.getBoundingClientRect().bottom) return { day, col };
  const box = slots.getBoundingClientRect();
  const { minMinute, maxMinute } = ctx.rules;
  const share = Math.min(1, Math.max(0, (y - box.top) / box.height));
  return { day, col, minute: minMinute + share * (maxMinute - minMinute) };
}

/** Days and snapped minutes from one spot to another. */
export function computeShift(
  from: SchedulerSpot,
  to: SchedulerSpot,
  slot: number,
): { days: number; minutes: number } {
  const minutes =
    from.minute === undefined || to.minute === undefined
      ? 0
      : Math.round((to.minute - from.minute) / slot) * slot;
  return { days: (to.day - from.day) / DAY_MS, minutes };
}

/** Scrolls the time grid when the pointer is at its top or bottom edge. */
export function handleEdgeScroll(root: ParentNode, y: number): void {
  const scroller = root.querySelector('.scroller');
  if (!scroller) return;
  const box = scroller.getBoundingClientRect();
  if (y > box.bottom - 24) scroller.scrollTop += 16;
  else if (y < box.top + 100 && y > box.top) scroller.scrollTop -= 16;
}
