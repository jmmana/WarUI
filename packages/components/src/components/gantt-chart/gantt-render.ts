import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import {
  handleGridClick,
  handleGridDoubleClick,
  handleGridFocus,
  handleGridKey,
  handleGridPress,
} from './gantt-events.js';
import type { GanttFormat } from './gantt-format.js';
import { renderGridPane, renderTimelinePane } from './gantt-panes-render.js';
import { computeLayout } from './gantt-state.js';
import { computeDays } from './gantt-timeline-window.js';
import type { GanttView } from './gantt-view.js';
import { computePanes, measureLane } from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Works out the panes, the time layout and the visible days of one render. */
export function createView(host: WarGanttChart, fmt: GanttFormat): GanttView {
  const panes = computePanes(host);
  const layout = computeLayout(host, measureLane(host));
  return {
    ...panes,
    host,
    fmt,
    layout,
    days: computeDays(host, layout),
    rtl: host.viewport.isRtl,
  };
}

/** The message shown when a part of the chart could not be downloaded. */
function renderFailure(host: WarGanttChart, fmt: GanttFormat) {
  if (!host.hasFailed) return nothing;
  return html`<div class="failed" part="error" role="alert">
    ${fmt.text('LoadError')}
    <button type="button" part="retry" @click=${host.handleRetry}>
      ${fmt.text('Retry')}
    </button>
  </div>`;
}

const getFrameClass = (view: GanttView): string => {
  if (view.isStacked) return 'stacked';
  return view.showTable && view.showLane ? 'split' : '';
};

/** The panes, or the plain text table. */
function renderFrame(view: GanttView) {
  const { host, fmt } = view;
  if (host.shownView === 'text') return host.renderText(fmt);
  const isSplit = view.showTable && view.showLane && !view.isStacked;
  const panes = [
    ['grid', view.showTable ? renderGridPane(view) : nothing],
    ['splitter', isSplit ? host.renderPart('pane', view) : nothing],
    ['lane', view.showLane ? renderTimelinePane(view) : nothing],
  ] as const;
  // Keyed, so the panes change sides without being made again.
  return repeat(
    host.layout?.gridPosition === 'end' ? [...panes].reverse() : panes,
    ([name]) => name,
    ([, pane]) => pane,
  );
}

/** The whole chart. */
export function renderChart(host: WarGanttChart, fmt: GanttFormat) {
  const view = createView(host, fmt);
  return html`<div class="root" tabindex="-1">
    ${
      host.hideToolbar
        ? nothing
        : html`<div class="toolbar" part="toolbar">
            ${host.renderPart('toolbar', fmt)}<slot name="toolbar"></slot>
          </div>`
    }
    ${renderFailure(host, fmt)}
    <span class="hidden" id="keys">${fmt.text('Keys')}</span>
    <div
      class="frame ${getFrameClass(view)}"
      part="frame"
      style="--table:${view.tableWidth}px;--row:${host.rowHeight}px"
      @keydown=${(e: KeyboardEvent) => handleGridKey(host, e)}
      @click=${(e: Event) => handleGridClick(host, e)}
      @dblclick=${(e: Event) => handleGridDoubleClick(host, e)}
      @pointerdown=${(e: PointerEvent) => handleGridPress(host, e)}
      @focusin=${(e: Event) => handleGridFocus(host, e)}
    >
      ${renderFrame(view)}
    </div>
    ${host.cues?.render(host, fmt) ?? nothing}
  </div>`;
}
