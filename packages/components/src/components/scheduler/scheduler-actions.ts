import { wallToInstant } from '@warlockcode/warui-core/datetime/zone';
import { toDayKey } from '@warlockcode/warui-core/scheduler/civil';
import { refuseSpan } from '@warlockcode/warui-core/scheduler/edit';
import { writeDays, writeTimes } from '@warlockcode/warui-core/scheduler/input';
import { stepDate } from '@warlockcode/warui-core/scheduler/range';
import type {
  SchedulerOccurrence,
  WarSchedulerEvent,
  WarSchedulerView,
} from '@warlockcode/warui-core/scheduler/types';
import { formatLongDay, formatTime } from './scheduler-format.js';
import { getState, type SchedulerSpan } from './scheduler-state.js';
import type {
  WarSchedulerChangeDetail,
  WarSchedulerEventDetail,
  WarSchedulerSlotDetail,
} from './scheduler-types.js';
import type { WarScheduler } from './war-scheduler.js';

/** Sends a `war-*` event; false when a listener canceled it. */
export function emitEvent(
  host: WarScheduler,
  name: string,
  detail: unknown,
  cancelable = true,
): boolean {
  return host.dispatchEvent(
    new CustomEvent(`war-${name}`, {
      detail,
      bubbles: true,
      composed: true,
      cancelable,
    }),
  );
}

/** Shows another date for the user, unless a listener keeps the current one. */
export function setShownDate(host: WarScheduler, wall: number): boolean {
  const ctx = getState(host).context!;
  const date = toDayKey(wall);
  const previous = toDayKey(ctx.date);
  if (date === previous) return false;
  if (!emitEvent(host, 'date-change', { date, previous })) return false;
  getState(host).selection = undefined;
  host.date = date;
  return true;
}

/** Shows another view for the user, unless a listener keeps the current one. */
export function setShownView(
  host: WarScheduler,
  view: WarSchedulerView,
): boolean {
  const previous = getState(host).context!.view;
  if (view === previous) return false;
  if (!emitEvent(host, 'view-change', { view, previous })) return false;
  const state = getState(host);
  state.selection = undefined;
  state.cursor = { col: 0, row: 0 };
  state.scrolled = '';
  host.view = view;
  return true;
}

/** One period back or forward. */
export function setShownPeriod(host: WarScheduler, direction: 1 | -1): boolean {
  const ctx = getState(host).context!;
  return setShownDate(
    host,
    stepDate(ctx.view, ctx.date, direction, host.agendaDays),
  );
}

/** The times of a span as events report them. */
function formatSpan(
  host: WarScheduler,
  span: SchedulerSpan,
): WarSchedulerSlotDetail {
  const { allDay, resourceId } = span;
  const zone = getState(host).context!.zone;
  const iso = (wall: number) =>
    `${new Date(wallToInstant(wall, zone)).toISOString().slice(0, 19)}Z`;
  const times = allDay
    ? writeDays(span.startWall, span.endWall)
    : { start: iso(span.startWall), end: iso(span.endWall) };
  return { ...times, allDay, resourceId };
}

/** Says why a span cannot be booked. */
function handleRefusal(host: WarScheduler, span: SchedulerSpan): boolean {
  const state = getState(host);
  const reason = refuseSpan(span, state.context!.rules, span.resourceId);
  if (!reason) return false;
  const name = reason[0]!.toUpperCase() + reason.slice(1);
  state.live.announce(state.context!.text(`schedulerRefused${name}`));
  return true;
}

/** Opens the details dialog when the application slotted content for it. */
export function openDetails(host: WarScheduler): void {
  if (!host.querySelector(':scope > [slot="details"]')) return;
  getState(host).isDetailsOpen = true;
  host.requestUpdate();
}

/** The user chose free time, to create an event. */
export function setSelectedSpan(host: WarScheduler, span: SchedulerSpan): void {
  if (host.readonly || handleRefusal(host, span)) return;
  const state = getState(host);
  const allowed = emitEvent(host, 'slot-select', formatSpan(host, span));
  state.selection = allowed ? span : undefined;
  if (allowed) openDetails(host);
  host.requestUpdate();
}

/** The times and data of one occurrence as events report them. */
function formatItem(
  host: WarScheduler,
  item: SchedulerOccurrence,
): WarSchedulerEventDetail {
  return {
    ...formatSpan(host, { ...item, resourceId: item.event.resourceId }),
    event: item.event,
    occurrence: item.occurrence,
  };
}

/** The user chose an event. */
export function openEvent(host: WarScheduler, key: string): void {
  const item = getState(host).context!.items.find((i) => i.key === key);
  if (!item) return;
  if (emitEvent(host, 'event-click', formatItem(host, item))) openDetails(host);
}

/** The events to save after `after` replaces the occurrence `before`. */
function getChangedEvents(
  host: WarScheduler,
  before: SchedulerOccurrence,
  after: SchedulerOccurrence,
  resourceId: string | undefined,
): { changed: WarSchedulerEvent; series?: WarSchedulerEvent } {
  const { event, occurrence } = before;
  const zone = getState(host).context!.zone;
  const times = after.allDay
    ? writeDays(after.startWall, after.endWall)
    : writeTimes(event, after.startMs, after.endMs, zone);
  const changed = { ...event, ...times, resourceId };
  if (!occurrence || !event.recurrence) return { changed };
  const exceptions = [...(event.recurrence.exceptions ?? []), occurrence];
  return {
    changed: {
      ...changed,
      id: `${event.id}~${occurrence}`,
      recurrence: undefined,
    },
    series: { ...event, recurrence: { ...event.recurrence, exceptions } },
  };
}

/** Says where an event went. */
function emitAnnouncement(
  host: WarScheduler,
  item: SchedulerOccurrence,
  kind: 'move' | 'resize',
): void {
  const state = getState(host);
  const { locale, text } = state.context!;
  const wall = kind === 'move' ? item.startWall : item.endWall;
  const day = formatLongDay(locale, item.allDay ? item.startWall : wall);
  const when = item.allDay ? day : `${day} ${formatTime(locale, wall)}`;
  const key = kind === 'move' ? 'schedulerMoved' : 'schedulerResized';
  state.live.announce(text(key, { title: item.event.title, when }));
}

/** The user moved or resized an event: tell the application, then keep it. */
export function applyChange(
  host: WarScheduler,
  before: SchedulerOccurrence,
  after: SchedulerOccurrence,
  kind: 'move' | 'resize',
  resourceId = before.event.resourceId,
): void {
  const same =
    before.startMs === after.startMs &&
    before.endMs === after.endMs &&
    resourceId === before.event.resourceId;
  if (same || handleRefusal(host, { ...after, resourceId })) return;
  const events = getChangedEvents(host, before, after, resourceId);
  const detail: WarSchedulerChangeDetail = {
    ...formatSpan(host, { ...after, resourceId }),
    event: before.event,
    occurrence: before.occurrence,
    kind,
    ...events,
  };
  if (!emitEvent(host, 'event-change', detail)) return;
  const { series, changed } = events;
  const next = series ? [series, changed] : [changed];
  const state = getState(host);
  state.focusNext = `[data-key="${CSS.escape(series ? changed.id : before.key)}"]`;
  state.data.replace(before.event.id, next);
  emitAnnouncement(host, after, kind);
}
