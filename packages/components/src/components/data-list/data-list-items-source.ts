import { isPlaceholder } from './data-list-constants.js';
import type { DataListHost } from './data-list-host.js';
import type { WarDataListAccessor,WarDataListItem,WarDataListKey,WarDataListPreserveState,WarDataListSource } from './types.js';
import { isMutations } from './data-list-mutations-will-update.js';
import { updateCaptureState } from './data-list-range-snapshot.js';
import { cancel } from './data-list-server-query.js';

/** Computes items for WarDataList. */
export function items(host: DataListHost): WarDataListItem[] {
  if (
    host.trackingMode !== 'mutable' ||
    !host.observeMutations ||
    Object.isFrozen(host.rawItems)
  )
    return host.rawItems;
  if (!host.proxyItems || host.proxyDepth !== host.observationDepth) {
    host.proxyDepth = host.observationDepth;
    const proxies = new WeakMap<object, object>();
    const wrap = (value: object, depth: number): object => {
      if (depth > host.observationDepth || Object.isFrozen(value))
        return value;
      const existing = proxies.get(value);
      if (existing) return existing;
      const proxy = new Proxy(value, {
        get: (target, key, receiver): unknown => {
          const result: unknown = Reflect.get(target, key, receiver);
          const descriptor = Reflect.getOwnPropertyDescriptor(target, key);
          if (
            descriptor &&
            !descriptor.configurable &&
            'writable' in descriptor &&
            !descriptor.writable
          )
            return result;
          return result && typeof result === 'object'
            ? wrap(result, depth + 1)
            : result;
        },
        set: (target, key, value: unknown) => {
          const changed = Reflect.get(target, key) !== value;
          const ok = Reflect.set(target, key, value);
          if (ok && changed && host.observeMutations) host.refresh();
          return ok;
        },
        deleteProperty: (target, key) => {
          const ok = Reflect.deleteProperty(target, key);
          if (ok && host.observeMutations) host.refresh();
          return ok;
        },
      });
      proxies.set(value, proxy);
      return proxy;
    };
    host.proxyItems = wrap(host.rawItems, 0) as WarDataListItem[];
  }
  return host.proxyItems;
}

/** Updates items on WarDataList. */
export function setItems(host: DataListHost, value: WarDataListItem[] | WarDataListSource): void {
  if (!Array.isArray(value)) {
    host.sourceFromItems = value;
    host.requestUpdate('items');
    return;
  }
  if (value === host.rawItems || value === host.proxyItems) {
    isMutations(host);
    return;
  }
  if (host.sourceFromItems) {
    cancel(host, 'superseded');
    host.state('idle');
  }
  host.sourceFromItems = undefined;
  handleSetItems(host, value);
}

/** Emits the kebab-case twin of a camelCase list event. */
export function emitKebabEvent(host: DataListHost, name: string, detail: unknown): void {
  host.emit(
    name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`),
    detail,
  );
}

/** Executes setItems for WarDataList. */
export function handleSetItems(host: DataListHost, items: WarDataListItem[]): void {
  host.rawItems = items;
  host.proxyItems = undefined;
  host.dirty = true;
  host.hasSnapshot = true;
  host.requestUpdate('items');
}

/** Executes fieldAccessor for WarDataList. */
export function fieldAccessor(host: DataListHost, item: WarDataListItem, accessor: WarDataListAccessor | undefined, index = 0,): unknown {
  try {
    if (typeof accessor === 'function') return accessor(item, index) ?? '';
    if (!accessor) return '';
    const parts = [
      ...accessor.matchAll(
        /([^.[\]]+)|\[\s*(?:"([^"]*)"|'([^']*)'|(\d+))\s*\]/g,
      ),
    ].map((match) => match[1] ?? match[2] ?? match[3] ?? match[4] ?? '');
    let value: unknown = item;
    for (const part of parts) {
      if (
        value == null ||
        (typeof value !== 'object' && typeof value !== 'string')
      )
        return '';
      value = (Object(value) as Record<string, unknown>)[part];
    }
    return value ?? '';
  } catch (error) {
    if ((import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV)
      console.warn('WarDataList accessor failed', error);
    return '';
  }
}

/** Executes getKey for WarDataList. */
export function getKey(host: DataListHost, item: WarDataListItem, index = host.rawItems.indexOf(item),): WarDataListKey {
  if (isPlaceholder(item)) return `placeholder-${item.__placeholder}`;
  if (host.itemKey === undefined) return index;
  const key = host.fieldAccessor(item, host.itemKey, index);
  return typeof key === 'number' || typeof key === 'string' ? key : index;
}

/** Executes getItemByKey for WarDataList. */
export function getItemByKey(host: DataListHost, key: WarDataListKey): WarDataListItem {
  return host.rawItems.find(
    (item, index) => host.getKey(item, index) === key,
  );
}

/** Executes refresh for WarDataList. */
export function updateSrc(host: DataListHost, options?: { preserve?: WarDataListPreserveState }): void {
  host.pruneNext = true;
  const hasSource = !!(
    host.dataProvider ??
    host.dataSource ??
    host.sourceFromItems
  );
  if (!hasSource) {
    host.forceAll = true;
    host.dirty = true;
    host.requestUpdate();
    return;
  }
  const idle = 150 - (Date.now() - host.lastUserScroll);
  if (idle > 0) {
    setTimeout(() => host.refresh(options), idle);
    return;
  }
  updateCaptureState(host, options?.preserve);
  host.load();
}

/** Executes reload for WarDataList. */
export function reload(host: DataListHost): void {
  host.cacheStore?.invalidate();
  host.refresh();
}

/** Computes rangeMode for WarDataList. */
export function rangeMode(host: DataListHost): boolean {
  return (
    host.virtualize && host.rangeBuffer !== undefined && !!host.dataProvider
  );
}
