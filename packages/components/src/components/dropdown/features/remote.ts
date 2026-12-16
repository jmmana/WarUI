/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
/** Items loaded on demand: `loadItems`, `loadMore`, debounce, cache and abort. */
import { css, html } from 'lit';
import { cssomStyle } from '../../../base/cssom-style.js';

type Host = Record<string, any>;

export const styles = css`
  [part='viewport'] {
    overflow: auto;
    max-block-size: var(--_viewport, none);
  }
`;
interface State {
  timer?: ReturnType<typeof setTimeout>;
  request?: AbortController;
  results: Map<string, readonly unknown[]>;
  fetching: boolean;
  noMore: boolean;
  opened: boolean;
}

const states = new WeakMap<object, State>();
const state = (host: object): State => {
  let s = states.get(host);
  if (!s)
    states.set(
      host,
      (s = { results: new Map(), fetching: false, noMore: false, opened: false }),
    );
  return s;
};

/** Cancels the pending search timer and request of a host that left the page. */
export function release(host: Host): void {
  const s = states.get(host);
  if (!s) return;
  clearTimeout(s.timer);
  s.request?.abort();
}

/** Forgets the cached results (the items changed). */
export function clear(host: Host): void {
  states.get(host)?.results.clear();
}

/** The panel opened: more items may be available again. */
export function reopen(host: Host): void {
  state(host).noMore = false;
}

/** Fetches the first page when the panel opens without loaded items. */
export function sync(host: Host): void {
  const s = state(host);
  if (!host.open) {
    s.opened = false;
    return;
  }
  if (s.opened) return;
  s.opened = true;
  if (host.loadItems && !host.loaded_) void fetch(host, '');
}

/** Queues a fetch for a new search query. */
export function schedule(host: Host, query: string): void {
  const s = state(host);
  s.noMore = false;
  clearTimeout(s.timer);
  if (host.loadItems)
    s.timer = setTimeout(() => void fetch(host, query), host.debounce);
}

export async function fetch(host: Host, query: string): Promise<void> {
  if (!host.loadItems || query.length < host.minChars) return;
  const s = state(host);
  const cached = host.cache ? s.results.get(query) : undefined;
  s.request?.abort();
  if (cached) {
    host.loaded_ = cached;
    host.loading = false;
    return;
  }
  const abort = (s.request = new AbortController());
  host.loading = true;
  host.error = '';
  try {
    const items = await host.loadItems(query, abort.signal);
    if (abort.signal.aborted) return;
    s.results.set(query, items);
    host.loaded_ = items;
  } catch (error) {
    if (abort.signal.aborted) return;
    host.error = host.text('popoverError');
    host.fire('error', { error: String(error) });
  }
  host.loading = false;
}

/** Loads the items again. */
export async function refresh(host: Host): Promise<void> {
  state(host).results.delete(host.query);
  await fetch(host, host.query);
}

/** Loads the next page when the list is scrolled to its end. */
export async function more(host: Host, box: HTMLElement): Promise<void> {
  const s = state(host);
  if (
    !host.loadMore ||
    s.fetching ||
    s.noMore ||
    box.scrollTop + box.clientHeight < box.scrollHeight - host.itemHeight
  )
    return;
  s.fetching = true;
  try {
    const next = await host.loadMore(host.source.length);
    if (!next.length) s.noMore = true;
    host.loaded_ = [...host.source, ...next];
  } finally {
    s.fetching = false;
  }
}

/** The scrolling list of a menu with `loadMore`. */
export function render(
  host: Host,
  items: unknown[],
  role: string,
  total: number,
): unknown {
  return html`<div
    part="viewport"
    style=${cssomStyle({ '--_viewport': `${host.maxHeight || 200}px` })}
    @scroll=${host.onScroll}
  >
    ${host.list(items, role, 0, total)}
  </div>`;
}
