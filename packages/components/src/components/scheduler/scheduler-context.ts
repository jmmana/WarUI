import {
  resolveZone,
  instantToWall,
} from '@warlockcode/warui-core/datetime/zone';
import { getCultureCalendar } from '@warlockcode/warui-core/grid/culture-calendar';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import {
  DAY_MS,
  dayStart,
  fromDayKey,
  MINUTE_MS,
  parseClock,
} from '@warlockcode/warui-core/scheduler/civil';
import type { SchedulerRules } from '@warlockcode/warui-core/scheduler/edit';
import { toInstant } from '@warlockcode/warui-core/scheduler/input';
import {
  listOccurrences,
  type SchedulerExpander,
} from '@warlockcode/warui-core/scheduler/occurrences';
import {
  visibleRange,
  type SchedulerRange,
} from '@warlockcode/warui-core/scheduler/range';
import type {
  SchedulerOccurrence,
  WarSchedulerView,
} from '@warlockcode/warui-core/scheduler/types';
import { closestAttribute } from '../../base/locale-watch.js';
import { lookupMessage } from '../../base/messages.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { getState } from './scheduler-state.js';
import type { WarScheduler } from './war-scheduler.js';

/** Everything one render needs, worked out once. */
export interface SchedulerContext {
  locale: string;
  rtl: boolean;
  zone: string;
  view: WarSchedulerView;
  /** Midnight of the shown date. */
  date: number;
  firstDay: number;
  range: SchedulerRange;
  items: readonly SchedulerOccurrence[];
  rules: SchedulerRules;
  /** Minutes of one slot. */
  slot: number;
  now: number;
  text: (key: string, values?: Record<string, string | number>) => string;
}

const VIEWS: readonly string[] = [
  'day',
  'week',
  'work-week',
  'month',
  'agenda',
];
const firstDays = new Map<string, number>();

/** The first day of the week: the property, or the locale's habit. */
function getFirstDay(host: WarScheduler, locale: string): number {
  const own = host.firstDay;
  if (typeof own === 'number' && own >= 0 && own <= 6) return own;
  let day = firstDays.get(locale);
  if (day === undefined) {
    day = getCultureCalendar(locale).firstDayOfWeek;
    firstDays.set(locale, day);
  }
  return day;
}

/** The limits on booking, in wall-clock time of the shown zone. */
function getRules(host: WarScheduler, zone: string): SchedulerRules {
  const wall = (value: unknown) => {
    const instant = toInstant(value, zone);
    return instant === undefined ? NaN : instantToWall(instant, zone);
  };
  const minMinute = parseClock(host.minTime, 0);
  const max = parseClock(host.maxTime, 1440);
  const hours = host.businessHours;
  const business =
    host.businessHoursOnly && hours
      ? {
          days: hours.days ?? [1, 2, 3, 4, 5],
          from: parseClock(hours.start, 0),
          to: parseClock(hours.end, 1440),
        }
      : undefined;
  return {
    minMinute,
    maxMinute: max > minMinute ? max : 1440,
    blocked: host.blockedTimes.map((b) => ({
      from: wall(b.start),
      to: wall(b.end),
      resourceId: b.resourceId,
    })),
    business,
  };
}

/** The occurrences of the range, with the dragged one as it would become. */
function getItems(
  host: WarScheduler,
  zone: string,
  range: SchedulerRange,
  expand: SchedulerExpander | undefined,
): SchedulerOccurrence[] {
  const state = getState(host);
  const items = listOccurrences(
    state.data.events,
    zone,
    range.start,
    range.end,
    expand,
  );
  const draft = state.draft;
  if (!draft) return items;
  return items.map((item) => (item.key === draft.key ? draft.item : item));
}

/** Works out the locale, the zone, the range and the events of a render. */
export function createContext(
  host: WarScheduler,
  expand: SchedulerExpander | undefined,
  rtl: boolean,
): SchedulerContext {
  const locale = resolveLocale(
    WarUIConfig.get().locale,
    closestAttribute(host, 'lang'),
  );
  const zone = resolveZone(host.timeZone);
  const view = VIEWS.includes(host.view) ? host.view : 'week';
  const clock = toInstant(host.now, zone) ?? Date.now();
  const now = instantToWall(clock, zone);
  const date = fromDayKey(host.date) ?? dayStart(now);
  const firstDay = getFirstDay(host, locale);
  const range = visibleRange(view, date, {
    firstDay,
    workDays: host.workDays,
    agendaDays: host.agendaDays,
  });
  const slot = Math.min(240, Math.max(5, Math.floor(host.slotMinutes) || 30));
  return {
    locale,
    rtl,
    zone,
    view,
    date,
    firstDay,
    range,
    slot,
    now,
    items: getItems(host, zone, range, expand),
    rules: getRules(host, zone),
    text: (key, values) => lookupMessage(key, locale, values),
  };
}

/** Wall-clock time of a minute of a day. */
export const getWallAt = (day: number, minute: number): number =>
  day + minute * MINUTE_MS;

/** Whether the range holds today. */
export const hasToday = (ctx: SchedulerContext): boolean =>
  ctx.now >= ctx.range.start &&
  ctx.now < ctx.range.start + ctx.range.days.length * DAY_MS;
