/** The splitter, column widths and focus in the table (split view). */
import { css, html, type ReactiveController } from 'lit';
import { getHeaderText } from '../gantt-cells.js';
import { GanttFormat } from '../gantt-format.js';
import type { WarGanttColumn } from '../gantt-types.js';
import type { GanttView } from '../gantt-view.js';
import type { WarGanttChart } from '../war-gantt-chart.js';
import {
  applyColumnWidth,
  createPaneController,
  handleGripDrag,
} from '../gantt-pane.js';
import { handleAnnounce } from '../gantt-announce.js';
import { createCollapseController, renderToggles } from '../gantt-collapse.js';
import { createBreakpointController } from '../gantt-breakpoints.js';
import { createFrozenController } from '../gantt-frozen.js';
import { createLayoutController } from '../gantt-layout-events.js';
import { createStateController } from '../gantt-layout-state.js';
import { createRowHeightController } from '../gantt-row-height.js';
import { createHeaderController } from '../gantt-header-layout.js';
import { createOrderController } from '../gantt-order.js';
import { createWheelController } from '../gantt-wheel.js';
import { createPaneModeController } from '../gantt-pane-mode.js';
import { createScrollController } from '../gantt-pane-scroll.js';
import { createSizeController } from '../gantt-size.js';
import { paneStyles } from '../gantt-pane-styles.js';
import { createTokenController } from '../gantt-tokens.js';
import { tokenStyles } from '../gantt-token-styles.js';
import { renderSplitter } from '../gantt-splitter.js';
import { setPartMessages } from '../gantt-part-messages.js';

setPartMessages();

export const styles = css`
  ${paneStyles}
  ${tokenStyles}
`;
export { getTableWidth } from '../gantt-splitter.js';
export { applyCollapse, applyExpand } from '../gantt-collapse.js';
export { applyScrollRow } from '../gantt-scroll-row.js';
export { handleLayoutCall } from '../gantt-layout-calls.js';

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

/** The handle at the end of a column header, or without one the splitter. */
export function render(
  host: WarGanttChart,
  view: GanttView,
  column?: WarGanttColumn,
) {
  return column
    ? renderGrip(host, view, column)
    : [renderSplitter(host, view), renderToggles(host, view)];
}

/** Follows focus to scroll the table, and the scroll of both panes. */
export function createController(host: WarGanttChart): ReactiveController {
  const parts = [
    createTokenController(host),
    createRowHeightController(host),
    createHeaderController(host),
    createPaneController(host),
    createPaneModeController(host),
    createScrollController(host),
    createSizeController(host),
    createCollapseController(host),
    createFrozenController(host),
    createWheelController(host),
    createOrderController(host),
    createLayoutController(host),
    createBreakpointController(host),
    createStateController(host),
  ];
  return {
    hostConnected: () => parts.forEach((part) => part.hostConnected?.()),
    hostDisconnected: () => parts.forEach((part) => part.hostDisconnected?.()),
    hostUpdate: () => parts.forEach((part) => part.hostUpdate?.()),
    hostUpdated: () => parts.forEach((part) => part.hostUpdated?.()),
  };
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
