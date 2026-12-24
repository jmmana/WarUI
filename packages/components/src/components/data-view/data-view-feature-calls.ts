import type { DataViewHost } from './data-view-host.js';
import { featureModule, loadFeature } from '../../base/features.js';
import { dataViewFeatures as F } from './features.js';

/**
 * Runs a call into a lazy feature now, or as soon as its code arrives, so a
 * method call made meanwhile is not lost. Until then the caller gets
 * `fallback`; after a failed download the call does nothing.
 */
export function applyFeatureCall<T>(host: DataViewHost, name: string, run: () => T | undefined, fallback: T): T {
  if (featureModule(host, name)) return run() ?? fallback;
  void loadFeature(host, name).then(run);
  return fallback;
}

/** The same for a call that answers later: it answers once the code has arrived. */
export async function loadFeatureAnswer<T>(host: DataViewHost, name: string, run: () => Promise<T> | undefined, fallback: T): Promise<T> {
  if (!featureModule(host, name)) await loadFeature(host, name);
  return (await run()) ?? fallback;
}

/** Reads from a lazy feature; before its code is there, `fallback`. Reading downloads nothing. */
export function getFeatureState<T>(host: DataViewHost, name: string, read: () => T | undefined, fallback: T): T {
  return featureModule(host, name) ? (read() ?? fallback) : fallback;
}

/** Applies the query kept in the URL, now or when the code that reads it arrives. */
export function handleUrlRestore(host: DataViewHost): void {
  const restore = (): void => {
    const restored = F.parseQueryState?.(location.search, host.urlSync?.paramPrefix);
    if (restored) host.setQueryState(restored);
  };
  if (F.parseQueryState) restore();
  else void loadFeature(host, 'query').then(restore);
}

type Method = keyof typeof F;

/**
 * Calls a method of the theme (`look`), `state` or grouping, tree and detail
 * (`localGroups`) code: now when it is registered, or once it arrives, so the call is not lost. Until then the
 * answer is `fallback`.
 */
export function handlePartCall<T>(host: DataViewHost, part: 'look' | 'state' | 'localGroups', method: Method, fallback: T, ...args: unknown[]): T {
  const run = () => (F[method] as ((...all: unknown[]) => T | undefined) | undefined)?.(host, ...args);
  if (F[method]) return run() ?? fallback;
  void loadFeature(host, part).then(run);
  return fallback;
}

/** The old name of the theme call, for code that imports it. */
export function applyThemeCall(host: DataViewHost, name: 'setTheme' | 'setDensity' | 'refreshStyles' | 'printView', ...args: unknown[]): void {
  handlePartCall(host, 'look', name, undefined as void, ...args);
}

/** The same for a method that answers with a promise: it answers after the code has arrived. */
export async function loadStateAnswer<T>(host: DataViewHost, method: Method, fallback: T, ...args: unknown[]): Promise<T> {
  if (!F[method]) await loadFeature(host, 'state');
  return (await (F[method] as ((...all: unknown[]) => Promise<T> | undefined) | undefined)?.(host, ...args)) ?? fallback;
}
