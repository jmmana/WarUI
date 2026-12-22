import {
  DAY_MS,
  fromDayKey,
  toDayKey,
  weekStart,
} from '@warlockcode/warui-core/scheduler/civil';
import { stepDate } from '@warlockcode/warui-core/scheduler/range';
import { goToDate, goToView, selectSpan, send } from './scheduler-actions.js';
import { getState } from './scheduler-state.js';
import type { WarScheduler } from './war-scheduler.js';

/** The `data-*` value on the event's path. */
function pathData(event: Event, name: string): string | undefined {
  for (const node of event.composedPath())
    if (node instanceof HTMLElement && node.dataset[name] !== undefined)
      return node.dataset[name];
  return undefined;
}

const wholeDays = (from: number, to: number) => ({
  startWall: from,
  endWall: to + DAY_MS,
  allDay: true,
});

/** "+N more" opens the day; a click on a day books it. */
export function handleMonthClick(host: WarScheduler, event: Event): void {
  const more = pathData(event, 'more');
  if (more !== undefined) {
    if (!send(host, 'more-click', { date: more })) return;
    goToDate(host, fromDayKey(more)!);
    goToView(host, 'day');
    return;
  }
  const day = fromDayKey(pathData(event, 'day') ?? '');
  if (day === undefined) return;
  getState(host).day = day;
  selectSpan(host, wholeDays(day, day));
}

/** Where a key takes the focused day. */
function nextDay(
  host: WarScheduler,
  day: number,
  key: string,
): number | undefined {
  const ctx = getState(host).context!;
  const side = ctx.rtl ? -1 : 1;
  const moves: Record<string, () => number> = {
    ArrowLeft: () => day - side * DAY_MS,
    ArrowRight: () => day + side * DAY_MS,
    ArrowUp: () => day - 7 * DAY_MS,
    ArrowDown: () => day + 7 * DAY_MS,
    Home: () => weekStart(day, ctx.firstDay),
    End: () => weekStart(day, ctx.firstDay) + 6 * DAY_MS,
    PageUp: () => stepDate('month', day, -1),
    PageDown: () => stepDate('month', day, 1),
  };
  return moves[key]?.();
}

/** Keys on a day of the month; leaving the month shows the next one. */
export function handleMonthKey(
  host: WarScheduler,
  event: KeyboardEvent,
): void {
  if (pathData(event, 'more') !== undefined) return;
  const day = fromDayKey(pathData(event, 'day') ?? '');
  if (day === undefined) return;
  const state = getState(host);
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    return selectSpan(host, wholeDays(day, day));
  }
  const next = nextDay(host, day, event.key);
  if (next === undefined) return;
  event.preventDefault();
  const ctx = state.context!;
  const sameMonth =
    new Date(next).getUTCMonth() === new Date(ctx.date).getUTCMonth();
  if (!sameMonth && !goToDate(host, next)) return;
  state.day = next;
  state.focusNext = `[data-day="${toDayKey(next)}"]`;
  host.requestUpdate();
}
