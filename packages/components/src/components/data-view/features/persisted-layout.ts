/** Saves and restores the layout, density and columns. */
import type { DataViewHost } from '../data-view-host.js';
import type { WarDataViewStorageAdapter } from '../types.js';
import { dev } from '../data-view-constants.js';

/** Restores the saved layout once. */
export function applyPersisted(host: DataViewHost): void {
  if (!host.persistLayout || host.persistRestored) return;
  host.persistRestored = true;
  // A field the user changed while this code was loading keeps their value.
  const current = [host.layout, host.density, host.gridColumns];
  const changed = current.map(
    (value, index) => !!host.persistBefore && value !== host.persistBefore[index],
  );
  try {
    const raw = getStorage(host)?.getItem(getStorageName(host));
    const saved = JSON.parse(raw || '{}') as Record<string, unknown>;
    const before = host.layout;
    const restores = (field: 'layout' | 'density' | 'columns') =>
      host.persistFields.includes(field) &&
      !changed[['layout', 'density', 'columns'].indexOf(field)];
    if (
      restores('layout') &&
      typeof saved.layout === 'string' &&
      (!host.layoutModes.length || host.layoutModes.includes(saved.layout))
    )
      host.layout = saved.layout;
    if (
      restores('density') &&
      typeof saved.density === 'string'
    )
      host.density = saved.density as typeof host.density;
    if (
      restores('columns') &&
      typeof saved.columns === 'number'
    )
      host.gridColumns = saved.columns;
    if (host.layout !== before) host.announcement = `Layout: ${host.layout}`;
  } catch {
    if (dev()) console.warn('WarDataView: persisted layout is unreadable');
    try {
      getStorage(host)?.removeItem(getStorageName(host));
    } catch {
      /* storage unavailable */
    }
  }
  if (changed.includes(true)) setPersisted(host);
}
/** Saves the chosen layout fields. */
export function setPersisted(host: DataViewHost): void {
  if (!host.persistLayout || !host.persistRestored) return;
  const all = {
    layout: host.layout,
    density: host.density,
    columns: host.gridColumns,
  };
  const value = Object.fromEntries(
    host.persistFields.map((field) => [field, all[field]]),
  );
  try {
    getStorage(host)?.setItem(getStorageName(host), JSON.stringify(value));
  } catch {
    if (dev()) console.warn('WarDataView: storage unavailable, not persisting');
  }
}
/** Forgets the saved layout. */
export function closePersistedLayout(host: DataViewHost): void {
  try {
    getStorage(host)?.removeItem(getStorageName(host));
  } catch {
    /* storage unavailable */
  }
}

/** The storage to write to, when one is usable. */
export function getStorage(
  host: DataViewHost,
): WarDataViewStorageAdapter | undefined {
  try {
    return host.storageAdapter ?? globalThis.localStorage;
  } catch {
    return undefined;
  }
}
/** The key of the saved layout. */
export function getStorageName(host: DataViewHost): string {
  return `war-data-view:${host.persistKey}`;
}
