import { html, type TemplateResult } from 'lit';
import { DAY_MS } from '@warlockcode/warui-core/scheduler/civil';
import type { WarSchedulerView } from '@warlockcode/warui-core/scheduler/types';
import { goByPeriod, goToDate, goToView } from './scheduler-actions.js';
import type { SchedulerContext } from './scheduler-context.js';
import { formatPeriod } from './scheduler-format.js';
import { viewName } from './scheduler-grid.js';
import { getState } from './scheduler-state.js';
import type { WarScheduler } from './war-scheduler.js';

/** Previous, today, next, the period and the view switch. */
export function renderToolbar(
  host: WarScheduler,
  ctx: SchedulerContext,
): TemplateResult {
  const last = ctx.range.days.at(-1)!;
  const nav = (key: string, arrow: string, direction: 1 | -1) =>
    html`<button
      type="button"
      aria-label=${ctx.text(key)}
      @click=${() => goByPeriod(host, direction)}
    >
      <span class="arrow" aria-hidden="true">${arrow}</span>
    </button>`;
  return html`<div class="toolbar" part="toolbar">
    <div class="nav">
      ${nav('schedulerPrevious', '‹', -1)}
      <button
        type="button"
        @click=${() => goToDate(host, ctx.now - (ctx.now % DAY_MS))}
      >
        ${ctx.text('schedulerToday')}
      </button>
      ${nav('schedulerNext', '›', 1)}
    </div>
    <h2 class="title" part="title" aria-live="polite">
      ${formatPeriod(ctx.locale, ctx.view, ctx.range.start, last)}
    </h2>
    <div class="views" role="group" aria-label=${ctx.text('schedulerViews')}>
      ${host.views.map((view) => renderViewButton(host, ctx, view))}
    </div>
    <slot name="toolbar"></slot>
  </div>`;
}

/** One button of the view switch. */
const renderViewButton = (
  host: WarScheduler,
  ctx: SchedulerContext,
  view: WarSchedulerView,
): TemplateResult =>
  html`<button
    type="button"
    data-view=${view}
    aria-pressed=${ctx.view === view}
    @click=${() => goToView(host, view)}
  >
    ${ctx.text(`schedulerView${viewName(view)}`)}
  </button>`;

/** The dialog around the application's `details` slot. */
export function renderDetails(
  host: WarScheduler,
  ctx: SchedulerContext,
): TemplateResult {
  const state = getState(host);
  const close = () => host.closeDetails();
  return html`<dialog
    part="details"
    aria-label=${ctx.text('schedulerDetails')}
    @close=${(event: Event) => {
      if ((event.target as HTMLDialogElement).open || !state.isDetailsOpen)
        return;
      close();
    }}
  >
    <button type="button" class="details-close" @click=${close}>
      ${ctx.text('schedulerClose')}
    </button>
    <slot name="details"></slot>
  </dialog>`;
}

/** Opens or closes the native dialog to match the state. */
export function syncDetails(host: WarScheduler): void {
  const dialog = host.renderRoot.querySelector('dialog');
  if (!dialog) return;
  const open = getState(host).isDetailsOpen;
  if (open && !dialog.open) dialog.showModal?.();
  else if (!open && dialog.open) dialog.close();
}
