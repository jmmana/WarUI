import type { PropertyValues } from 'lit';
import type { AutocompleteHost } from './autocomplete-host.js';
import type { WarAutocomplete } from './war-autocomplete.js';
import { applyTeardownSource } from './autocomplete-cache-source-scopes.js';

/** Sets up or tears down the data source when a source-related prop changed. */
export function syncDataSource(
  host: AutocompleteHost,
  changed: PropertyValues<WarAutocomplete>,
): void {
  if (
    changed.has('dataSource') ||
    changed.has('debounce') ||
    changed.has('minLength') ||
    changed.has('loadingDelay') ||
    changed.has('inputRateMode') ||
    changed.has('throttleEdges') ||
    changed.has('timeoutMs') ||
    changed.has('retryAttempts') ||
    changed.has('retryBaseMs') ||
    changed.has('pageSize') ||
    changed.has('adaptiveDebounce') ||
    changed.has('dedupeKey') ||
    changed.has('adapter') ||
    changed.has('groupsResponseMapper') ||
    changed.has('locale') ||
    changed.has('hooks') ||
    changed.has('cache') ||
    changed.has('cacheAdapter') ||
    changed.has('cacheNamespace') ||
    changed.has('localRefinement') ||
    changed.has('dedupeInFlight') ||
    changed.has('isOffline') ||
    changed.has('announcements') ||
    changed.has('cacheKey') ||
    changed.has('streamMode') ||
    changed.has('staleWhileRevalidate')
  ) {
    if (host.getEffectiveDataSource()) host.applySetupSource();
    else applyTeardownSource(host);
  }
}

/** Applies the loaded-items cap and returns the items to show. */
export function getEvictLoadedItems(host: AutocompleteHost) {
  let asyncItems = host.source?.results;
  if (
    asyncItems &&
    host.maxLoadedItems !== undefined &&
    asyncItems.length > host.maxLoadedItems
  ) {
    const drop = asyncItems.length - host.maxLoadedItems;
    if (host.evictSrc !== asyncItems) {
      host.evictSrc = asyncItems;
      host.evictSlice = asyncItems.slice(drop);
    }
    asyncItems = host.evictSlice ?? asyncItems;
    if (drop !== host.evictedTotal) {
      host.evictedTotal = drop;
      host.emit('page-evicted', { count: drop });
    }
  }
  return asyncItems;
}
