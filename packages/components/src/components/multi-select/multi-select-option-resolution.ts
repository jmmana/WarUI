import type { MultiSelectUnresolvedReason } from './ms-resolve.js';
import type { MultiSelectHost } from './multi-select-host.js';
import { MultiSelectPageCache, multiSelectBatches } from './ms-large.js';
import { multiSelectApplyDuplicatePolicy, multiSelectApplyGroups, multiSelectMergeOptions, multiSelectNormalizeOptions } from './ms-options.js';
import { msChooseVariant } from './ms-placement.js';
import { multiSelectResolve, multiSelectUnresolvedDrops } from './ms-resolve.js';
import { multiSelectCleanOptions } from './ms-safety.js';
import { multiSelectOrderGroups } from './ms-tree.js';
import { keyOfValue, groupKeyOf } from './multi-select-keyboard.js';

/** Executes prepareOptions for WarMultiSelect. */
export function createOptions(host: MultiSelectHost, raw: readonly unknown[]): readonly unknown[] {
  const key = host.optionKey;
  const keyOf = (o: unknown): unknown =>
    typeof key === 'function'
      ? key(o)
      : typeof key === 'string' && o !== null && typeof o === 'object'
        ? (o as Record<string, unknown>)[key]
        : host.getOptionValue
          ? host.getOptionValue(o)
          : o !== null && typeof o === 'object' && host.valueField
            ? (o as Record<string, unknown>)[host.valueField]
            : o;
  const r = multiSelectApplyDuplicatePolicy(raw, keyOf, host.duplicatePolicy);
  host.duplicateKeys = r.duplicates;
  if (!host.groupBy) return r.options;
  const groupOf = (o: unknown): string | null | undefined =>
    groupKeyOf(host, o);
  let list = r.options;
  if (host.groups.length > 0)
    list = multiSelectApplyGroups(list, host.groups, groupOf).options;
  if (host.groupOrder !== 'source') {
    const keys = [...new Set(list.map((o) => groupOf(o) ?? ''))];
    const order = multiSelectOrderGroups(keys, host.groupOrder);
    list = [...list].sort(
      (x, y) =>
        order.indexOf(groupOf(x) ?? '') - order.indexOf(groupOf(y) ?? ''),
    );
  }
  const cmp = host.optionSort;
  if (cmp || host.selectedFirst) {
    const selected = new Set(
      host.model.values.map((v) => keyOfValue(host, v)),
    );
    list = [...list].sort((x, y) => {
      if (groupOf(x) !== groupOf(y)) return 0;
      if (host.selectedFirst) {
        const dx = selected.has(keyOf(x)) ? 0 : 1;
        const dy = selected.has(keyOf(y)) ? 0 : 1;
        if (dx !== dy) return dx - dy;
      }
      return cmp ? cmp(x, y) : 0;
    });
  }
  return list;
}

/** Executes resolveVariant for WarMultiSelect. */
export function resolveVariant(host: MultiSelectHost): void {
  if (host.fullscreenBreakpoint <= 0) return;
  const coarse =
    typeof matchMedia === 'function' &&
    matchMedia('(pointer: coarse)').matches;
  host.panelVariant = msChooseVariant(
    globalThis.innerWidth,
    coarse,
    host.fullscreenBreakpoint,
    host.mobileVariant,
  );
}

/** Executes refreshOptions for WarMultiSelect. */
export function refreshOptions(host: MultiSelectHost): void {
  host.requestUpdate('options');
  host.requestUpdate('optionsContext');
}

/** Executes appendOptions for WarMultiSelect. */
export function appendOptions(host: MultiSelectHost, page: readonly unknown[]): void {
  const current = multiSelectNormalizeOptions(
    host.options,
    host.optionsContext,
  );
  const key = host.optionKey;
  const keyOf = (o: unknown): unknown =>
    typeof key === 'function'
      ? key(o)
      : o !== null && typeof o === 'object'
        ? (o as Record<string, unknown>)[key ?? host.valueField ?? 'value']
        : o;
  host.options = multiSelectMergeOptions(current, page, keyOf);
}

/** Computes pageCache for WarMultiSelect. */
export function pageCache(host: MultiSelectHost): MultiSelectPageCache {
  if (!host.pagesCache)
    host.pagesCache = new MultiSelectPageCache(host.pageCacheSize, (page) =>
      host.emit('page-evict', { page }),
    );
  host.pagesCache.capacity = host.pageCacheSize;
  return host.pagesCache;
}

/** Executes retryResolve for WarMultiSelect. */
export async function retryResolve(host: MultiSelectHost): Promise< ReadonlyMap<unknown, MultiSelectUnresolvedReason> > {
  const resolver = host.resolveValues;
  if (!resolver) return host.unresolved;
  const todo = host.model.values.filter((v) => !host.optionModel.find(v));
  if (todo.length === 0) {
    host.unresolved = new Map();
    return host.unresolved;
  }
  const found: { value: unknown; label: string }[] = [];
  const unresolved = new Map<unknown, MultiSelectUnresolvedReason>();
  for (const batch of multiSelectBatches(todo, host.resolveBatchSize)) {
    const out = await multiSelectResolve(batch, resolver);
    found.push(...out.found);
    for (const [k, r] of out.unresolved) unresolved.set(k, r);
  }
  for (const f of found) host.labelCache.set(f.value, f.label);
  host.unresolved = unresolved;
  for (const v of multiSelectUnresolvedDrops(
    unresolved,
    host.unresolvedStrategy,
  ))
    host.model.deselect(v, 'api');
  host.emit('unresolved', { values: [...unresolved] });
  host.requestUpdate();
  return unresolved;
}

/** Executes refresh for WarMultiSelect. */
export async function refresh(host: MultiSelectHost, options: { keepScroll?: boolean } = {},): Promise<readonly unknown[]> {
  const top = host.listScroll;
  host.emit('load-start', {});
  try {
    host.source?.input(host.query);
    await host.updateComplete;
    host.emit('load-end', {});
  } catch (error) {
    host.emit('load-error', { error });
  }
  const stale = host.model.values.filter((v) => !host.optionModel.find(v));
  if (stale.length) {
    if (host.staleSelection === 'remove')
      for (const v of stale) host.model.deselect(v, 'api');
    host.emit('stale-selection', {
      values: stale,
      policy: host.staleSelection,
    });
  }
  if (options.keepScroll) host.listScroll = top;
  return stale;
}

/** Executes cleanOptions for WarMultiSelect. */
export function cleanOptions(host: MultiSelectHost, raw: unknown): unknown[] {
  const { options, warnings } = multiSelectCleanOptions(raw);
  if (host.strictData && warnings.length > 0)
    host.emit('data-warning', { warnings, strict: true });
  else if (warnings.length > 0) host.emit('data-warning', { warnings });
  if (host.maxOptions > 0 && options.length > host.maxOptions) {
    host.emit('limit-exceeded', {
      limit: 'maxOptions',
      max: host.maxOptions,
      size: options.length,
    });
    return options.slice(0, host.maxOptions);
  }
  return options;
}
