import type { WarFeatureController } from '../../../base/features.js';
import { getBoardUi } from '../board-state.js';
import { isOwned, setOwned } from '../data-access.js';
import { loadBoard, loadColumnItems } from '../data-load.js';
import { handleTypedQuery, setQueryControl } from '../data-query-control.js';
import { handleAbortPending } from '../data-requests.js';
import { handleAbort } from '../data-save.js';
import { isTempId } from '../data-temp.js';
import {
  getColumnTotal,
  handleColumnScroll,
  handlePageKey,
  handlePagingAbort,
  loadMorePage,
  renderPager,
} from '../data-paging.js';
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

/** What `defaultItems` and `defaultColumns` held when the board started. */
const initial = new WeakMap<
  KanbanHost,
  Pick<KanbanHost, 'defaultItems' | 'defaultColumns'>
>();

/** Copies the initial lists into the board; later values of the properties are ignored. */
function handleDefaults(host: KanbanHost): void {
  const { defaultItems, defaultColumns } = host;
  const kept = initial.get(host);
  if (kept) {
    const isSame =
      kept.defaultItems === defaultItems &&
      kept.defaultColumns === defaultColumns;
    const { development } = host.constructor as unknown as {
      development: boolean;
    };
    if (!isSame && development)
      console.warn(
        'WarKanban: `defaultItems` and `defaultColumns` are read once, at mount',
      );
    return;
  }
  if (defaultItems === undefined && defaultColumns === undefined) return;
  initial.set(host, { defaultItems, defaultColumns });
  applyDefaults(host);
}

/** Puts fresh copies of the initial lists on the board. */
function applyDefaults(host: KanbanHost): void {
  const { defaultItems, defaultColumns } = initial.get(host)!;
  if (defaultColumns)
    host.columns = setOwned(defaultColumns.map((column) => ({ ...column })));
  if (defaultItems)
    host.cards = setOwned(defaultItems.map((card) => ({ ...card })));
}

/** Puts the board back as `defaultItems` and `defaultColumns` had it, for its `reset` method. */
export function handleReset(element: WarKanban): void {
  const host = getKanbanHost(element);
  if (!initial.has(host)) return;
  const session = getSession(host);
  if (session) session.history = undefined;
  applyDefaults(host);
}

/** Gives the board the members that pages need. */
function setPaging(host: KanbanHost): void {
  host.isTempId = (id) => isTempId(host, id);
  host.loadMore = (columnId) => loadMorePage(host, columnId);
  host.renderPager = (columnId) => renderPager(host, columnId);
  host.getColumnTotal = (columnId, shown) =>
    getColumnTotal(host, columnId, shown);
  host.abortPending = () => {
    handleAbortPending(host);
    handlePagingAbort(host);
  };
}

/** Returns what repeats the load that failed: the board's or one column's. */
function createRetry(host: KanbanHost): (event: Event) => void {
  return (event) => {
    if (event.target !== host || !host.dataAdapter) return;
    const { columnId, query } = (event as CustomEvent).detail as {
      columnId?: string;
      query?: KanbanItemsQuery;
    };
    if (columnId === undefined) void loadBoard(host);
    else void loadColumnItems(host, query ?? { columnId });
  };
}

/** Loads through the data adapter, repeats on Retry and stops with the board. */
export function createController(host: KanbanHost): WarFeatureController {
  setRecordShape(host);
  setPaging(host);
  setQueryControl(host);
  const onScroll = (event: Event): void => {
    if (event.target instanceof HTMLElement)
      handleColumnScroll(host, event.target);
  };
  const onKey = (event: Event): void =>
    handlePageKey(host, event as KeyboardEvent);
  let adapter: KanbanDataAdapter | undefined;
  let isStopped = false;
  const onRetry = createRetry(host);
  return {
    hostConnected() {
      host.addEventListener('war-retry', onRetry);
      // Scroll does not bubble: it is heard on its way down.
      host.renderRoot?.addEventListener('scroll', onScroll, true);
      host.addEventListener('keydown', onKey);
      if (isStopped) void loadBoard(host);
      isStopped = false;
    },
    hostDisconnected() {
      host.removeEventListener('war-retry', onRetry);
      host.renderRoot?.removeEventListener('scroll', onScroll, true);
      host.removeEventListener('keydown', onKey);
      // Saves keep going, so a change made just before leaving still reaches the server.
      handleAbort(host, 'load');
      isStopped = Boolean(adapter);
    },
    updated(changed) {
      handleDefaults(host);
      handleTypedQuery(host);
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
