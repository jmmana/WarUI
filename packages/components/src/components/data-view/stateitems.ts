/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { getPagedEntries } from './paging-state.js';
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

const getRow = (host: Host, key: Key): HTMLElement | undefined =>
  [...((host.shadowRoot?.querySelectorAll('[data-war-row]') ?? []) as Iterable<HTMLElement>)].find(
    (row) => row.getAttribute('data-key') === String(key),
  );

/** True when the row is known but the search or a filter keeps it out. */
function isFilteredOut(host: Host, key: Key): boolean {
  if (!host.searchText && !host.filter && !host.filterExpression && !Object.keys(host.facetState ?? {}).length)
    return false;
  const entries = getPagedEntries(host) as [Key][] | undefined;
  return !(entries?.map(([entry]) => entry) ?? host.visibleKeys()).includes(key);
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

/** An outline, so it does not rest on colour, and no motion. */
function applyHighlight(host: Host, key: Key): void {
  const row = getRow(host, key);
  if (!row) return;
  row.setAttribute('data-war-highlight', '');
  row.style.outline = '3px solid currentcolor';
  row.style.outlineOffset = '-3px';
  setTimeout(() => {
    row.removeAttribute('data-war-highlight');
    row.style.outline = row.style.outlineOffset = '';
  }, host.stateOptions?.deepLink?.highlightMs ?? 3000);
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
  key: Key,
  options: WarDataViewRevealOptions = {},
): Promise<boolean> {
  const mode =
    options.mode ?? host.stateOptions?.deepLink?.onResolve ?? 'highlight';
  if (!exists(host, key) && !host.paging?.resolveKey) {
    host.emit('item-not-found', { key });
    return false;
  }
  if (isFilteredOut(host, key)) {
    if (!options.clearFilters) {
      // The option to clear the filters is handed to whoever shows the notice.
      host.emit('item-not-found', {
        key,
        reason: 'hidden',
        clearFilters: () => handleReveal(host, key, { ...options, clearFilters: true }),
      });
      return false;
    }
    host.setSearch('', 'api');
    host.facetState = {};
    host.setFilterExpression(undefined);
    host.filter = undefined;
    await host.updateComplete;
  }
  await applyOpenGroup(host, key);
  try {
    await host.scrollToItemKey(key, { align: 'center' });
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
