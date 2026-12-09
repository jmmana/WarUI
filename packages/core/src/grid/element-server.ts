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

export interface WarGridServerData<TRow extends object> {
  readonly load: (
    request: WarGridServerRequest,
  ) => Promise<WarGridServerResult<TRow>>;
  /** Defaults to 25; the `pageSize` property wins. */
  readonly pageSize?: number;
  /** Wait after the last filter keystroke. Defaults to 250 ms. */
  readonly debounceMs?: number;
}

export interface WarGridServerState {
  readonly loading: boolean;
  readonly error: unknown;
  readonly pageIndex: number;
  readonly pageSize: number;
  readonly totalCount: number;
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
}

export interface ElementServer {
  readonly query: ServerQuery;
  /** Asks for the first page again after the filters changed. */
  filtersChanged(): void;
  destroy(): void;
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
      off();
      query.dispose();
      overlay.remove();
      frame.removeAttribute('aria-busy');
    },
  };
}
