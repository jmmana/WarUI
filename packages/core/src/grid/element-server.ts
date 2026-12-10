/**
 * Server data on `<war-grid>` (GRID-A04): sorting, filtering and pagination run
 * on the server. This wires `createServerQuery` to the element's filters, pager
 * and a loading or error overlay.
 */
import type { GridApi } from './create-grid.js';
import type { GridSort } from './state.js';
import type { WarGridTexts } from './element-texts.js';
import { createServerQuery, type ServerQuery } from './server-query.js';

export interface WarGridServerRequest {
  readonly sort: readonly GridSort[];
  /** Text of each column filter, by column id. */
  readonly filterModel: Readonly<Record<string, string>>;
  readonly quickFilter: string;
  readonly pageIndex: number;
  readonly pageSize: number;
  /** Aborted when a newer request replaces this one or the grid goes away. */
  readonly signal: AbortSignal;
}

export interface WarGridServerResult<TRow extends object> {
  /** Rows of the requested page, already sorted and filtered. */
  readonly rows: readonly TRow[];
  /** Rows matching the filters on the server. */
  readonly totalCount: number;
}

/** What the server pushed after the rows were loaded. */
export interface WarGridServerChange<TRow extends object> {
  /** New versions of rows, matched by row id. Unknown ids are ignored. */
  readonly update?: readonly TRow[];
  /** New rows. Infinite mode inserts them; the other modes ask again. */
  readonly add?: readonly TRow[];
  /** Ids of deleted rows. */
  readonly remove?: readonly (string | number)[];
  /** Sequence number of the push. A jump asks the grid to load again (GRID-A04-F24). */
  readonly seq?: number;
  /** Asks the grid to load the rows again. */
  readonly refresh?: boolean;
}

/** What `subscribe` is told when it opens, to resume a stream after a reconnect. */
export interface WarGridStreamResume {
  /** The last `seq` the grid applied, or undefined before the first push. */
  readonly lastSeq: () => number | undefined;
}

/** Operations the server does not run: the grid does not send them. */
export interface WarGridServerOperations {
  readonly sort?: boolean;
  readonly filter?: boolean;
}

export interface WarGridServerData<TRow extends object> {
  readonly load: (
    request: WarGridServerRequest,
  ) => Promise<WarGridServerResult<TRow>>;
  /** Defaults to 25; the `pageSize` property wins. */
  readonly pageSize?: number;
  /** Wait after the last filter keystroke. Defaults to 250 ms. */
  readonly debounceMs?: number;
  /**
   * `pages` (default) shows a pager. `infinite` appends the next block while
   * scrolling. `window` sizes the scrollbar to `totalCount` and loads only the
   * blocks in view. In both, `pageIndex` is the block number.
   */
  readonly mode?: 'pages' | 'infinite' | 'window';
  /** Rows per request in `infinite` and `window`. Defaults to 100. */
  readonly blockSize?: number;
  /** Blocks kept in memory in `window` mode. Defaults to 20. */
  readonly maxCachedBlocks?: number;
  /** Where `infinite` mode puts pushed rows. Defaults to `start`. */
  readonly addAt?: 'start' | 'end';
  /**
   * Opens a stream (WebSocket, SSE, polling) and returns its cleanup. Pushes
   * are applied together every `flushMs`.
   */
  readonly subscribe?: (
    push: (change: WarGridServerChange<TRow>) => void,
    resume: WarGridStreamResume,
  ) => (() => void) | void;
  /** Defaults to 100 ms. */
  readonly flushMs?: number;
  /** More pushes than this between two flushes make the grid load again instead (GRID-A04-F23). */
  readonly maxPending?: number;
  /** Keeps at most this many rows in `infinite` mode; the oldest end drops (GRID-A04-F29). */
  readonly rollingBuffer?: number;
  /** Requests running at once; the others wait their turn (GRID-A04-F17). */
  readonly maxConcurrent?: number;
  /** Operations the server runs. The ones set to false are not sent and a note says so (GRID-A04-F08, F11). */
  readonly operations?: WarGridServerOperations;
  /** Texts of the notes under the grid; they default to the locale. */
  readonly notes?: { readonly sort?: string; readonly filter?: string };
  /** Shows the requests: sent, running, failed, cancelled and the last time (GRID-A04-F26). */
  readonly diagnostics?: boolean;
  /** Keeps the rows in view and dimmed while the next ones load (GRID-A04-F28). */
  readonly retainRows?: boolean;
}

export interface WarGridServerState {
  readonly loading: boolean;
  readonly error: unknown;
  readonly pageIndex: number;
  readonly pageSize: number;
  readonly totalCount: number;
  /** Rows currently in memory, in `infinite` and `window` modes. */
  readonly loadedCount?: number;
}

export interface ElementServerHost<TRow extends object> {
  readonly data: WarGridServerData<TRow>;
  readonly pageIndex: number;
  readonly pageSize: number | undefined;
  readonly filters: () => {
    filterModel: Readonly<Record<string, string>>;
    quickFilter: string;
  };
  readonly texts: () => WarGridTexts;
  readonly changed: (state: WarGridServerState) => void;
  readonly idOf: (row: TRow) => string | undefined;
  /** Height of the scrolling area, for blocks to load before layout. */
  readonly height: () => number;
}

