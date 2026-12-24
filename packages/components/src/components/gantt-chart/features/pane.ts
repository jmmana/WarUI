/** The splitter, column widths and focus in the table (split view). */
import { css, html, nothing, type ReactiveController } from 'lit';
import { getHeaderText } from '../gantt-cells.js';
import { GanttFormat } from '../gantt-format.js';
import type { WarGanttColumn } from '../gantt-types.js';
import type { GanttView } from '../gantt-view.js';
import type { WarGanttChart } from '../war-gantt-chart.js';
import {
  applyColumnWidth,
  createPaneController,
  handleDividerDrag,
  handleDividerKey,
  handleGripDrag,
} from '../gantt-pane.js';
import { handleAnnounce } from '../gantt-announce.js';
import { setPartMessages } from '../gantt-part-messages.js';

setPartMessages();

export const styles = css`
  .grip-col {
    position: absolute;
    inset-block: 8px;
    inset-inline-end: 0;
    inline-size: 6px;
    border-inline-end: 2px solid var(--war-color-border);
    cursor: col-resize;
    touch-action: none;
  }
  .grip-col:hover {
    background: color-mix(in srgb, var(--war-color-primary) 40%, transparent);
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

/** The handle at the end of a column header. */
export function render(
  host: WarGanttChart,
  view: GanttView,
  column?: WarGanttColumn,
) {
  return column ? renderGrip(host, view, column) : nothing;
}

/** A drag or a key on the splitter between the panes. */
export function handleDivider(
  host: WarGanttChart,
  event: Event,
  handle: HTMLElement,
): void {
  if (event.type === 'keydown')
    return handleDividerKey(host, event as KeyboardEvent);
  handleDividerDrag(host, event as PointerEvent, handle);
}

/** Follows focus to scroll the table. */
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
  handleAnnounce(
    host,
    fmt.text('Resized', { name: getHeaderText(column, fmt), width }),
  );
  host.emitEvent('column-resize', { field: column.field, width });
}
