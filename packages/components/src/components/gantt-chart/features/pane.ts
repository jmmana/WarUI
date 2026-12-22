/** The divider, the sideways scroll of the table and column widths (split view). */
import { css, html, nothing, type ReactiveController } from 'lit';
import { getHeaderText } from '../gantt-cells.js';
import { GanttFormat } from '../gantt-format.js';
import type { WarGanttColumn } from '../gantt-types.js';
import type { GanttView } from '../gantt-view.js';
import { computePanes } from '../gantt-viewport.js';
import type { WarGanttChart } from '../war-gantt-chart.js';
import {
  applyColumnWidth,
  applyTableScroll,
  createPaneController,
  handleDividerDrag,
  handleDividerKey,
  handleGripDrag,
} from '../gantt-pane.js';

export const styles = css`
  .divider {
    position: absolute;
    inset-block: 0;
    inset-inline-start: calc(var(--table) - 4px);
    inline-size: 8px;
    z-index: 5;
    cursor: col-resize;
    touch-action: none;
  }
  .grip-col {
    position: absolute;
    inset-block: 8px;
    inset-inline-end: 0;
    inline-size: 6px;
    border-inline-end: 2px solid var(--war-color-border);
    cursor: col-resize;
    touch-action: none;
  }
  .divider:hover,
  .divider:focus-visible,
  .grip-col:hover {
    background: color-mix(in srgb, var(--war-color-primary) 40%, transparent);
  }
  .pane-scroll {
    position: absolute;
    inset-block-end: 0;
    inset-inline-start: 0;
    inline-size: var(--table);
    z-index: 5;
    overflow: auto hidden;
    background: var(--war-color-surface);
  }
  .pane-scroll div {
    block-size: 1px;
  }
`;

/** The handle that resizes one column, at the end of its header. */
function renderGrip(
  host: WarGanttChart,
  view: GanttView,
  column: WarGanttColumn,
) {
  return html`<span
    class="grip-col"
    part="column-grip"
    role="separator"
    aria-orientation="vertical"
    aria-label=${getHeaderText(column, view.fmt)}
    aria-valuenow=${column.width ?? 120}
    aria-valuemin="40"
    tabindex="-1"
    data-field=${column.field}
    @pointerdown=${(e: PointerEvent) => handleGripDrag(host, e, column)}
  ></span>`;
}

/** The divider and, when columns do not fit, the scrollbar of the table. */
export function render(
  host: WarGanttChart,
  view: GanttView,
  column?: WarGanttColumn,
) {
  if (column) return renderGrip(host, view, column);
  if (!view.showTable || !view.showLane) return nothing;
  const { sum } = computePanes(host);
  return html`<div
      class="divider"
      part="divider"
      role="separator"
      aria-orientation="vertical"
      aria-label=${view.fmt.text('Divider')}
      aria-valuemin="80"
      aria-valuemax=${sum}
      aria-valuenow=${view.tableWidth}
      tabindex="0"
      @pointerdown=${(e: PointerEvent) => handleDividerDrag(host, e)}
      @keydown=${(e: KeyboardEvent) => handleDividerKey(host, e)}
    ></div>
    ${
      sum > view.tableWidth
        ? html`<div
            class="pane-scroll"
            part="table-scroll"
            tabindex="-1"
            aria-hidden="true"
            @scroll=${(e: Event) =>
              applyTableScroll(
                host,
                Math.abs((e.target as HTMLElement).scrollLeft),
              )}
          >
            <div style="inline-size:${sum}px"></div>
          </div>`
        : nothing
    }`;
}

/** Follows wheel and focus to scroll the table. */
export function createController(host: WarGanttChart): ReactiveController {
  return createPaneController(host);
}

/** Widens or narrows a column from the keyboard, and says its width. */
export function applyColumnStep(
  host: WarGanttChart,
  column: WarGanttColumn,
  step: number,
): void {
  const width = applyColumnWidth(host, column, (column.width ?? 120) + step);
  const fmt = new GanttFormat(host.languageTag);
  host.announce(
    fmt.text('Resized', { name: getHeaderText(column, fmt), width }),
  );
  host.emitEvent('column-resize', { field: column.field, width });
}
