import type { WarFeatureController } from '../../../base/features.js';
import { getBoardUi } from '../board-state.js';
import { isOwned, setOwned } from '../data-access.js';
import { loadBoard, loadColumnItems } from '../data-load.js';
import { handleAbort } from '../data-save.js';
import { getRecordDetail, getViewCards, setViewCards } from '../data-fields.js';
import type { KanbanCard } from '../kanban-types.js';
import type { KanbanDataAdapter, KanbanItemsQuery } from '../data-types.js';
import { getSession } from '../interact-session.js';
import { getKanbanHost, type KanbanHost } from '../kanban-host.js';
import type { WarKanban } from '../war-kanban.js';

/** Loads the board of an element again, for its `refresh` method. */
export function handleRefresh(element: WarKanban): void {
  void loadBoard(getKanbanHost(element));
}

/** Warns, in development, that the app's cards are replaced by the adapter's. */
function handleAppCards(host: KanbanHost): void {
  if (host.adapterMode === 'hybrid' || !host.cards.length) return;
  if (isOwned(host.cards)) return;
  const { development } = host.constructor as unknown as {
    development: boolean;
  };
  if (development)
    console.warn(
      'WarKanban: `cards` and `dataAdapter` cannot be combined; set adapter-mode="hybrid"',
    );
}

/** Aborts the calls of the adapter replaced and starts over with the new one. */
function handleSwap(host: KanbanHost, isFirst: boolean): void {
  // The first adapter found here may already be saving what the user did before
  // this code arrived: only a replaced adapter drops calls and history.
  if (!isFirst) {
    handleAbort(host, 'load');
    handleAbort(host, 'save');
    getBoardUi(host).pending.clear();
    const session = getSession(host);
    if (session) session.history = undefined;
  }
  if (!host.dataAdapter) return;
  if (isFirst) handleAppCards(host);
  if (host.adapterMode !== 'hybrid') {
    if (host.dataAdapter.loadItems) host.cards = setOwned([]);
    if (host.dataAdapter.loadColumns) host.columns = setOwned([]);
  }
  void loadBoard(host);
}

/** Makes the board read and report records of the app's shape, by `fieldMap`. */
function setRecordShape(host: KanbanHost): void {
  Object.defineProperty(host, 'viewCards', {
    configurable: true,
    get: () => (host.fieldMap ? getViewCards(host) : host.cards),
    set: (cards: readonly KanbanCard[]) => {
      if (host.fieldMap) setViewCards(host, cards);
      else host.cards = cards;
    },
  });
  const emit = host.emit.bind(host);
  host.emit = (name, detail, options) =>
    emit(
      name,
      host.fieldMap ? getRecordDetail(host, detail as object) : detail,
      options,
    );
}

/** Loads through the data adapter, repeats on Retry and stops with the board. */
export function createController(host: KanbanHost): WarFeatureController {
  setRecordShape(host);
  let adapter: KanbanDataAdapter | undefined;
  let isStopped = false;
  const onRetry = (event: Event): void => {
    if (event.target !== host || !host.dataAdapter) return;
    const { columnId, query } = (event as CustomEvent).detail as {
      columnId?: string;
      query?: KanbanItemsQuery;
    };
    if (columnId === undefined) void loadBoard(host);
    else void loadColumnItems(host, query ?? { columnId });
  };
  return {
    hostConnected() {
      host.addEventListener('war-retry', onRetry);
      if (isStopped) void loadBoard(host);
      isStopped = false;
    },
    hostDisconnected() {
      host.removeEventListener('war-retry', onRetry);
      // Saves keep going, so a change made just before leaving still reaches the server.
      handleAbort(host, 'load');
      isStopped = Boolean(adapter);
    },
    updated(changed) {
      // Changes recorded under another map no longer fit the cards.
      const session = changed.get('fieldMap') ? getSession(host) : undefined;
      if (session) session.history = undefined;
      if (host.dataAdapter !== adapter) {
        const isFirst = !adapter;
        adapter = host.dataAdapter;
        handleSwap(host, isFirst);
      } else if (changed.has('cards') && adapter) handleAppCards(host);
    },
  };
}
