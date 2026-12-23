import type { DataViewHost } from './data-view-host.js';
import { featureModule, loadFeature } from '../../base/features.js';

/**
 * Runs a call into the selection code now, or as soon as that code arrives, so
 * a click, a key or a method call made meanwhile is not lost. Until then the
 * caller gets `fallback`; after a failed download the call does nothing.
 */
export function applySelectionCall<T>(host: DataViewHost, run: () => T | undefined, fallback: T): T {
  if (featureModule(host, 'selection')) return run() ?? fallback;
  void loadFeature(host, 'selection').then(run);
  return fallback;
}

/** Keeps select-all and clear for later when their key arrives before the code does. */
export function handleEarlySelectionKey(
  host: DataViewHost,
  event: KeyboardEvent,
  run: () => unknown,
): boolean {
  if (featureModule(host, 'selection')) return false;
  const all = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a';
  if (!all && event.key !== 'Escape') return false;
  if (all) event.preventDefault();
  void loadFeature(host, 'selection').then(run);
  return true;
}
