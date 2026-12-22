import { html, nothing, type TemplateResult } from 'lit';
import type { SchedulerOccurrence } from '@warlockcode/warui-core/scheduler/types';
import type { SchedulerContext } from './scheduler-context.js';
import { formatLongDay, formatTime } from './scheduler-format.js';
import type { WarScheduler } from './war-scheduler.js';

/** The colour of an event: its own, its category's or its resource's. */
export function getEventColor(
  host: WarScheduler,
  item: SchedulerOccurrence,
): string | undefined {
  const { color, category, resourceId } = item.event;
  return (
    color ??
    host.categories.find((c) => c.id === category)?.color ??
    host.resources.find((r) => r.id === resourceId)?.color
  );
}

/** When an occurrence happens, in words. */
export function formatEventTime(
  ctx: SchedulerContext,
  item: SchedulerOccurrence,
): string {
  if (item.allDay) return ctx.text('schedulerAllDay');
  const from = formatTime(ctx.locale, item.startWall);
  return `${from} – ${formatTime(ctx.locale, item.endWall)}`;
}

/** The whole description screen readers hear. */
function formatEventLabel(
  host: WarScheduler,
  ctx: SchedulerContext,
  item: SchedulerOccurrence,
): string {
  const { event } = item;
  const last = item.allDay ? item.endWall - 1 : item.endWall;
  const day = formatLongDay(ctx.locale, item.startWall);
  const end = formatLongDay(ctx.locale, last);
  return [
    event.title,
    day === end ? day : `${day} – ${end}`,
    formatEventTime(ctx, item),
    host.resources.find((r) => r.id === event.resourceId)?.title,
    host.categories.find((c) => c.id === event.category)?.label,
    event.recurrence || item.occurrence ? ctx.text('schedulerRepeats') : '',
  ]
    .filter(Boolean)
    .join(', ');
}

export interface EventLook {
  className?: string;
  style?: string;
  /** Text before the title. */
  time?: string;
  /** Show the handle that changes the end. */
  grip?: boolean;
}

/** One event as a button; clicks and keys are handled by the view. */
export function renderEvent(
  host: WarScheduler,
  ctx: SchedulerContext,
  item: SchedulerOccurrence,
  look: EventLook = {},
): TemplateResult {
  const color = getEventColor(host, item);
  const editable = !host.readonly && item.event.editable !== false;
  return html`<button
    type="button"
    part="event"
    class="event ${look.className ?? ''}"
    data-key=${item.key}
    tabindex="-1"
    style="${color ? `--event-color:${color};` : ''}${look.style ?? ''}"
    aria-label=${formatEventLabel(host, ctx, item)}
    aria-describedby=${editable ? 'hint' : nothing}
    ?data-editable=${editable}
  >
    ${look.time ? html`<span class="time">${look.time}</span>` : nothing}
    <span class="title">${item.event.title}</span>
    ${
      look.grip && editable
        ? html`<span class="grip" data-resize aria-hidden="true"></span>`
        : nothing
    }
  </button>`;
}
