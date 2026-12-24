/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { getPagedEntries } from './paging-state.js';
import { handleBusFiltersClear, hasBusFilters } from './statebus.js';
import { emitMessage } from './statesay.js';

type Key = string | number;
type Host = any;

export interface WarDataViewDeepLink {
  param?: string;
  onResolve?: 'highlight' | 'select' | 'focus';
  /** How long the highlight stays; 3000 ms. */
  highlightMs?: number;
}
export interface WarDataViewRevealOptions {
  mode?: 'highlight' | 'select' | 'focus';
  /** Clear search and filters when the item is hidden by them. */
  clearFilters?: boolean;
}

const resolved = new WeakSet<object>();

export function getItemLink(host: Host, key: Key): string {
  const param = host.stateOptions?.deepLink?.param ?? 'item';
  const url = new URL(location.href);
  url.searchParams.set(param, String(key));
  return url.toString();
}

const exists = (host: Host, key: Key): boolean =>
  host.getItemByKey(key) !== undefined ||
  (Array.isArray(host.data) &&
    host.data.some((row: any) => String(row[host.keyField]) === String(key)));

/** The key as the view's rows have it: a link gives text where the rows have numbers. */
function getKnownKey(host: Host, key: Key): Key {
  if (host.getItemByKey(key) !== undefined) return key;
  const row = (Array.isArray(host.data) ? (host.data as any[]) : []).find(
    (item) => String(item[host.keyField]) === String(key),
  );
  return (row?.[host.keyField] as Key | undefined) ?? key;
}

const getRow = (host: Host, key: Key): HTMLElement | undefined =>
  [...((host.shadowRoot?.querySelectorAll('[data-war-row]') ?? []) as Iterable<HTMLElement>)].find(
    (row) => row.getAttribute('data-key') === String(key),
  );

/** True when the row is here but the search or a filter keeps it out; unknown rows are not judged. */
function isFilteredOut(host: Host, key: Key): boolean {
  if (!exists(host, key)) return false;
  if (!host.filter && !hasOwnFilters(host)) return false;
  const entries = getPagedEntries(host) as [Key][] | undefined;
  return !(entries?.map(([entry]) => entry) ?? host.visibleKeys()).includes(key);
}

/** Filters the user or the bus set, which a link may clear; the app's `filter` is not one. */
const hasOwnFilters = (host: Host): boolean =>
  !!(host.searchText || host.filterExpression || Object.keys(host.facetState ?? {}).length || hasBusFilters(host));

async function handleOwnFiltersClear(host: Host): Promise<void> {
  host.setSearch('', 'api');
  host.facetState = {};
  host.setFilterExpression(undefined);
  handleBusFiltersClear(host);
  await host.updateComplete;
}

/** True when the item may be scrolled to; says why when it may not. */
async function handleHiddenItem(host: Host, key: Key, options: WarDataViewRevealOptions): Promise<boolean> {
  if (!isFilteredOut(host, key)) return true;
  if (options.clearFilters) await handleOwnFiltersClear(host);
  if (!isFilteredOut(host, key)) return true;
  const offer = !options.clearFilters && hasOwnFilters(host);
  // The option to clear the filters is handed to whoever shows the notice.
  host.emit('item-not-found', {
    key,
    reason: 'hidden',
    ...(offer ? { clearFilters: () => handleReveal(host, key, { ...options, clearFilters: true }) } : {}),
  });
  return false;
}

/** Scrolls there; a key that loading turned up under its own type is tried again. */
async function handleScroll(host: Host, key: Key): Promise<Key> {
  try {
    await host.scrollToItemKey(key, { align: 'center' });
    return key;
  } catch (error) {
    const known = getKnownKey(host, key);
    if (known === key) throw error;
    await host.scrollToItemKey(known, { align: 'center' });
    return known;
  }
}

/** Opens the collapsed group that holds the item. */
async function applyOpenGroup(host: Host, key: Key): Promise<void> {
  const view = dataViewFeatures.getViewState?.(host);
  const item = host.getItemByKey(key) as Record<string, unknown> | undefined;
  if (!view?.collapsedGroups?.length || !item) return;
  const names = new Set([view.groupBy].flat().map((field) => String(item[field])));
  const collapsedGroups = view.collapsedGroups.filter((group: string) => !names.has(String(group).split('/').at(-1)!));
  dataViewFeatures.setViewState?.(host, { ...view, collapsedGroups });
  await host.updateComplete;
}

const highlights = new WeakMap<object, ReturnType<typeof setTimeout>>();

/** An outline, so it does not rest on colour, and no motion. */
function applyHighlight(host: Host, key: Key): void {
  const row = getRow(host, key);
  if (!row) return;
  row.setAttribute('data-war-highlight', '');
  row.style.outline = '3px solid currentcolor';
  row.style.outlineOffset = '-3px';
  clearTimeout(highlights.get(row));
  highlights.set(
    row,
    setTimeout(() => {
      row.removeAttribute('data-war-highlight');
      row.style.outline = row.style.outlineOffset = '';
    }, host.stateOptions?.deepLink?.highlightMs ?? 3000),
  );
}

function handleSayRevealed(host: Host, key: Key): void {
  const entries = (getPagedEntries(host) as [Key][] | undefined)?.map(([entry]) => entry) ?? host.visibleKeys();
  const total = host.paging?.totalCount ?? entries.length;
  const at = entries.indexOf(key);
  if (at < 0) return;
  emitMessage(host, 'itemRevealed', `Item ${key}, row ${at + 1} of ${total}`);
}

/** Scrolls to an item and highlights, selects or focuses it. */
export async function handleReveal(
  host: Host,
  wanted: Key,
  options: WarDataViewRevealOptions = {},
): Promise<boolean> {
  const mode =
    options.mode ?? host.stateOptions?.deepLink?.onResolve ?? 'highlight';
  let key = getKnownKey(host, wanted);
  if (!exists(host, key) && !host.paging?.resolveKey) {
    host.emit('item-not-found', { key });
    return false;
  }
  if (!(await handleHiddenItem(host, key, options))) return false;
  await applyOpenGroup(host, key);
  try {
    key = await handleScroll(host, key);
  } catch {
    host.emit('item-not-found', { key, reason: 'unresolved' });
    return false;
  }
  if (mode === 'select') host.selectedKeys = [key];
  await host.updateComplete;
  if (mode === 'focus') host.focusItem(key);
  if (mode === 'highlight') applyHighlight(host, key);
  handleSayRevealed(host, key);
  host.emit('item-revealed', { key, mode });
  return true;
}

/** The name 2.0.0 exported. */
export const revealItem = handleReveal;

/** Resolves the deep-link query parameter once. */
export function syncDeepLink(host: Host): void {
  const config: WarDataViewDeepLink | undefined = host.stateOptions?.deepLink;
  if (!config || resolved.has(host)) return;
  const raw = new URLSearchParams(location.search).get(config.param ?? 'item');
  if (raw === null) return;
  if (!host.visibleKeys().length && !host.paging) return;
  resolved.add(host);
  const numeric = Number(raw);
  const key =
    host.visibleKeys().find((k: Key) => String(k) === raw) ??
    (Number.isNaN(numeric) ? raw : numeric);
  void revealItem(host, key);
}

registerDataViewFeatures({ getItemLink, revealItem: handleReveal, syncDeepLink });
