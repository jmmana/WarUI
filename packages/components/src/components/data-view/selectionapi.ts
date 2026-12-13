import { registerDataViewFeatures } from './features.js';
import {
  batchSelection,
  clearSelection,
  commitSelection,
  getSelectionModel,
  isSelectable,
  normalizeMode,
} from './selection.js';

type Key = string | number;

interface ApiHost extends HTMLElement {
  selectedKeys: Key[];
  selectionMode: string;
  keyField: string;
  data?: unknown[];
  visibleKeys(): Key[];
  getItemByKey?(key: Key): unknown;
  scrollToItemKey?(key: Key): Promise<unknown>;
}

const scopeKeys = (host: ApiHost, respectFilter: boolean): Key[] =>
  respectFilter
    ? host.visibleKeys()
    : (host.data ?? []).map(
        (item) => (item as Record<string, Key>)[host.keyField]!,
      );

const limitTo = (host: ApiHost, keys: Key[]): Key[] =>
  normalizeMode(host.selectionMode) === 'single' ? keys.slice(-1) : keys;

/** Adds the selectable keys; one 'api' event. Returns how many were added. */
export function selectKeys(host: ApiHost, keys: Key[]): number {
  if (normalizeMode(host.selectionMode) === 'none') return 0;
  const add = keys.filter(
    (key) =>
      !host.selectedKeys.includes(key) && isSelectable(host as never, key),
  );
  if (!add.length) return 0;
  commitSelection(
    host as never,
    limitTo(host, [...new Set([...host.selectedKeys, ...add])]),
    'api',
    'select-keys',
  );
  return add.length;
}

/** Removes keys from the selection; returns how many were removed. */
export function deselectKeys(host: ApiHost, keys: Key[]): number {
  const drop = keys.filter((key) => host.selectedKeys.includes(key));
  if (!drop.length) return 0;
  commitSelection(
    host as never,
    host.selectedKeys.filter((key) => !drop.includes(key)),
    'api',
    'deselect-keys',
  );
  return drop.length;
}

/** Selects every selectable item matching the predicate; returns the count. */
export function selectWhere(
  host: ApiHost,
  predicate: (item: unknown, key: Key) => boolean,
  options: { respectFilter?: boolean } = {},
): number {
  const keys = scopeKeys(host, options.respectFilter !== false).filter((key) =>
    predicate(host.getItemByKey?.(key), key),
  );
  return selectKeys(host, keys);
}

/** Flips the selection of selectable items; swaps the mode in exclude mode. */
export function invertSelection(
  host: ApiHost,
  options: { respectFilter?: boolean } = {},
): boolean {
  const model = getSelectionModel(host as never);
  return batchSelection(host as never, () => {
    if (model.mode === 'exclude') {
      clearSelection(host as never);
      commitSelection(host as never, model.excludedKeys, 'api', 'invert');
      return;
    }
    const scope = scopeKeys(host, options.respectFilter !== false).filter(
      (key) => isSelectable(host as never, key),
    );
    const next = limitTo(host, [
      ...host.selectedKeys.filter((key) => !scope.includes(key)),
      ...scope.filter((key) => !host.selectedKeys.includes(key)),
    ]);
    commitSelection(host as never, next, 'api', 'invert');
  });
}

/** Scrolls to a key; false when it cannot be found. */
export async function scrollToSelectedKey(
  host: ApiHost,
  key?: Key,
): Promise<boolean> {
  const target = key ?? host.selectedKeys[0];
  if (target === undefined || !host.scrollToItemKey) return false;
  try {
    await host.scrollToItemKey(target);
    return true;
  } catch {
    return false;
  }
}

registerDataViewFeatures({
  selectKeys: selectKeys as never,
  deselectKeys: deselectKeys as never,
  selectWhere: selectWhere as never,
  invertSelection: invertSelection as never,
  scrollToSelectedKey: scrollToSelectedKey as never,
});
