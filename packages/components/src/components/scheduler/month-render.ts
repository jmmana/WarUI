import { html, nothing, type TemplateResult } from 'lit';
import { DAY_MS, toDayKey } from '@warlockcode/warui-core/scheduler/civil';
import {
  isLong,
  layoutRow,
  limitRow,
  type SchedulerBar,
} from '@warlockcode/warui-core/scheduler/layout';
import type { SchedulerContext } from './scheduler-context.js';
import { renderEvent } from './scheduler-event.js';
import { formatLongDay, formatTime, formatWall } from './scheduler-format.js';
import { getState } from './scheduler-state.js';
import type { WarScheduler } from './war-scheduler.js';

const getMonthIndex = (wall: number) => new Date(wall).getUTCMonth();

/** The day that holds the tab stop: the last focused one, if still in this month. */
export function getActiveDay(
  host: WarScheduler,
  ctx: SchedulerContext,
): number {
  const day = getState(host).day;
  return day !== undefined && getMonthIndex(day) === getMonthIndex(ctx.date)
    ? day
    : ctx.date;
}

/** Whether a day is inside the chosen span. */
function isSelected(host: WarScheduler, day: number): boolean {
  const selection = getState(host).selection;
  return (
    !!selection && selection.startWall < day + DAY_MS && selection.endWall > day
  );
}

/** A bar that begins in a day cell. */
function renderBar(
  host: WarScheduler,
  ctx: SchedulerContext,
  bar: SchedulerBar,
): TemplateResult {
  const long = isLong(bar.item);
  return renderEvent(host, ctx, bar.item, {
    className: `bar ${long ? '' : 'single'} ${bar.before ? 'before' : ''} ${bar.after ? 'after' : ''}`,
    style: `--lane:${bar.lane};--span:${bar.last - bar.first + 1};`,
    time: long ? '' : formatTime(ctx.locale, bar.item.startWall),
    grip: bar.item.allDay && !bar.after,
  });
}

/** One day of the month with its number, its bars and what it hides. */
function renderDay(
  host: WarScheduler,
  ctx: SchedulerContext,
  day: number,
  bars: readonly SchedulerBar[],
  hidden: number,
): TemplateResult {
  const today = day === ctx.now - (ctx.now % DAY_MS);
  const outside = getMonthIndex(day) !== getMonthIndex(ctx.date);
  const more = ctx.text('schedulerMore', { count: hidden });
  return html`<div
    role="gridcell"
    part="day"
    class="month-day ${today ? 'today' : ''} ${outside ? 'outside' : ''}"
    data-day=${toDayKey(day)}
    tabindex=${day === getActiveDay(host, ctx) ? 0 : -1}
    aria-label=${formatLongDay(ctx.locale, day)}
    aria-selected=${isSelected(host, day)}
  >
    <span class="number" aria-hidden="true">${new Date(day).getUTCDate()}</span>
    ${bars.map((bar) => renderBar(host, ctx, bar))}
    ${
      hidden
        ? html`<button
            type="button"
            part="more"
            class="more"
            data-more=${toDayKey(day)}
            aria-label="${more}, ${formatLongDay(ctx.locale, day)}"
          >
            ${more}
          </button>`
        : nothing
    }
  </div>`;
}

/** One week row. */
function renderWeek(
  host: WarScheduler,
  ctx: SchedulerContext,
  days: readonly number[],
): TemplateResult {
  const max = Math.max(1, host.maxEventsPerDay);
  const { shown, more } = limitRow(layoutRow(ctx.items, days), 7, max);
  const lanes = Math.max(0, ...shown.map((bar) => bar.lane + 1));
  return html`<div role="row" class="week" style="--lanes:${lanes}">
    ${days.map((day, col) =>
      renderDay(
        host,
        ctx,
        day,
        shown.filter((bar) => bar.first === col),
        more[col]!,
      ),
    )}
  </div>`;
}

/** The weeks of a month under their weekday names. */
export function renderMonth(
  host: WarScheduler,
  ctx: SchedulerContext,
): TemplateResult {
  const { days } = ctx.range;
  const weeks = Array.from({ length: days.length / 7 }, (_, i) =>
    days.slice(i * 7, i * 7 + 7),
  );
  return html`<div
    class="month"
    role="grid"
    part="grid"
    aria-label=${ctx.text('schedulerViewMonth')}
  >
    <div role="row" class="week">
      ${weeks[0]!.map(
        (day) =>
          html`<div
            role="columnheader"
            part="column-header"
            class="weekday"
            aria-label=${formatWall(ctx.locale, day, { weekday: 'long' })}
          >
            ${formatWall(ctx.locale, day, { weekday: 'short' })}
          </div>`,
      )}
    </div>
    ${weeks.map((week) => renderWeek(host, ctx, week))}
  </div>`;
}
