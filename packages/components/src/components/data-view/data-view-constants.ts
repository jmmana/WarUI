import type { WarDataViewItem, WarDataViewLoadState } from './types.js';

export const transitions: Record<
  WarDataViewLoadState,
  readonly WarDataViewLoadState[]
> = {
  idle: ['loading', 'loaded', 'empty'],
  loading: ['idle', 'loaded', 'empty', 'error'],
  loaded: ['idle', 'loading', 'refreshing', 'empty', 'error'],
  empty: ['idle', 'loading', 'refreshing', 'loaded', 'error'],
  error: ['idle', 'loading', 'loaded', 'empty'],
  refreshing: ['idle', 'loading', 'loaded', 'empty', 'error'],
};

export const display = (value: unknown): string =>
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean'
    ? String(value)
    : '';

export const dev = () =>
  (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV !== false;

export const snapshot = (item: WarDataViewItem): string => {
  try {
    return JSON.stringify(item);
  } catch {
    return '';
  }
};

/** Stringifies a primitive; objects become an empty string instead of '[object Object]'. */
export function toText(value: unknown): string {
  return typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint'
    ? String(value)
    : '';
}
