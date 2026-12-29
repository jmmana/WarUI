import { html, nothing, type TemplateResult } from 'lit';
import { isVertical } from '../board-axis.js';
import { repeat } from 'lit/directives/repeat.js';
import { featureModule } from '../../../base/features.js';
import type { WarFeatureController } from '../../../base/features.js';
import type { KanbanHost } from '../kanban-host.js';
import type { KanbanBoardContext, KanbanSwimlane } from '../kanban-types.js';
import { renderTitleInput } from '../board-card.js';
import { renderListShell } from '../board-shell.js';
import { renderColumn, type ColumnContext } from '../board-column.js';
import { renderColumnList } from '../board-view.js';
import { getLeafColumns, hasGroups } from '../board-groups.js';
import { createBoardController } from '../board-controller.js';
import { getEmptyReason, renderEmptyBoard } from '../board-empty.js';
import {
  createBoardModel,
  getCellKey,
  type BoardModel,
} from '../board-model.js';
import { getBoardUi } from '../board-state.js';
import { getBoardText, type KanbanText } from '../kanban-text.js';
import { renderToolbar } from '../board-toolbar.js';
import { renderCustomError } from '../board-errors.js';
import { renderBoardLoading } from '../board-loading.js';

export { boardStyles as styles } from '../board-styles.js';
export { setBoardScroll } from '../board-layout.js';
export { handleRetry } from '../board-errors.js';
export { setLayoutState } from '../column-restore.js';
export { handleColumnRequest } from '../column-request.js';
export {
  setColumnCollapsed,
  setColumnPin,
  setColumnWidth,
} from '../column-actions.js';

/** Counts the cards per column for the header and footer templates. */
function computeBoardContext(model: BoardModel): KanbanBoardContext {
  let totalCards = 0;
  for (const count of model.totals.values()) totalCards += count;
  return { totals: { perColumn: model.totals, totalCards } };
}

/** Renders the loading or error state, or nothing when the board can be shown. */
function renderStatus(
  host: KanbanHost,
  text: KanbanText,
): TemplateResult | undefined {
  const custom = host.errorText
    ? renderCustomError(host, { message: host.errorText, phase: 'load' })
    : undefined;
  if (custom) return html`<div class="war-kanban-state">${custom}</div>`;
  if (host.errorText)
    return html`<div class="war-kanban-state" role="alert">
      <p>${host.errorText}</p>
      ${renderAttempts(host, text)}
      <button type="button" class="war-kanban-button" data-action="retry">
        ${text('kanbanRetry')}
      </button>
    </div>`;
  return host.loading ? renderBoardLoading(host, text) : undefined;
}

/** Says how many times Retry has failed for the whole board. */
function renderAttempts(host: KanbanHost, text: KanbanText): unknown {
  const count = getBoardUi(host).attempts.get('');
  return count ? html`<p>${text('kanbanAttempts', { count })}</p>` : nothing;
}

/** Renders the control that adds a column. */
function renderAddColumn(host: KanbanHost, text: KanbanText): unknown {
  if (!host.editable || host.readOnly || hasGroups(host)) return nothing;
  return getBoardUi(host).editing?.kind === 'new-column'
    ? html`<div class="war-kanban-add-column">
        ${renderTitleInput('', text('kanbanColumnTitle'))}
      </div>`
    : html`<button
        type="button"
        class="war-kanban-add-column war-kanban-add"
        data-action="add-column"
      >
        + ${text('kanbanAddColumn')}
      </button>`;
}

/** Renders one swimlane: its heading and, when open, a cell per column. */
function renderLane(
  context: ColumnContext,
  lane: KanbanSwimlane,
  index: number,
): TemplateResult {
  const { host, model } = context;
  const collapsed = getBoardUi(host).collapsedLanes.has(lane.id);
  const count = model.columns.reduce(
    (sum, column) =>
      sum + (model.cells.get(getCellKey(column.id, lane.id))?.length ?? 0),
    0,
  );
  return html`<section
    class="war-kanban-lane"
    part="lane"
    aria-label=${lane.title}
  >
    <h3 class="war-kanban-lane-title">
      <button
        type="button"
        data-action="toggle-lane"
        data-lane-id=${lane.id}
        aria-expanded=${String(!collapsed)}
        aria-controls=${`war-kanban-lane-${index}`}
      >
        <span class="war-kanban-chevron" aria-hidden="true">▾</span
        >${lane.title}<span class="war-kanban-count">${count}</span>
      </button>
    </h3>
    <div
      class="war-kanban-row"
      id=${`war-kanban-lane-${index}`}
      ?hidden=${collapsed && index > 0}
    >
      ${repeat(
        model.columns,
        (column) => column.id,
        (column, at) =>
          renderColumn(context, column, at, { id: lane.id, index }),
      )}
    </div>
  </section>`;
}

/** Renders the columns (or lanes), or the loading, error or empty state. */
function renderColumns(context: ColumnContext): unknown {
  const { host, text, model } = context;
  const status = renderStatus(host, text);
  if (status) return status;
  // Records of another shape are drawn once the mapping code is here.
  if (host.fieldMap && !featureModule(host, 'data')) return nothing;
  const help = html`${
    host.reorderable
      ? html`<span id="war-kanban-help" hidden>${text('kanbanHelpMove')}</span>`
      : nothing
  }${
    isVertical(host)
      ? html`<span id="war-kanban-orientation" hidden
          >${text('kanbanVerticalLayout')}</span
        >`
      : nothing
  }`;
  const reason = getEmptyReason(host, getLeafColumns(host).length);
  if (reason)
    return renderEmptyBoard(host, text, reason, renderAddColumn(host, text));
  if (model.lanes)
    return html`${help}
      <div class="war-kanban-lanes">
        ${repeat(
          model.lanes,
          (lane) => lane.id,
          (lane, index) => renderLane(context, lane, index),
        )}
      </div>
      ${renderAddColumn(host, text)}`;
  return renderListShell(
    help,
    renderColumnList(context),
    renderAddColumn(host, text),
  );
}

/** Renders the board header: the toolbar and the app header template. */
function renderHeader(
  host: KanbanHost,
  text: KanbanText,
  model: BoardModel,
): unknown {
  const header = host.showHeader
    ? host.headerTemplate?.(computeBoardContext(model))
    : null;
  return html`${renderToolbar(host, text)}${header == null ? nothing : html`<header class=${host.headerSticky ? 'war-kanban-header sticky' : 'war-kanban-header'} part="header">${header}</header>`}`;
}

/** Renders the board header, the columns or the board footer. */
export function render(
  host: KanbanHost,
  part: 'header' | 'columns' | 'footer',
  defaultWidth: number,
): unknown {
  const text = getBoardText(host);
  const model = createBoardModel(host, text('kanbanUnassigned'));
  if (part === 'header') return renderHeader(host, text, model);
  if (part === 'columns')
    return renderColumns({ host, text, model, defaultWidth });
  const footer = host.showFooter
    ? host.footerTemplate?.(computeBoardContext(model))
    : null;
  return footer == null
    ? null
    : html`<footer
        class=${host.footerSticky ? 'war-kanban-footer sticky' : 'war-kanban-footer'}
        part="footer"
        aria-live=${host.announceFooter ? 'polite' : 'off'}
      >
        ${footer}
      </footer>`;
}

/** Watches the board size, long-column scrolling and column focus once the board is loaded. */
export function createController(host: KanbanHost): WarFeatureController {
  return createBoardController(host);
}
