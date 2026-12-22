import { DAY_MS, dayStart } from '@warlockcode/warui-core/scheduler/civil';
import {
  moveOccurrence,
  resizeOccurrence,
  type SchedulerShift,
} from '@warlockcode/warui-core/scheduler/edit';
import type { SchedulerOccurrence } from '@warlockcode/warui-core/scheduler/types';
import { commitChange } from './scheduler-actions.js';
import type { SchedulerContext } from './scheduler-context.js';
import { getState } from './scheduler-state.js';
import { columnsOf, type SchedulerFeatureLookup } from './scheduler-view.js';
import type { WarScheduler } from './war-scheduler.js';

const isTimeGrid = (ctx: SchedulerContext): boolean =>
  ctx.view !== 'month' && ctx.view !== 'agenda';

/** What an arrow key shifts an event by; `undefined` when it means nothing here. */
function keyShift(
  ctx: SchedulerContext,
  item: SchedulerOccurrence,
  key: string,
): SchedulerShift | undefined {
  const sign = key === 'ArrowUp' || key === 'ArrowLeft' ? -1 : 1;
  if (key === 'ArrowLeft' || key === 'ArrowRight')
    return { days: ctx.rtl ? -sign : sign, minutes: 0 };
  if (ctx.view === 'month') return { days: sign * 7, minutes: 0 };
  if (item.allDay) return undefined;
  return { days: 0, minutes: sign * ctx.slot };
}

/** In the work week a day step goes to the next shown day, over the weekend. */
function toShownDay(
  ctx: SchedulerContext,
  item: SchedulerOccurrence,
  shift: SchedulerShift,
): SchedulerShift {
  if (ctx.view !== 'work-week' || !shift.days) return shift;
  const at = ctx.range.days.indexOf(dayStart(item.startWall));
  const target = ctx.range.days[at + shift.days];
  if (at < 0 || target === undefined) return shift;
  return { ...shift, days: (target - ctx.range.days[at]!) / DAY_MS };
}

/** The resource one column before or after, in the day view. */
function nextResource(
  host: WarScheduler,
  item: SchedulerOccurrence,
  days: number,
  lookup: SchedulerFeatureLookup,
): { resourceId?: string } | undefined {
  const ctx = getState(host).context!;
  if (ctx.view !== 'day' || !host.resources.length) return undefined;
  const columns = columnsOf(host, ctx, lookup);
  const at = columns.findIndex((c) => c.holds?.(item.event.resourceId));
  const target = columns[at + days];
  return { resourceId: target ? target.resourceId : item.event.resourceId };
}

/** Alt and an arrow move the event; Shift and an arrow move its end. */
export function nudge(
  host: WarScheduler,
  key: string,
  pressed: string,
  move: boolean,
  lookup: SchedulerFeatureLookup,
): void {
  const ctx = getState(host).context!;
  const item = ctx.items.find((i) => i.key === key);
  if (!item || item.event.editable === false) return;
  const shift = keyShift(ctx, item, pressed);
  if (!shift) return;
  if (!move) {
    const sideways = shift.days && !item.allDay && isTimeGrid(ctx);
    if (sideways) return;
    const next = resizeOccurrence(item, shift, ctx.zone, ctx.slot);
    return commitChange(host, item, next, 'resize');
  }
  const resource = shift.days
    ? nextResource(host, item, shift.days, lookup)
    : undefined;
  if (resource)
    return commitChange(host, item, item, 'move', resource.resourceId || undefined);
  const next = moveOccurrence(item, toShownDay(ctx, item, shift), ctx.zone);
  commitChange(host, item, next, 'move');
}
