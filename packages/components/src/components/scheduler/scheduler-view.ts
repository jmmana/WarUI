import { html, nothing, type TemplateResult } from 'lit';
import type * as Agenda from './features/agenda.js';
import type * as Month from './features/month.js';
import type * as Resources from './features/resources.js';
import { getDayColumns, type SchedulerColumn } from './scheduler-columns.js';
import type { SchedulerContext } from './scheduler-context.js';
import { renderTimeGrid } from './scheduler-grid.js';
import { getNeededFeatures } from './scheduler-load.js';
import { getState } from './scheduler-state.js';
import type { WarScheduler } from './war-scheduler.js';

/** Reads a loaded feature module of one scheduler. */
export type SchedulerFeatureLookup = <T>(name: string) => T | undefined;

/** The columns of the time grid: days, or the resources of a day. */
export function getColumns(
  host: WarScheduler,
  ctx: SchedulerContext,
  lookup: SchedulerFeatureLookup,
): SchedulerColumn[] {
  const resources =
    ctx.view === 'day' && host.resources.length
      ? lookup<typeof Resources>('resources')
      : undefined;
  return resources?.getResourceColumns(host, ctx) ?? getDayColumns(ctx);
}

/** A message in the place of the calendar, with a Retry button after a failure. */
function renderMessage(
  ctx: SchedulerContext,
  key: string,
  retry?: () => void,
): TemplateResult {
  return html`<div
    class="message"
    part="message"
    role=${retry ? 'alert' : 'status'}
  >
    <span>${ctx.text(key)}</span>
    ${
      retry
        ? html`<button type="button" part="retry" @click=${retry}>
            ${ctx.text('schedulerRetry')}
          </button>`
        : nothing
    }
  </div>`;
}

/** The shown view, or why it is not there yet. */
export function renderBody(
  host: WarScheduler,
  lookup: SchedulerFeatureLookup,
): unknown {
  const state = getState(host);
  const ctx = state.context!;
  if (state.hasFailed)
    return renderMessage(ctx, 'schedulerLoadError', () => {
      state.hasFailed = false;
      host.requestUpdate();
    });
  if (getNeededFeatures(host, ctx).some((name) => !lookup(name)))
    return renderMessage(ctx, 'schedulerLoading');
  if (state.data.hasError)
    return renderMessage(ctx, 'schedulerLoadError', () => host.refetch());
  const busy = state.data.isLoading
    ? html`<div class="busy" role="status">
        ${ctx.text('schedulerLoading')}
      </div>`
    : nothing;
  if (ctx.view === 'month')
    return [busy, lookup<typeof Month>('month')!.renderMonth(host, ctx)];
  if (ctx.view === 'agenda')
    return [busy, lookup<typeof Agenda>('agenda')!.renderAgenda(host, ctx)];
  return [busy, renderTimeGrid(host, ctx, getColumns(host, ctx, lookup))];
}
