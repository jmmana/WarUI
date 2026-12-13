/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { registerDataViewFeatures } from './features.js';

type Key = string | number;
type Host = any;

export interface WarDataViewDeepLink {
  param?: string;
  onResolve?: 'highlight' | 'select' | 'focus';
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

/** Scrolls to an item and highlights, selects or focuses it. */
export async function revealItem(
  host: Host,
  key: Key,
  options: WarDataViewRevealOptions = {},
): Promise<boolean> {
  const mode =
    options.mode ?? host.stateOptions?.deepLink?.onResolve ?? 'highlight';
  if (!exists(host, key)) {
    host.emit('item-not-found', { key });
    return false;
  }
  if (!host.visibleKeys().includes(key) && options.clearFilters) {
    host.setSearch('', 'api');
    host.facetState = {};
    host.setFilterExpression(undefined);
    await host.updateComplete;
  }
  if (!host.visibleKeys().includes(key) && !host.paging) {
    host.emit('item-not-found', { key, reason: 'hidden' });
    return false;
  }
  try {
    await host.scrollToItemKey(key, { align: 'center' });
  } catch {
    host.emit('item-not-found', { key, reason: 'unresolved' });
    return false;
  }
  if (mode === 'select') host.selectedKeys = [key];
  await host.updateComplete;
  if (mode === 'focus') host.focusItem(key);
  if (mode === 'highlight') {
    const row = host.shadowRoot?.querySelector(
      `[data-war-row][data-key="${String(key)}"]`,
    );
    row?.setAttribute('data-war-highlight', '');
    setTimeout(() => row?.removeAttribute('data-war-highlight'), 3000);
  }
  host.emit('item-revealed', { key, mode });
  return true;
}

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

registerDataViewFeatures({ getItemLink, revealItem, syncDeepLink });
