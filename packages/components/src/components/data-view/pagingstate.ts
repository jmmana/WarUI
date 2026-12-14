import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import {
  applyControlledState,
  getPageInfo,
  goToPagerPage,
  setPageSize,
  type PagingHost,
  type WarDataViewPagingState,
} from './paging.js';

const DEFAULT_NAMES = { page: 'page', size: 'size', cursor: 'cursor' };

const namesOf = (host: PagingHost): typeof DEFAULT_NAMES => ({
  ...DEFAULT_NAMES,
  ...host.paging?.urlSync?.paramNames,
});

/** Query string for a paging state; defaults are omitted. */
export function serializePagingState(
  state: WarDataViewPagingState,
  names: Partial<typeof DEFAULT_NAMES> = {},
  defaults: { page: number; pageSize: number } = { page: 1, pageSize: 25 },
): string {
  const n = { ...DEFAULT_NAMES, ...names };
  const params = new URLSearchParams();
  if (state.page !== defaults.page) params.set(n.page, String(state.page));
  if (state.pageSize !== defaults.pageSize)
    params.set(n.size, String(state.pageSize));
  if (state.cursor) params.set(n.cursor, state.cursor);
  return params.toString();
}

/** Parses and validates a query string; invalid values use the defaults. */
export function parsePagingState(
  search: string,
  names: Partial<typeof DEFAULT_NAMES> = {},
  defaults: { page: number; pageSize: number } = { page: 1, pageSize: 25 },
): WarDataViewPagingState {
  const n = { ...DEFAULT_NAMES, ...names };
  const params = new URLSearchParams(search);
  const integer = (raw: string | null, fallback: number): number => {
    if (raw === null || !/^\d+$/.test(raw)) return fallback;
    const value = Number(raw);
    return value >= 1 ? value : fallback;
  };
  const cursor = params.get(n.cursor);
  return {
    page: integer(params.get(n.page), defaults.page),
    pageSize: integer(params.get(n.size), defaults.pageSize),
    ...(cursor ? { cursor } : {}),
  };
}

/** Writes the current state into the URL (push or replace). */
const reading = new WeakSet<object>();

export function writePagingUrl(host: PagingHost): void {
  if (reading.has(host)) return;
  const sync = host.paging?.urlSync;
  if (!sync?.enabled || typeof history === 'undefined') return;
  const info = getPageInfo(host);
  const query = serializePagingState(
    { page: info.page, pageSize: info.pageSize },
    namesOf(host),
  );
  const url = `${location.pathname}${query ? `?${query}` : ''}${location.hash}`;
  if (sync.historyMode === 'replace') history.replaceState(null, '', url);
  else history.pushState(null, '', url);
}

const watching = new WeakSet<object>();

/** After render: applies controlled state, and URL state once plus on popstate. */
export function syncPagingState(host: PagingHost): void {
  applyControlledState(host);
  if (!host.paging?.urlSync?.enabled || watching.has(host)) return;
  watching.add(host);
  const read = (): void => {
    reading.add(host);
    const parsed = parsePagingState(location.search, namesOf(host));
    if (parsed.pageSize !== getPageInfo(host).pageSize)
      setPageSize(host, parsed.pageSize);
    goToPagerPage(host, parsed.page, 'api');
    reading.delete(host);
  };
  read();
  window.addEventListener('popstate', read);
}

dataViewFeatures.writePagingUrl = writePagingUrl;
registerDataViewFeatures({ syncPagingState, writePagingUrl });
