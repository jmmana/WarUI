/**
 * Per-column pagination of an adapter board: pages, "Load more" and loading on scroll.
 * Reached only through the data feature.
 */
import { html, nothing, type TemplateResult } from 'lit';
import { loadColumnItems } from './data-load.js';
import { getBoardUi } from './board-state.js';
import { getServerQuery } from './data-query.js';
import { getBoardText } from './kanban-text.js';
import type { KanbanItemsPage, KanbanItemsQuery } from './data-types.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanCard } from './kanban-types.js';

interface ColumnPage {
  page: number;
  cursor: string | undefined;
  hasMore: boolean;
  total: number | undefined;
  /** Cards of the column right after the load, to count what moved in or out since. */
  loaded: number;
  autoPages: number;
}

const states = new WeakMap<KanbanHost, Map<string, ColumnPage>>();
const requests = new WeakMap<KanbanHost, Map<string, Promise<void>>>();

const DEFAULT_SIZE = 20;
const DEFAULT_AUTO_PAGES = 5;
const DEFAULT_THRESHOLD = 120;

/** Returns where one column is, creating it at its first page. */
function getPage(host: KanbanHost, columnId: string): ColumnPage {
  let columns = states.get(host);
  if (!columns) states.set(host, (columns = new Map<string, ColumnPage>()));
  let page = columns.get(columnId);
  if (!page)
    columns.set(
      columnId,
      (page = {
        page: 1,
        cursor: undefined,
        hasMore: false,
        total: undefined,
        loaded: 0,
        autoPages: 0,
      }),
    );
  return page;
}

/** Tells whether one column is read in parts. */
function isPaged(host: KanbanHost, columnId: string): boolean {
  const columns = host.pagination?.columns;
  return Boolean(host.pagination) && (!columns || columns.includes(columnId));
}

/** Forgets every page, so the next load starts over. */
export function handlePagingReset(host: KanbanHost): void {
  states.delete(host);
  requests.delete(host);
}

/** Returns what `loadItems` is asked for one column: the first page, or the one named. */
export function getPageQuery(
  host: KanbanHost,
  columnId: string,
  next: { page?: number; cursor?: string } = {},
): KanbanItemsQuery {
  const options = host.pagination;
  const server = getServerQuery(host);
  const base =
    server && Object.keys(server).length
      ? { columnId, query: server }
      : { columnId };
  if (!options || !isPaged(host, columnId)) return base;
  const size = options.pageSize ?? DEFAULT_SIZE;
  return options.mode === 'cursor'
    ? {
        ...base,
        limit: size,
        ...(next.cursor === undefined ? {} : { cursor: next.cursor }),
      }
    : { ...base, page: next.page ?? 1, pageSize: size };
}

/** Reads an answer of `loadItems`, keeps what it says about the pages and returns its cards. */
export function handlePageAnswer(
  host: KanbanHost,
  query: KanbanItemsQuery,
  answer: unknown,
): readonly KanbanCard[] {
  if (Array.isArray(answer) && !isPaged(host, query.columnId))
    return answer as KanbanCard[];
  const reply = (
    Array.isArray(answer) ? { items: answer } : answer
  ) as KanbanItemsPage;
  const state = getPage(host, query.columnId);
  const next = reply.nextCursor ?? undefined;
  // An empty part, or a cursor that does not move, ends the list.
  state.hasMore =
    (reply.hasMore ?? next !== undefined) &&
    reply.items.length > 0 &&
    next !== query.cursor;
  state.cursor = next;
  state.page = query.page ?? 1;
  state.total = reply.totalCount ?? state.total;
  return reply.items;
}

/** Notes how many cards a column has once a load is on the board. */
export function handlePageShown(host: KanbanHost, columnId: string): void {
  if (!isPaged(host, columnId)) return;
  const key = host.columnKeyField;
  getPage(host, columnId).loaded = host.viewCards.filter(
    (card) => card[key] === columnId,
  ).length;
}

/** Returns the size of a column on the server, corrected by what moved since its load. */
export function getColumnTotal(
  host: KanbanHost,
  columnId: string,
  shown: number,
): number | undefined {
  const state = states.get(host)?.get(columnId);
  return state?.total === undefined
    ? undefined
    : state.total + shown - state.loaded;
}

/** Runs one load per column at a time; a second call gets the same promise. */
function handleOnce(host: KanbanHost, query: KanbanItemsQuery): Promise<void> {
  let running = requests.get(host);
  if (!running) requests.set(host, (running = new Map<string, Promise<void>>()));
  const active = running.get(query.columnId);
  if (active) return active;
  const run = loadColumnItems(host, query).finally(() => {
    running.delete(query.columnId);
    host.requestUpdate();
  });
  running.set(query.columnId, run);
  host.requestUpdate();
  return run;
}

/** Forgets which columns are waiting, after their loads were given up. */
export function handlePagingAbort(host: KanbanHost): void {
  requests.delete(host);
}

