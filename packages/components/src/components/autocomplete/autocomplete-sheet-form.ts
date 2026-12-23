import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { nothing } from 'lit';
import type { AutocompleteHost } from './autocomplete-host.js';
import { autoCompleteMatchesWordStart,autoCompleteSafeLocale } from './autocomplete-i18n.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Searches the engine, reusing the memoized hits when enabled. */
function getSearchHits(host: AutocompleteHost, query: string) {
  const key = `${query}\u0000${host.maxResults ?? ''}`;
  let hits: ReturnType<typeof host.engine.search>['hits'];
  if (host.memoizeFilter) {
    host.memoStore ??= new Map();
    const cached = host.memoStore.get(key);
    if (cached) {
      host.memoStats.hits++;
      hits = cached;
    } else {
      host.memoStats.misses++;
      hits = host.engine.search(query).hits;
      host.memoStore.set(key, hits);
      if (host.memoStore.size > host.filterCacheSize) {
        const first = host.memoStore.keys().next().value;
        if (first !== undefined) host.memoStore.delete(first);
      }
    }
  } else hits = host.engine.search(query).hits;
  return hits;
}

/** Executes computeFilterOptions for WarAutocomplete. */
export function computeFilterOptions(host: AutocompleteHost, query: string): readonly OptionItem<unknown>[] {
  const mode = host.filterSide ?? (host.source ? 'server' : 'client');
  if (mode === 'server') return host.optionModel.options;
  if (
    host.matchMode === ('wordStart' as 'contains') &&
    !host.filterPredicate &&
    !host.filterFn
  ) {
    const all = host.optionModel.options.filter(
      (o) =>
        query.trim() === '' ||
        autoCompleteMatchesWordStart(o.label, query, host.locale),
    );
    host.totalMatches = all.length;
    return getCollated(host, all);
  }
  if (host.filterPredicate) {
    const fn = host.filterPredicate;
    const all = host.optionModel.options.filter((o) => {
      try {
        return query.trim() === '' || fn(o.item, query);
      } catch {
        return false;
      }
    });
    host.totalMatches = all.length;
    return (host.maxResults ?? 0) > 0 ? all.slice(0, host.maxResults) : all;
  }
  if (host.filterFn) {
    const fn = host.filterFn;
    const all = host.optionModel.options.filter((o) => fn(o, query));
    host.totalMatches = all.length;
    return (host.maxResults ?? 0) > 0 ? all.slice(0, host.maxResults) : all;
  }
  let hits = getSearchHits(host, query);
  host.totalMatches = hits.length;
  if ((host.maxResults ?? 0) > 0) hits = hits.slice(0, host.maxResults);
  const labelField = (host.searchFields ?? ['label']).indexOf('label');
  for (const hit of hits)
    if (labelField >= 0 && hit.field === labelField && hit.ranges.length > 0)
      host.matchRanges.set(hit.option.id, hit.ranges);
  return getCollated(host, hits.map((h) => h.option));
}

/** Executes getCollated for WarAutocomplete. */
export function getCollated(host: AutocompleteHost, options: readonly OptionItem<unknown>[],): readonly OptionItem<unknown>[] {
  if (!host.collate) return options;
  const collator = new Intl.Collator(
    autoCompleteSafeLocale(host.locale),
    host.collatorOptions,
  );
  return [...options].sort((a, b) => collator.compare(a.label, b.label));
}

/** Executes renderSuffix for WarAutocomplete. */
export function renderSuffix(): unknown {
  return nothing;
}

/** Executes syncForm for WarAutocomplete. */
export function syncForm(host: AutocompleteHost): void {
  if (!host.internals) return;
  const disabled = host.disabled;
  const entries =
    disabled || host.name === ''
      ? []
      : host.multiple
        ? host.multiModel.formEntries(host.name)
        : host.model.formEntries();
  if (entries.length === 0) setInternalsFormValue(host.internals, null);
  else if (host.multiple) {
    const data = new FormData();
    for (const [k, v] of entries) data.append(k, v);
    setInternalsFormValue(host.internals, data);
  } else setInternalsFormValue(host.internals, entries[0]?.[1] ?? '');
  if (host.multiple) {
    if (!host.validate()) {
      setInternalsValidity(
        host.internals,
        { valueMissing: true },
        'Select at least ' + String(host.minSelected ?? 1) + '.',
        host.input ?? undefined,
      );
    } else setInternalsValidity(host.internals, {});
    return;
  }
  const validity = host.model.validity;
  if (validity.valueMissing) {
    setInternalsValidity(
      host.internals,
      { valueMissing: true },
      host.model.validationMessage || 'Please fill in this field.',
      host.input ?? undefined,
    );
  } else setInternalsValidity(host.internals, {});
}

/** Executes setOpen for WarAutocomplete. */
export function setOpen(host: AutocompleteHost, open: boolean): void {
  if (open === host.open) return;
  if (open && (host.disabled || host.readonly)) return;
  if (
    !host.emit(open ? 'before-open' : 'before-close', undefined, {
      cancelable: true,
    })
  )
    return;
  host.open = open;
  if (open) {
    host.isEverOpened = true;
    if (host.scrollRestoration)
      queueMicrotask(() =>
        host.setScrollState({ scrollTop: host.savedScroll }),
      );
    const selected = host.optionModel.find(host.model.value);
    const at = selected ? host.results.indexOf(selected) : -1;
    host.tracker.setActiveIndex(host.autoHighlight && at < 0 ? 0 : at);
    host.emit('open', undefined);
    queueMicrotask(() => host.applySheetOpened());
  } else {
    if (host.scrollRestoration)
      host.savedScroll = host.getScrollState().scrollTop;
    host.tracker.setActiveIndex(-1);
    if (host.cancelOnClose && host.source?.loading) host.source.cancel();
    host.emit('close', undefined);
    host.applySheetClosed();
  }
}

/** Computes isInSheetMode for WarAutocomplete. */
export function isInSheetMode(host: AutocompleteHost): boolean {
  return host.presentation === 'sheet' || host.presentation === 'fullscreen';
}

/** Executes getPresentation for WarAutocomplete. */
export function getPresentation(host: AutocompleteHost): string {
  return host.presentation;
}

/** Executes emitBuzz for WarAutocomplete. */
export function emitBuzz(host: AutocompleteHost, kind: 'selection' | 'threshold'): void {
  if (
    host.haptics === 'off' ||
    (host.haptics !== 'all' && host.haptics !== kind) ||
    typeof navigator === 'undefined' ||
    typeof navigator.vibrate !== 'function'
  )
    return;
  navigator.vibrate(kind === 'selection' ? 10 : 20);
}

/** Executes closeSheet for WarAutocomplete. */
export function closeSheet(host: AutocompleteHost, reason = 'api'): void {
  host.closeReason = reason;
  host.setOpen(false);
}
