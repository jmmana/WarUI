import { dataViewFeatures, registerDataViewFeatures } from './features.js';

type Key = string | number;

export interface WarDataViewScrollState {
  version: 1;
  anchorKey?: Key;
  /** Distance of the anchor row's top from the viewport top, in px. */
  anchorOffset: number;
  index: number;
  scrollTop: number;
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

/** Index of the row containing the current scroll position. */
function firstVisibleIndex(host: RestoreHost): number {
  let low = 0;
  let high = Math.max(0, host.visibleKeys().length - 1);
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (host.getItemOffset(mid) <= host.scrollTop) low = mid;
    else high = mid - 1;
  }
  return low;
}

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
    ...(info ? { page: info.page, pageSize: info.pageSize } : {}),
  };
}

/** Restores a snapshot; falls back to the nearest index when the anchor is gone. */
export function restoreScrollState(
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
  if (strategy === 'anchor' && state.anchorKey !== undefined) {
    const at = keys.indexOf(state.anchorKey);
    if (at >= 0) {
      top = host.getItemOffset(at) - state.anchorOffset;
      anchored = true;
    }
  }
  if (!anchored && strategy === 'anchor') {
    const nearest = Math.max(0, Math.min(keys.length - 1, state.index));
    top = host.getItemOffset(nearest) - state.anchorOffset;
  }
  host.scrollTop = Math.max(0, top);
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
  if (saved) restoreScrollState(host, saved);
  host.addEventListener('scroll', () => saveScrollState(host), {
    passive: true,
  });
}

registerDataViewFeatures({
  getScrollState,
  restoreScrollState,
  saveScrollState,
  syncScrollRestore,
});