/** Appends the next part of a column; does nothing when there is none. */
export function loadMorePage(
  host: KanbanHost,
  columnId: string,
): Promise<void> {
  const state = states.get(host)?.get(columnId);
  if (!state?.hasMore) return Promise.resolve();
  return handleOnce(
    host,
    getPageQuery(host, columnId, {
      page: state.page + 1,
      ...(state.cursor === undefined ? {} : { cursor: state.cursor }),
    }),
  );
}

/** Puts focus on the first card a "Load more" brought, or leaves it on the button. */
async function loadMoreFromButton(
  host: KanbanHost,
  columnId: string,
): Promise<void> {
  const root = host.renderRoot as ShadowRoot;
  const read = (): HTMLElement[] => [
    ...root.querySelectorAll<HTMLElement>(
      `[data-column="${columnId}"] [data-card-id]`,
    ),
  ];
  const before = read().length;
  await loadMorePage(host, columnId);
  await host.updateComplete;
  host.emit('column-load-more', { columnId });
  const card = read()[before];
  if (!card) return;
  card.tabIndex = 0;
  card.focus();
}

/** Renders the page control of one column: numbered pages, or "Load more". */
export function renderPager(
  host: KanbanHost,
  columnId: string,
): TemplateResult | typeof nothing {
  const state = states.get(host)?.get(columnId);
  if (!state || !isPaged(host, columnId)) return nothing;
  const text = getBoardText(host);
  const isBusy = Boolean(requests.get(host)?.has(columnId));
  const isPartial =
    host.queryMode !== 'server' &&
    Boolean(host.searchText || getBoardUi(host).labels.size);
  const notice = isPartial
    ? html`<p class="war-kanban-notice" role="status">
        ${text('kanbanPartialResults')}
      </p>`
    : nothing;
  if (host.pagination!.mode === 'cursor') {
    if (!state.hasMore) return nothing;
    return html`${notice}<button
        type="button"
        class="war-kanban-button"
        part="load-more"
        aria-busy=${String(isBusy)}
        ?disabled=${isBusy}
        @click=${() => void loadMoreFromButton(host, columnId)}
      >
        ${isBusy ? text('kanbanLoadingMore') : text('kanbanLoadMore')}
      </button>`;
  }
  return html`${notice}${renderNumberedPages(host, columnId, state, isBusy)}`;
}

/** Renders previous, "Page x of y" and next for one column. */
function renderNumberedPages(
  host: KanbanHost,
  columnId: string,
  state: ColumnPage,
  isBusy: boolean,
): TemplateResult {
  const text = getBoardText(host);
  const size = host.pagination!.pageSize ?? DEFAULT_SIZE;
  const pages = Math.max(1, Math.ceil((state.total ?? 0) / size), state.page);
  const move = (page: number): void =>
    void handleOnce(host, getPageQuery(host, columnId, { page }));
  const title =
    host.columns.find((column) => column.id === columnId)?.title ?? columnId;
  return html`<nav
    class="war-kanban-pager"
    part="pager"
    aria-label=${text('kanbanPages', { column: title })}
  >
    <button
      type="button"
      class="war-kanban-button"
      aria-label=${text('kanbanPreviousPage')}
      ?disabled=${isBusy || state.page <= 1}
      @click=${() => move(state.page - 1)}
    >
      ‹
    </button>
    <span role="status"
      >${text('kanbanPageOf', { page: state.page, pages })}</span
    >
    <button
      type="button"
      class="war-kanban-button"
      aria-label=${text('kanbanNextPage')}
      ?disabled=${isBusy || state.page >= pages}
      @click=${() => move(state.page + 1)}
    >
      ›
    </button>
  </nav>`;
}

/** Loads on scroll: while pages are left, none failed and no card is being dragged. */
export function handleColumnScroll(host: KanbanHost, list: HTMLElement): void {
  const options = host.infiniteScroll;
  const columnId =
    list.closest<HTMLElement>('[data-column]')?.dataset['column'];
  if (!options || !columnId || host.columnErrors?.[columnId]) return;
  const state = states.get(host)?.get(columnId);
  const { threshold = DEFAULT_THRESHOLD, maxAutoPages = DEFAULT_AUTO_PAGES } =
    options === true ? {} : options;
  if (!state?.hasMore || state.autoPages >= maxAutoPages) return;
  if (getBoardUi(host).dragIds.length || requests.get(host)?.has(columnId))
    return;
  if (list.scrollHeight - list.scrollTop - list.clientHeight > threshold)
    return;
  state.autoPages += 1;
  void loadMorePage(host, columnId).then(() =>
    host.emit('column-load-more', { columnId }),
  );
}

/** ArrowDown on the last loaded card brings the next part and moves on to it. */
export function handlePageKey(host: KanbanHost, event: KeyboardEvent): void {
  if (!host.infiniteScroll || event.key !== 'ArrowDown') return;
  const card = event
    .composedPath()
    .find(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && Boolean(node.dataset['cardId']),
    );
  const columnId =
    card?.closest<HTMLElement>('[data-column]')?.dataset['column'];
  if (!card || !columnId) return;
  const cards = (host.renderRoot as ShadowRoot).querySelectorAll(
    `[data-column="${columnId}"] [data-card-id]`,
  );
  if (cards[cards.length - 1] === card) void loadMoreFromButton(host, columnId);
}
