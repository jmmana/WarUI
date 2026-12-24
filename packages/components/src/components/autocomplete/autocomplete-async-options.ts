import type { Page } from '@warlockcode/warui-core/listbox/async-source';
import { getAsyncSourceCallbacks } from './autocomplete-async-callbacks.js';
import type { AutoCompleteCacheStore } from './autocomplete-cache.js';
import { getAutoCompleteCacheStore } from './autocomplete-cache.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import type { WarAutocomplete } from './war-autocomplete.js';

/** The options of the async source that follow from the attributes. */
export function getAsyncOptions(host: AutocompleteHost): Partial< import('@warlockcode/warui-core').AsyncSourceOptions<unknown> > {
  const edges = host.throttleEdges;
  return {
    loadingDelayMs: host.loadingDelay,
    inputRateMode:
      host.inputRateMode === 'throttle' ? 'throttle' : 'debounce',
    throttleLeading: edges !== 'trailing',
    throttleTrailing: edges !== 'leading',
    ...(host.timeoutMs > 0 ? { timeoutMs: host.timeoutMs } : {}),
    ...(host.retryAttempts > 0
      ? { retry: { attempts: host.retryAttempts, baseMs: host.retryBaseMs } }
      : {}),
    ...(host.pageSize > 0 ? { pageSize: host.pageSize } : {}),
    ...(host.adaptiveDebounce
      ? { adaptiveDebounce: host.adaptiveDebounce }
      : {}),
    ...(host.dedupeKey ? { dedupeKey: host.dedupeKey } : {}),
    ...(host.cache && !host.sensitive
      ? {
          cache: {
            ...(host.cache === true ? {} : host.cache),
            store: createCacheStore(host),
          },
        }
      : {}),
    ...(host.dedupeInFlight ? {} : { dedupe: false }),
    ...(host.localRefinement
      ? {
          refine: (items: readonly unknown[], query: string) =>
            computeRefineLocally(host, items, query),
        }
      : {}),
    ...(host.isOffline ? { isOffline: host.isOffline } : {}),
    ...(host.announcements?.messages
      ? { messages: host.announcements.messages }
      : {}),
    ...(host.cacheKey ? { cacheKey: host.cacheKey } : {}),
    ...(host.streamMode ? { streamMode: host.streamMode } : {}),
    ...(host.staleWhileRevalidate ? { staleWhileRevalidate: true } : {}),
    ...getAsyncSourceCallbacks(host),
  };
}

/** Wraps `dataSource` to add the locale and map grouped responses. */
export function computeMapGroups(host: AutocompleteHost, ds: NonNullable<WarAutocomplete['dataSource']>,): NonNullable<WarAutocomplete['dataSource']> {
  const map = host.groupsResponseMapper;
  const locale = host.locale;
  if (!map && !locale) return ds;
  return (async (ctx: Parameters<typeof ds>[0]) => {
    // With `locale` set the source also receives `locale` and `normalizedQuery`.
    const res = await ds(
      locale
        ? ({
            ...ctx,
            locale,
            normalizedQuery: ctx.query
              .normalize('NFKC')
              .toLocaleLowerCase(locale),
          } as typeof ctx)
        : ctx,
    );
    if (!map) return res;
    return Array.isArray(res)
      ? map(res as readonly unknown[])
      : { ...res, items: map((res as { items: readonly unknown[] }).items) };
  }) as typeof ds;
}

/** Creates the request cache of the source and remembers it on the host. */
export function createCacheStore(host: AutocompleteHost): AutoCompleteCacheStore<Page<unknown>> {
  const options = host.cache === true || !host.cache ? {} : host.cache;
  host.cacheStore = getAutoCompleteCacheStore<Page<unknown>>({
    ...(options.maxEntries !== undefined
      ? { maxEntries: options.maxEntries }
      : {}),
    ...(options.ttlMs !== undefined ? { ttlMs: options.ttlMs } : {}),
    ...(host.cacheNamespace ? { namespace: host.cacheNamespace } : {}),
    ...(host.cacheAdapter ? { adapter: host.cacheAdapter } : {}),
    onHit: (key) => host.emit('cache-hit', { key }),
    onSet: (key) => host.emit('cache-set', { key }),
    onInvalidated: (keys) => host.emit('cache-invalidated', { keys }),
  });
  return host.cacheStore;
}

/** Narrows the loaded items to the typed text while the server answers. */
function computeRefineLocally(host: AutocompleteHost, items: readonly unknown[], query: string,): readonly unknown[] {
  const needle = query.trim().toLowerCase();
  return items.filter((item) =>
    (host.itemToString
      ? host.itemToString(item)
      : String(
          typeof item === 'object' && item && host.textField
            ? (item as Record<string, unknown>)[host.textField]
            : item,
        )
    )
      .toLowerCase()
      .includes(needle),
  );
}
