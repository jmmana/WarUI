/** The placeholders of a board or a column whose data is on its way. */
import { html, type TemplateResult } from 'lit';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanText } from './kanban-text.js';

const CARDS = [3, 2, 4];

/** Renders grey blocks in place of the cards of one column. */
function renderBlocks(count: number): TemplateResult {
  return html`<div class="war-kanban-skeleton" aria-hidden="true">
    ${Array.from({ length: count }, () => html`<i></i>`)}
  </div>`;
}

/** Renders the loading board: the app's template, or skeleton columns. */
export function renderBoardLoading(
  host: KanbanHost,
  text: KanbanText,
): TemplateResult {
  const columns =
    host.skeletonColumnCount ?? (host.columns.length || CARDS.length);
  return html`<div class="war-kanban-skeletons" role="status" aria-busy="true">
    <span class="war-kanban-sr">${text('kanbanLoading')}</span>${
      host.loadingTemplate?.() ??
      Array.from({ length: columns }, (_, at) =>
        renderBlocks(host.skeletonCardCount ?? CARDS[at % CARDS.length]!),
      )
    }
  </div>`;
}

/** Renders one column that is loading; only it says it is busy. */
export function renderColumnLoading(
  host: KanbanHost,
  columnId: string,
  text: KanbanText,
): TemplateResult {
  const column = host.columns.find((item) => item.id === columnId);
  return html`<div
    class="war-kanban-column-loading"
    part="column-loading"
    role="status"
    aria-busy="true"
  >
    <span class="war-kanban-sr"
      >${text('kanbanColumnLoading', { column: column?.title ?? columnId })}</span
    >
    ${
      (column &&
        host.columnLoadingTemplate?.({
          column,
          cardCount: 0,
          isCollapsed: false,
        })) ??
      renderBlocks(host.skeletonCardCount ?? 3)
    }
  </div>`;
}

/** Marks one column as loading, or as loaded again. */
export function setColumnLoading(
  host: KanbanHost,
  columnId: string,
  isLoading: boolean,
): void {
  host.columnState = {
    ...host.columnState,
    [columnId]: isLoading ? 'loading' : 'loaded',
  };
  host.requestUpdate();
}

/** Gives the board its `setColumnLoading` method. */
export function setLoadingControl(host: KanbanHost): void {
  host.setColumnLoading = (columnId, isLoading) =>
    setColumnLoading(host, columnId, isLoading);
}

/** Says on the board itself whether it is still loading. */
export function setBoardBusy(host: KanbanHost): void {
  host.renderRoot
    .querySelector('[part="board"]')
    ?.setAttribute('aria-busy', String(Boolean(host.loading)));
}