export interface ElementServer {
  readonly query: ServerQuery;
  /** Asks for the first page again after the filters changed. */
  filtersChanged(): void;
  destroy(): void;
  /** Rows to draw in `window` mode, with placeholders for the missing ones. */
  rows?(): readonly object[];
  isPlaceholder?(row: object): boolean;
}

export function mountElementServer<TRow extends object>(
  api: GridApi<TRow>,
  frame: HTMLElement,
  host: ElementServerHost<TRow>,
): ElementServer {
  const { data } = host;
  const sent = () => JSON.stringify(host.filters());
  let last = sent();
  let notify = () => {};
  let timer: ReturnType<typeof setTimeout> | undefined;
  const query = createServerQuery<TRow>(api, {
    pageSize: host.pageSize ?? data.pageSize ?? 25,
    pageIndex: host.pageIndex,
    filters: {
      getModel: () => ({ quick: '', columns: {} }),
      subscribe(listener) {
        notify = () => listener({ quick: '', columns: {} });
        return () => clearTimeout(timer);
      },
    },
    load: ({ sort, pageIndex, pageSize, signal }) =>
      data.load({
        sort,
        pageIndex,
        pageSize,
        signal,
        ...host.filters(),
      }),
  });

  const doc = frame.ownerDocument;
  const overlay = doc.createElement('div');
  overlay.className = 'wg-overlay wg-server-overlay';
  overlay.hidden = true;
  const message = doc.createElement('div');
  const retry = doc.createElement('button');
  retry.type = 'button';
  retry.className = 'wg-btn';
  retry.addEventListener('click', () => void query.refresh());
  overlay.append(message, retry);
  frame.append(overlay);

  const draw = () => {
    const state = query.getState();
    const failed = state.error !== undefined;
    const texts = host.texts();
    overlay.hidden = !state.loading && !failed;
    overlay.setAttribute('role', failed ? 'alert' : 'status');
    message.textContent = failed ? texts.serverError : texts.serverLoading;
    retry.textContent = texts.retry;
    retry.hidden = !failed;
    frame.setAttribute('aria-busy', String(state.loading));
  };
  const stream = openStream(data, (changes) => {
    const merged = mergeChanges(api.getState().rows, changes, host.idOf);
    if (merged.updated) {
      api.setRows(merged.rows);
      api.flush();
    }
    if (merged.shifted) void query.refresh();
  });
  const off = query.subscribe!(() => {
    draw();
    host.changed(query.getState());
  });
  draw();

  return {
    query,
    filtersChanged() {
      const next = sent();
      if (next === last) return;
      last = next;
      clearTimeout(timer);
      timer = setTimeout(() => notify(), data.debounceMs ?? 250);
    },
    destroy() {
      clearTimeout(timer);
      stream();
      off();
      query.dispose();
      overlay.remove();
      frame.removeAttribute('aria-busy');
    },
  };
}

/** Subscribes to `data.subscribe` and hands over the pushes in batches. */
export function openStream<TRow extends object>(
  data: WarGridServerData<TRow>,
  apply: (changes: readonly WarGridServerChange<TRow>[]) => void,
): () => void {
  let queue: WarGridServerChange<TRow>[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;
  let closed = false;
  let lastSeq: number | undefined;
  const close = data.subscribe?.(
    (change) => {
      if (closed) return;
      if (change.seq !== undefined) {
        // A repeat is dropped; a gap means pushes were lost: load again.
        if (lastSeq !== undefined && change.seq <= lastSeq) return;
        const gap = lastSeq !== undefined && change.seq > lastSeq + 1;
        lastSeq = change.seq;
        if (gap) queue.push({ refresh: true });
      }
      queue.push(change);
      if (data.maxPending !== undefined && queue.length > data.maxPending)
        queue = [{ refresh: true }];
      timer ??= setTimeout(() => {
        timer = undefined;
        const batch = queue;
        queue = [];
        apply(batch);
      }, data.flushMs ?? 100);
    },
    { lastSeq: () => lastSeq },
  );
  return () => {
    closed = true;
    clearTimeout(timer);
    close?.();
  };
}

/** Applies the updates in place and says whether rows were added or removed. */
export function mergeChanges<TRow extends object>(
  rows: readonly TRow[],
  changes: readonly WarGridServerChange<TRow>[],
  idOf: (row: TRow) => string | undefined,
): { rows: TRow[]; updated: boolean; shifted: boolean } {
  const next = new Map<string, TRow>();
  let shifted = false;
  for (const change of changes) {
    for (const row of change.update ?? []) {
      const id = idOf(row);
      if (id !== undefined) next.set(id, row);
    }
    if (change.add?.length || change.remove?.length || change.refresh)
      shifted = true;
  }
  let updated = false;
  const merged = rows.map((row) => {
    const found = next.get(idOf(row) ?? '');
    if (found === undefined) return row;
    updated = true;
    return found;
  });
  return { rows: merged, updated, shifted };
}
