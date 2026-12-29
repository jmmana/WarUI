import { getLeafColumns } from './board-groups.js';
import { getBoardUi } from './board-state.js';
import { setOwned } from './data-access.js';
import { getViews } from './data-fields.js';
import {
  getPageQuery,
  handlePageAnswer,
  handlePageShown,
  handlePagingReset,
} from './data-paging.js';
import { getColumnRequest } from './data-requests.js';
import { getSignal, handleAbort, handleAdapterCall } from './data-save.js';
import { getBoardText } from './kanban-text.js';
import type { KanbanItemsQuery } from './data-types.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanCard, KanbanColumn } from './kanban-types.js';

/** Returns the message and status an error carries, when it has them. */
function parseError(error: unknown): { message: string; status?: number } {
  const { message, status } = (error ?? {}) as Record<string, unknown>;
  return {
    message: typeof message === 'string' ? message : '',
    ...(typeof status === 'number' ? { status } : {}),
  };
}

/** Puts the loaded cards of one column in place of the ones it had. */
function setColumnCards(
  host: KanbanHost,
  columnId: string,
  loaded: readonly KanbanCard[],
  isAppended: boolean,
): void {
  const views = getViews(host, loaded);
  const ids = new Set(views.map((card) => card.id));
  if (isAppended) {
    // A part read while the server changed may repeat cards already shown.
    const known = new Set(host.viewCards.map((card) => card.id));
    host.viewCards = setOwned([
      ...host.viewCards,
      ...views.filter((card) => !known.has(card.id)),
    ]);
    return;
  }
  const rest = host.viewCards.filter(
    (card) => card[host.columnKeyField] !== columnId && !ids.has(card.id),
  );
  host.viewCards = setOwned([...rest, ...views]);
}

/** Loads the cards of one column; a failure shows in that column only. */
export async function loadColumnItems(
  host: KanbanHost,
  query: KanbanItemsQuery,
): Promise<void> {
  const { signal, key, release } = getColumnRequest(host, query);
  const { columnId } = query;
  try {
    const loaded = await handleAdapterCall(
      host,
      'loadItems',
      query,
      signal,
      key,
    );
    if (signal.aborted) return;
    const others = { ...host.columnErrors };
    delete others[columnId];
    host.columnErrors = others;
    const cards = handlePageAnswer(host, query, loaded);
    setColumnCards(host, columnId, cards, query.cursor !== undefined);
    handlePageShown(host, columnId);
  } catch (error) {
    if (signal.aborted) return;
    host.columnErrors = {
      ...host.columnErrors,
      [columnId]: { ...parseError(error), phase: 'load', cause: error, query },
    };
  } finally {
    release();
  }
}

/** After a retry that failed again, gives Retry the focus it had. */
async function focusBoardRetry(host: KanbanHost): Promise<void> {
  if (!getBoardUi(host).attempts.get('')) return;
  await host.updateComplete;
  const active = host.ownerDocument.activeElement;
  if (active && active !== host.ownerDocument.body && active !== host) return;
  host.renderRoot
    .querySelector<HTMLElement>('.war-kanban-state [data-action="retry"]')
    ?.focus();
}

/** Loads the columns; false when the answer is no longer wanted or the load failed. */
async function loadColumnList(
  host: KanbanHost,
  signal: AbortSignal,
): Promise<boolean> {
  if (!host.dataAdapter!.loadColumns) return true;
  host.loading = !host.columns.length;
  try {
    const columns = await handleAdapterCall(
      host,
      'loadColumns',
      undefined,
      signal,
    );
    if (signal.aborted) return false;
    host.columns = setOwned([...(columns as readonly KanbanColumn[])]);
    host.loading = false;
    getBoardUi(host).attempts.delete('');
    return true;
  } catch (error) {
    if (signal.aborted) return false;
    const { message, status } = parseError(error);
    host.loading = false;
    host.errorText = message || getBoardText(host)('kanbanBoardError');
    host.emit('error', {
      phase: 'load',
      status,
      retryable: true,
      cause: error,
    });
    void focusBoardRetry(host);
    return false;
  }
}

/** Loads everything again, dropping the answers of an earlier load. */
export async function loadBoard(host: KanbanHost): Promise<void> {
  handleAbort(host, 'load');
  if (!host.dataAdapter) return;
  const signal = getSignal(host, 'load');
  host.errorText = undefined;
  host.columnErrors = undefined;
  // The board's own count of retries stays until a load succeeds.
  const { attempts } = getBoardUi(host);
  const tries = attempts.get('');
  attempts.clear();
  if (tries) attempts.set('', tries);
  handlePagingReset(host);
  if (!(await loadColumnList(host, signal))) return;
  if (!host.dataAdapter?.loadItems) return;
  await Promise.all(
    getLeafColumns(host).map((column) =>
      loadColumnItems(host, getPageQuery(host, column.id)),
    ),
  );
}
