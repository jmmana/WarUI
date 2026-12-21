import { getAsyncSourceCallbacks } from './autocomplete-async-callbacks.js';
import type { Page } from '@warlockcode/warui-core/listbox/async-source';
import type { ValueChangeDetail } from '@warlockcode/warui-core/listbox/value-model';
import type { AutoCompleteCacheStore } from './autocomplete-cache.js';
import { getAutoCompleteCacheStore } from './autocomplete-cache.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import type { WarAutocomplete } from './war-autocomplete.js';
import { applyEditCompletion } from './autocomplete-values-validation.js';

/** Executes getModelProps for WarAutocomplete. */
export function getModelProps(host: AutocompleteHost): import('@warlockcode/warui-core').ValueModelProps<unknown> {
  return {
    getOptionLabel: (value: unknown) =>
      host.optionModel.find(value)?.label ??
      (typeof value === 'string' ? value : String(value)),
    allowCustomValue: host.freeText,
    ...(host.compareWith ? { compareWith: host.compareWith } : {}),
    ...(host.beforeValueChange
      ? { beforeValueChange: host.beforeValueChange }
      : {}),
    ...(host.parseInput ? { parseInput: host.parseInput } : {}),
    ...(host.deserializeValue
      ? { deserializeValue: host.deserializeValue }
      : {}),
    ...(host.vetoTimeoutMs !== undefined
      ? { vetoTimeoutMs: host.vetoTimeoutMs }
      : {}),
    onStateChange: (state: { dirty: boolean; touched: boolean }) =>
      host.emit('state-change', state),
    onCleared: (detail: { hadValue: boolean }) =>
      host.emit('cleared', detail),
    escapeBehavior: host.escapeBehavior,
    blurBehavior: host.blurBehavior,
    clearable: host.clearable,
    readOnly: host.readonly,
    disabled: host.disabled,
    required: host.required,
    name: host.name,
    findOptionByLabel: (text: string) => {
      const folded = text.trim().toLowerCase();
      const hit = host.optionModel.options.find(
        (o) => o.label.toLowerCase() === folded && !o.disabled,
      );
      return hit ? host.optionModel.committedOf(hit) : undefined;
    },
  };
}

/** Executes handleValueChange for WarAutocomplete. */
export function handleValueChange(host: AutocompleteHost, value: unknown, detail: ValueChangeDetail<unknown>,): void {
  host.syncingValue = true;
  host.value =
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
      ? String(value)
      : '';
  host.syncingValue = false;
  host.typed = false;
  if (!host.isReplaying) {
    host.undoStack.push(host.lastCommitted);
    if (host.undoStack.length > 100) host.undoStack.shift();
    host.redoStack = [];
  }
  host.lastCommitted = host.value;
  applyEditCompletion(host);
  host.emit('change', { value, reason: detail.reason });
}

/** Handles handleConnectivity callback for WarAutocomplete. */
export function handleConnectivity(host: AutocompleteHost): void {
  const online = host.isOffline ? !host.isOffline() : navigator.onLine;
  host.emit('connectivity-change', { online });
  host.requestUpdate();
  if (online && host.source?.offlineFallback) host.source.refresh();
}

/** Executes getAsyncOptions for WarAutocomplete. */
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
    ...(host.localRefinement ? { refine: host.computeRefineLocally } : {}),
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

/** Executes computeMapGroups for WarAutocomplete. */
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

/** Computes getRequestError for WarAutocomplete. */
export function getRequestError(host: AutocompleteHost): unknown {
  return host.source?.error;
}

/** Computes getActiveItem for WarAutocomplete. */
export function getActiveItem(host: AutocompleteHost): unknown {
  return host.tracker.active?.item;
}

/** Executes createCacheStore for WarAutocomplete. */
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
