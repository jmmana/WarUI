import { html, nothing } from 'lit';
import { renderBackdrop } from './gantt-backdrop.js';
import {
  handleGridClick,
  handleGridFocus,
  handleGridPress,
} from './gantt-events.js';
import type { GanttFormat } from './gantt-format.js';
import { renderHeader } from './gantt-header.js';
import { handleGridKey } from './gantt-keyboard.js';
import { computeRowRange, renderRows } from './gantt-rows.js';
import { computeLayout, getRows } from './gantt-state.js';
import { renderToolbar } from './gantt-toolbar.js';
import type { GanttView } from './gantt-view.js';
import {
  computePanes,
  handleDividerDrag,
  handleDividerKey,
  measureLane,
} from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** Works out the panes, the time layout and the visible days of one render. */
export function createView(host: WarGanttChart, fmt: GanttFormat): GanttView {
  const panes = computePanes(host);
  const layout = computeLayout(host, measureLane(host));
  const { left, width, isRtl } = host.viewport;
  const margin = 300;
  const from = Math.floor((left - margin) / layout.dayWidth);
  const to = Math.ceil((left + width + margin) / layout.dayWidth);
  return {
    ...panes,
    host,
    fmt,
    layout,
    days: {
      start: layout.range.start + Math.max(0, from),
      end: Math.min(layout.range.end, layout.range.start + to),
    },
    rtl: isRtl,
  };
}

/** The handle between the table and the timeline. */
function renderDivider(view: GanttView) {
  if (!view.showTable || !view.showLane) return nothing;
  const { host } = view;
  return html`<div
    class="divider"
    part="divider"
    role="separator"
    aria-orientation="vertical"
    aria-label=${view.fmt.text('Divider')}
    aria-valuemin="80"
    aria-valuemax=${computePanes(host).sum}
    aria-valuenow=${view.tableWidth}
    tabindex="0"
    @pointerdown=${(e: PointerEvent) => handleDividerDrag(host, e)}
    @keydown=${(e: KeyboardEvent) => handleDividerKey(host, e)}
  ></div>`;
}

/** The tree grid: headers, then the rows in view over the time background. */
function renderGrid(view: GanttView) {
  const { host, fmt } = view;
  const { rows } = getRows(host);
  const height = rows.length * host.rowHeight;
  const { start, end } = computeRowRange(
    view,
    host.viewport.top,
    host.viewport.height,
  );
  const width = view.tableWidth + (view.showLane ? view.layout.width : 0);
  return html`<div
    class="scroller"
    part="scroller"
    role="treegrid"
    aria-label=${host.label || fmt.text('Label')}
    aria-rowcount=${rows.length + 1}
    aria-readonly=${String(host.readonly)}
    @scroll=${host.handleScroll}
    @keydown=${(e: KeyboardEvent) => handleGridKey(host, e)}
    @click=${(e: Event) => handleGridClick(host, e)}
    @pointerdown=${(e: PointerEvent) => handleGridPress(host, e)}
    @focusin=${(e: Event) => handleGridFocus(host, e)}
  >
    <div class="canvas" role="presentation" style="width:${width}px">
      ${renderHeader(view)}
      <div class="body" role="rowgroup" style="height:${height}px">
        ${
          view.showLane
            ? renderBackdrop(
                view,
                start * host.rowHeight,
                (end - start) * host.rowHeight,
              )
            : nothing
        }
        ${renderRows(view, start, end)}
        ${view.showLane ? host.renderLinks(view, start, end) : nothing}
      </div>
    </div>
    ${rows.length ? nothing : html`<p class="empty">${fmt.text('Empty')}</p>`}
  </div>`;
}

/** The whole chart. */
export function renderChart(host: WarGanttChart, fmt: GanttFormat) {
  const view = createView(host, fmt);
  return html`${renderToolbar(host, fmt)}
    ${
      host.hasFailed
        ? html`<div class="failed" part="error" role="alert">
            ${fmt.text('LoadError')}
            <button type="button" part="retry" @click=${host.handleRetry}>
              ${fmt.text('Retry')}
            </button>
          </div>`
        : nothing
    }
    <span class="hidden" id="keys">${fmt.text('Keys')}</span>
    <div
      class="frame"
      part="frame"
      style="--table:${view.tableWidth}px;--row:${host.rowHeight}px"
    >
      ${
        host.shownView === 'text'
          ? host.renderText(fmt)
          : html`${renderGrid(view)}${renderDivider(view)}`
      }
    </div>`;
}
