/** Binding to an observable store through `getSnapshot`, `subscribe` and `update`. */
import { devWarn } from '../../base/dev-warn.js';
import { getPath, parsePath, resolveKey } from './object-path.js';
import type { WarPropertyGrid } from './war-property-grid.js';

let origins = 0;
const ids = new WeakMap<WarPropertyGrid, string>();

/** `changeOrigin`, or an id of this grid. */
export function getOrigin(host: WarPropertyGrid): string {
  if (host.changeOrigin) return host.changeOrigin;
  let id = ids.get(host);
  if (!id) ids.set(host, (id = `grid-${++origins}`));
  return id;
}

/** The keys that lead from the store root to what the grid shows. */
const getPrefix = (host: WarPropertyGrid): string[] =>
  host.selector?.length
    ? (parsePath(host.selector, host.pathSyntax) ?? [])
    : [];

/** Takes the selected part of the snapshot; nothing happens when it is the same. */
function getStoreValue(host: WarPropertyGrid): void {
  const snapshot = host.store!.getSnapshot();
  const prefix = getPrefix(host);
  const next = (prefix.length ? getPath(snapshot, prefix) : snapshot) as
    object | undefined;
  if (next === host.heldValue) return;
  host.heldValue = next;
  host.requestUpdate();
}

/** Sends one edit to the store, with its path from the store root. */
export function setStoreValue(
  host: WarPropertyGrid,
  path: readonly string[],
  value: unknown,
): void {
  const full = [...getPrefix(host), ...path].map(resolveKey);
  host.store!.update(full as (string | number)[], value, {
    origin: getOrigin(host),
  });
}

/** Keeps the grid subscribed to `store` while it is in the page. */
export function createSubscription(host: WarPropertyGrid) {
  let store: WarPropertyGrid['store'];
  let selector: WarPropertyGrid['selector'];
  let cancel: (() => void) | undefined;
  const stop = () => {
    cancel?.();
    cancel = undefined;
    store = undefined;
  };
  const sync = () => {
    const wanted = host.isConnected ? host.store : undefined;
    if (wanted === store && host.selector === selector) return;
    stop();
    store = wanted;
    selector = host.selector;
    if (!wanted) return;
    if (host.value !== undefined)
      devWarn(host.localName, 'use store or value, not both.');
    cancel = wanted.subscribe(() => getStoreValue(host));
    getStoreValue(host);
  };
  return { sync, stop };
}
