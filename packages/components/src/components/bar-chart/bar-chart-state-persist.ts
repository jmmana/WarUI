/** Persistence and URL sync of `war-bar-chart` state. */
import {
  diffState,
  encodeStateToken,
  serializeState,
  stateToUrlParams,
  type WarBarChartStateSlice,
} from './bar-chart-state.js';
import { getStateSlices } from './bar-chart-state-copy.js';
import type { StateController } from './bar-chart-state-control.js';
import type { WarBarChartState } from './bar-chart-types.js';

/** Gets the persistence storage, local storage by default. */
export function getStorage(c: StateController) {
  const { persistStorage } = c.options;
  if (persistStorage) return persistStorage;
  return {
    get: (key: string) => localStorage.getItem(key),
    set: (key: string, value: string) => localStorage.setItem(key, value),
    remove: (key: string) => localStorage.removeItem(key),
  };
}

/** Gets the URL sync options and adapter, when enabled. */
export function getUrlSync(c: StateController) {
  const sync = c.options.urlSync;
  if (!sync) return undefined;
  const adapter = sync.adapter ?? {
    read: () => location.search,
    write: (search: string, mode: 'push' | 'replace') =>
      history[mode === 'push' ? 'pushState' : 'replaceState'](
        history.state,
        '',
        `${location.pathname}${search}${location.hash}`,
      ),
    subscribe: (listener: () => void) => {
      addEventListener('popstate', listener);
      return () => removeEventListener('popstate', listener);
    },
  };
  return { sync, adapter };
}

/** Selects the state slices that are persisted. */
export function getPersisted(
  c: StateController,
  state: WarBarChartState,
): [string, unknown][] {
  const { persistInclude, persistExclude } = c.options;
  return Object.entries(state).filter(
    ([slice]) =>
      persistInclude?.includes(slice as WarBarChartStateSlice) !== false &&
      !persistExclude?.includes(slice as WarBarChartStateSlice),
  );
}

/** Saves the changed slices after a debounce. */
export function updateState(c: StateController, changed: string[]): void {
  const { persistKey, persistDebounceMs = 150 } = c.options;
  if (!persistKey) return;
  for (const slice of changed) c.stamps[slice] = c.now();
  clearTimeout(c.saveTimer);
  const write = async () => {
    try {
      const text = serializeState(
        Object.fromEntries(getPersisted(c, c.host.getState())),
        {
          v: c.options.version,
          chartId: c.options.chartId,
          savedAt: c.now(),
        },
      );
      await getStorage(c).set(
        persistKey,
        JSON.stringify({ ...JSON.parse(text), stamps: c.stamps }),
      );
    } catch (error) {
      c.options.onPersistError?.(error);
    }
  };
  c.saveTimer = setTimeout(() => void write(), persistDebounceMs);
}

/** Writes the changed state into the address after a debounce. */
export function createStateUrl(c: StateController): void {
  const url = getUrlSync(c);
  if (!url) return;
  const { prefix = 'bc.', slices, encoding, maxLength = 2000 } = url.sync;
  clearTimeout(c.urlTimer);
  c.urlTimer = setTimeout(() => {
    const params = new URLSearchParams(url.adapter.read());
    for (const key of [...params.keys()])
      if (key.startsWith(prefix)) params.delete(key);
    const state = c.host.getState();
    // Only what differs from the starting view goes into the address.
    const moved = getStateSlices(
      state,
      Object.keys(diffState(c.initial, state)),
    );
    const wanted = slices ? getStateSlices(moved, slices) : moved;
    const readable = stateToUrlParams(wanted, { prefix });
    const compact =
      encoding === 'compact' ||
      (encoding === 'auto' && readable.toString().length > maxLength);
    if (compact) params.set(`${prefix}s`, encodeStateToken(wanted));
    else for (const [key, value] of readable) params.append(key, value);
    const search = `?${params}`;
    url.adapter.write(search, url.sync.mode ?? 'replace');
    url.sync.onSync?.(search);
  }, url.sync.debounceMs ?? 150);
}
