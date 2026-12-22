import { html, nothing } from 'lit';
import { GANTT_SCALES } from '@warlockcode/warui-core/gantt/scale';
import type { GanttFormat } from './gantt-format.js';
import type { WarGanttChart } from './war-gantt-chart.js';

const LABELS = { day: 'Day', week: 'Week', month: 'Month', quarter: 'Quarter' };

/** A toolbar button. */
function renderButton(
  label: string,
  run: () => void,
  content: unknown = label,
  pressed?: boolean,
) {
  return html`<button
    type="button"
    part="button"
    aria-label=${content === label ? nothing : label}
    title=${content === label ? nothing : label}
    aria-pressed=${pressed === undefined ? nothing : String(pressed)}
    @click=${run}
  >
    ${content}
  </button>`;
}

/** The pane switch of a narrow chart. */
function renderPanes(host: WarGanttChart, fmt: GanttFormat) {
  if (!host.isNarrow || host.shownView === 'text') return nothing;
  const isTable = host.shownView === 'table';
  return html`${renderButton(
    fmt.text('ShowTable'),
    () => host.chooseView('table'),
    undefined,
    isTable,
  )}
  ${renderButton(
    fmt.text('ShowTimeline'),
    () => host.chooseView('timeline'),
    undefined,
    !isTable,
  )}`;
}

/** Zoom and date buttons, which only the timeline needs. */
function renderTimeControls(host: WarGanttChart, fmt: GanttFormat) {
  if (host.shownView === 'text' || host.shownView === 'table') return nothing;
  return html`<select
      part="scale"
      aria-label=${fmt.text('Scale')}
      @change=${(event: Event) =>
        host.chooseScale((event.target as HTMLSelectElement).value)}
    >
      ${GANTT_SCALES.map(
        (scale) =>
          html`<option value=${scale} ?selected=${host.scale === scale}>
            ${fmt.text(LABELS[scale])}
          </option>`,
      )}
    </select>
    ${renderButton(fmt.text('ZoomOut'), () => host.zoomOut(), '−')}
    ${renderButton(fmt.text('ZoomIn'), () => host.zoomIn(), '+')}
    ${renderButton(fmt.text('Fit'), () => host.zoomToFit())}
    ${renderButton(fmt.text('Today'), () => host.scrollToToday())}`;
}

/** The toolbar above the chart. */
export function renderToolbar(host: WarGanttChart, fmt: GanttFormat) {
  if (host.hideToolbar) return nothing;
  return html`<div class="toolbar" part="toolbar">
    ${renderPanes(host, fmt)} ${renderTimeControls(host, fmt)}
    ${renderButton(fmt.text('ExpandAll'), () => host.expandAll(), '⊞')}
    ${renderButton(fmt.text('CollapseAll'), () => host.collapseAll(), '⊟')}
    ${renderButton(
      fmt.text('TextView'),
      () => host.toggleTextView(),
      undefined,
      host.shownView === 'text',
    )}
    <slot name="toolbar"></slot>
  </div>`;
}
