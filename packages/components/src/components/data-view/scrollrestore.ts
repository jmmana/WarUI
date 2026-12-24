import { firstVisibleIndex } from './scroll-index.js';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';

type Key = string | number;

export interface WarDataViewScrollState {
  version: 1;
  anchorKey?: Key;
  /** Distance of the anchor row's top from the viewport top, in px. */
  anchorOffset: number;
  index: number;
  scrollTop: number;
  /** The rows after the anchor, for when it is gone. */
  followingKeys?: Key[];
  /** Where the anchor row was drawn, from the top of the view, in px. */
  drawnOffset?: number;
  page?: number;
  pageSize?: number;
}

export interface WarDataViewScrollStorage {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove?(key: string): void;
}

export interface WarDataViewScrollRestoration {
  enabled?: boolean;
  storageKey?: string;
  storage?: 'memory' | 'session' | WarDataViewScrollStorage;
  strategy?: 'anchor' | 'offset';
  /** Called after a position is restored, with the same detail as `war-restore`. */
  onRestore?: (detail: { anchored: boolean; state: WarDataViewScrollState }) => void;
}

interface RestoreHost extends HTMLElement {
  scrollRestoration?: WarDataViewScrollRestoration;
  scrollTop: number;
  visibleKeys(): Key[];
  getItemOffset(index: number): number;
  emit(name: string, detail: unknown): void;
}

const memory = new Map<string, string>();
const memoryStorage: WarDataViewScrollStorage = {
  get: (key) => memory.get(key) ?? null,
  set: (key, value) => void memory.set(key, value),
  remove: (key) => void memory.delete(key),
};

const storageOf = (host: RestoreHost): WarDataViewScrollStorage => {
  const choice = host.scrollRestoration?.storage ?? 'memory';
  if (choice === 'session')
    return {
      get: (k) => sessionStorage.getItem(k),
      set: (k, v) => sessionStorage.setItem(k, v),
      remove: (k) => sessionStorage.removeItem(k),
    };
  return choice === 'memory' ? memoryStorage : choice;
};

const storageKeyOf = (host: RestoreHost): string =>
  host.scrollRestoration?.storageKey ?? 'war-data-view-scroll';

/** JSON-serializable, versioned snapshot of the scroll position. */
export function getScrollState(host: RestoreHost): WarDataViewScrollState {
  const keys = host.visibleKeys();
  const index = firstVisibleIndex(host);
  const info = dataViewFeatures.getPageInfo?.(host as never);
  return {
    version: 1,
    anchorKey: keys[index],
    anchorOffset: host.getItemOffset(index) - host.scrollTop,
    index,
    scrollTop: host.scrollTop,
    followingKeys: keys.slice(index + 1, index + 11),
    ...createDrawnOffset(host, keys[index]),
    ...(info ? { page: info.page, pageSize: info.pageSize } : {}),
  };
}

const getRow = (host: RestoreHost, key: Key): Element | undefined =>
  [...(host.shadowRoot?.querySelectorAll('[data-war-row]') ?? [])].find(
    (row) => row.getAttribute('data-key') === String(key),
  );

function createDrawnOffset(host: RestoreHost, key: Key | undefined): { drawnOffset?: number } {
  const row = key === undefined ? undefined : getRow(host, key);
  return row ? { drawnOffset: row.getBoundingClientRect().top - host.getBoundingClientRect().top } : {};
}

/** Estimated heights miss by a few pixels; once drawn, the anchor row is put exactly back. */
function applyDrawnOffset(host: RestoreHost, key: Key, wanted: number, tries = 3): void {
  requestAnimationFrame(() => {
    const row = getRow(host, key);
    if (!row) return;
    const off = row.getBoundingClientRect().top - host.getBoundingClientRect().top - wanted;
    if (Math.abs(off) <= 0.5) return;
    host.scrollTop += off;
    if (tries > 1) applyDrawnOffset(host, key, wanted, tries - 1);
  });
}

/** Restores a snapshot; falls back to the nearest index when the anchor is gone. */
function applyScrollState(
  host: RestoreHost,
  state: WarDataViewScrollState,
): boolean {
  if (state?.version !== 1) return false;
  if (state.page && dataViewFeatures.goToPagerPage)
    dataViewFeatures.goToPagerPage(host as never, state.page);
  const keys = host.visibleKeys();
  const strategy = host.scrollRestoration?.strategy ?? 'anchor';
  let anchored = false;
  let top = state.scrollTop;
  // The anchor, or the first of the rows that followed it which is still there.
  const anchor =
    strategy === 'anchor'
      ? [state.anchorKey, ...(state.followingKeys ?? [])].find((key) => key !== undefined && keys.includes(key))
      : undefined;
  if (anchor !== undefined) {
    top = host.getItemOffset(keys.indexOf(anchor)) - state.anchorOffset;
    anchored = anchor === state.anchorKey;
  }
  if (anchor === undefined && strategy === 'anchor') {
    const nearest = Math.max(0, Math.min(keys.length - 1, state.index));
    top = host.getItemOffset(nearest) - state.anchorOffset;
  }
  host.scrollTop = Math.max(0, top);
  if (anchor !== undefined && state.drawnOffset !== undefined)
    applyDrawnOffset(host, anchor, state.drawnOffset);
  host.scrollRestoration?.onRestore?.({ anchored, state });
  host.emit('restore', { anchored, state });
  return true;
}

/** Writes the current state; storage failures (quota) are swallowed. */
export function saveScrollState(host: RestoreHost): boolean {
  try {
    storageOf(host).set(
      storageKeyOf(host),
      JSON.stringify(getScrollState(host)),
    );
    return true;
  } catch {
    return false;
  }
}

export function loadScrollState(
  host: RestoreHost,
): WarDataViewScrollState | undefined {
  try {
    const raw = storageOf(host).get(storageKeyOf(host));
    return raw ? (JSON.parse(raw) as WarDataViewScrollState) : undefined;
  } catch {
    return undefined;
  }
}

const watched = new WeakSet<object>();

/** After render: restores once from storage and keeps saving on scroll. */
export function syncScrollRestore(host: RestoreHost): void {
  if (!host.scrollRestoration?.enabled || watched.has(host)) return;
  watched.add(host);
  const saved = loadScrollState(host);
  if (saved) applyScrollState(host, saved);
  host.addEventListener('scroll', () => saveScrollState(host), {
    passive: true,
  });
}

export { applyScrollState as restoreScrollState };

registerDataViewFeatures({
  getScrollState,
  restoreScrollState: applyScrollState,
  saveScrollState,
  syncScrollRestore,
});
