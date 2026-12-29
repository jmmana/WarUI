/** One load per column at a time: the newest wins and the older one is aborted. */
import { getSignal, handleAbort } from './data-save.js';
import type { KanbanItemsQuery } from './data-types.js';
import type { KanbanHost } from './kanban-host.js';

const running = new WeakMap<KanbanHost, Map<string, AbortController>>();
let sequence = 0;

/** What one load of a column is told apart by. */
export interface ColumnRequest {
  readonly signal: AbortSignal;
  readonly key: string;
  /** Lets go of the request once it has answered. */
  readonly release: () => void;
}

/** Starts the load of a column, aborting the one still running for it. */
export function getColumnRequest(
  host: KanbanHost,
  query: KanbanItemsQuery,
): ColumnRequest {
  const { columnId } = query;
  let columns = running.get(host);
  if (!columns) running.set(host, (columns = new Map<string, AbortController>()));
  columns.get(columnId)?.abort();
  const controller = new AbortController();
  columns.set(columnId, controller);
  const board = getSignal(host, 'load');
  const onBoardAbort = (): void => controller.abort();
  board.addEventListener('abort', onBoardAbort, { once: true });
  const key = `${columnId}:${++sequence}`;
  let isDone = false;
  controller.signal.addEventListener('abort', () => {
    if (!isDone) host.onRequestAborted?.({ columnId, requestKey: key, query });
  });
  return {
    signal: controller.signal,
    key,
    release: () => {
      isDone = true;
      board.removeEventListener('abort', onBoardAbort);
    },
  };
}

/** Cancels every load that has not answered; saves keep going. */
export function handleAbortPending(host: KanbanHost): void {
  handleAbort(host, 'load');
  host.loading = false;
  host.requestUpdate();
}
