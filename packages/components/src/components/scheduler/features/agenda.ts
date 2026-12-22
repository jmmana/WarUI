/** The agenda view: the days with events, as lists (loaded when first shown). */
import { css, html, type TemplateResult } from 'lit';
import { DAY_MS } from '@warlockcode/warui-core/scheduler/civil';
import type { SchedulerContext } from '../scheduler-context.js';
import { formatEventTime, renderEvent } from '../scheduler-event.js';
import { formatLongDay } from '../scheduler-format.js';
import type { WarScheduler } from '../war-scheduler.js';

export const styles = css`
  .agenda {
    max-block-size: var(--war-scheduler-height, 36rem);
    min-block-size: 8rem;
    overflow: auto;
  }
  .agenda h3 {
    position: sticky;
    inset-block-start: 0;
    margin: 0;
    padding: 0.375rem 0.75rem;
    border-block-end: 1px solid var(--war-color-border);
    background: var(--war-color-surface);
    font-size: var(--war-font-size-sm, 0.875rem);
    z-index: 1;
  }
  .agenda ul {
    margin: 0;
    padding: 0.375rem 0.75rem;
    list-style: none;
  }
  .agenda li + li {
    margin-block-start: 0.25rem;
  }
  .agenda .event {
    inline-size: 100%;
    padding: 0.375rem 0.5rem;
    font-size: var(--war-font-size-sm, 0.875rem);
    column-gap: 0.75rem;
  }
  .agenda .time {
    flex: 0 0 11rem;
  }
  @container (max-width: 30rem) {
    .agenda .time {
      flex-basis: 100%;
    }
  }
  .empty {
    margin: 0;
    padding: 2rem 1rem;
    text-align: center;
  }
`;

/** One day of the agenda. */
function renderAgendaDay(
  host: WarScheduler,
  ctx: SchedulerContext,
  day: number,
): TemplateResult | undefined {
  const items = ctx.items.filter(
    (item) =>
      item.startWall < day + DAY_MS &&
      Math.max(item.endWall, item.startWall + 1) > day,
  );
  if (!items.length) return undefined;
  return html`<section>
    <h3>${formatLongDay(ctx.locale, day)}</h3>
    <ul>
      ${items.map(
        (item) =>
          html`<li>
            ${renderEvent(host, ctx, item, { time: formatEventTime(ctx, item) })}
          </li>`,
      )}
    </ul>
  </section>`;
}

/** The events of the range, day by day. */
export function renderAgenda(
  host: WarScheduler,
  ctx: SchedulerContext,
): TemplateResult {
  const days = ctx.range.days
    .map((day) => renderAgendaDay(host, ctx, day))
    .filter(Boolean);
  return html`<div class="agenda" part="agenda">
    ${
      days.length
        ? days
        : html`<p class="empty">${ctx.text('schedulerEmpty')}</p>`
    }
  </div>`;
}
