import { create } from './multi-select-creation.js';
import { bulk } from './multi-select-selection.js';
import type { MultiSelectHost } from './multi-select-host.js';
import { multiSelectTier } from './ms-filter.js';
import { multiSelectEdge } from './ms-keys.js';
import { multiSelectFilterChunked } from './ms-large.js';
import { multiSelectShouldAutofocus } from './ms-mobile.js';
import { multiSelectClamp } from './ms-safety.js';
import { computeResults, setOpen } from './multi-select-open-state.js';

/** Executes filterOffThread for WarMultiSelect. */
export async function filterOffThread(host: MultiSelectHost, query: string): Promise<number[]> {
  return multiSelectFilterChunked(
    host.results.map((o) => o.label),
    query,
  );
}

/** Executes fireSearch for WarMultiSelect. */
export function fireSearch(host: MultiSelectHost, query: string): void {
  host.emit('search-input', { query });
  clearTimeout(host.searchTimer);
  host.searchTimer = setTimeout(() => {
    if (query.trim().length < host.searchMinLength) return;
    host.searchAbort?.abort();
    host.searchAbort = new AbortController();
    host.emit('search', {
      query,
      previousQuery: host.lastQuery,
      signal: host.searchAbort.signal,
      requestId: ++host.requestId,
    });
    host.lastQuery = query;
  }, host.searchDebounce);
}

/** Executes prepareSearchIndex for WarMultiSelect. */
export function createSearchIndex(host: MultiSelectHost): void {
  computeResults(host);
  if (host.indexReadyFired) return;
  host.indexReadyFired = true;
  host.emit('indexready', { optionCount: host.results.length });
}

/** Executes shouldAutofocusSearch for WarMultiSelect. */
export function shouldAutofocusSearch(host: MultiSelectHost): boolean {
  return multiSelectShouldAutofocus(
    host.mobileSearchAutofocus,
    host.results.length,
    host.searchAutofocusThreshold,
    host.mobileNow,
  );
}

/** Executes setFilter for WarMultiSelect. */
export function setFilter(host: MultiSelectHost, query: string): void {
  host.query = query;
  host.source?.input(query);
  host.results = computeResults(host);
  host.tracker.update(host.results);
  host.tracker.setActiveIndex(-1);
  host.requestUpdate();
}

/** Executes clearFilter for WarMultiSelect. */
export function clearFilter(host: MultiSelectHost): void {
  host.setFilter('');
}

/** Executes getFilterState for WarMultiSelect. */
export function getFilterState(host: MultiSelectHost): { query: string; count: number; hidden: number } {
  return {
    query: host.query,
    count: host.results.length,
    hidden: host.hiddenResultCount,
  };
}

/** Executes getMatchInfo for WarMultiSelect. */
export function getMatchInfo(host: MultiSelectHost, value: unknown,): { tier: number; ranges: readonly [number, number][] } | undefined {
  const option = host.optionModel.find(value);
  if (!option || !host.results.includes(option)) return undefined;
  return {
    tier: multiSelectTier(
      host.query,
      option.label,
      host.filterLocale || undefined,
    ),
    ranges: host.matchRanges.get(option.id) ?? [],
  };
}

/** Executes clearMatching for WarMultiSelect. */
export function applyClearMatching(host: MultiSelectHost): boolean {
  const result = bulk(host).clearAll('visible');
  host.requestUpdate();
  return result.applied;
}

/** Executes selectAllMatching for WarMultiSelect. */
export function selectAllMatching(host: MultiSelectHost): { query: string; total: number | undefined } {
  return { query: host.query, total: host.serverTotal };
}

/** Executes setSearchQuery for WarMultiSelect. */
export function setSearchQuery(host: MultiSelectHost, text: string, options: { immediate?: boolean; openOnQuery?: boolean } = {},): void {
  if (host.destroyed) return;
  host.setFilter(text);
  if (options.immediate) {
    clearTimeout(host.searchTimer);
    host.emit('search', {
      query: text,
      previousQuery: host.lastQuery,
      requestId: ++host.requestId,
    });
    host.lastQuery = text;
  } else fireSearch(host, text);
  if (options.openOnQuery) host.show();
}

/** Executes getSearchQuery for WarMultiSelect. */
export function getSearchQuery(host: MultiSelectHost): string {
  return host.query;
}

/** Handles onInput callback for WarMultiSelect. */
export function handleInput(host: MultiSelectHost, event: Event): void {
  const clamped = multiSelectClamp(
    (event.target as HTMLInputElement).value,
    host.maxSearchLength,
  );
  const typed = clamped.text;
  if (clamped.cut) {
    (event.target as HTMLInputElement).value = typed;
    host.emit('limit-exceeded', {
      limit: 'maxSearchLength',
      max: host.maxSearchLength,
    });
  }
  const composing = (event as InputEvent).isComposing;
  if (host.allowCreate && !composing && /[，、；]$/u.test(typed)) {
    create(host, typed.slice(0, -1));
    (event.target as HTMLInputElement).value = host.query;
    return;
  }
  host.mark('filter');
  host.query = typed;
  fireSearch(host, typed);
  if (composing && !host.filterDuringComposition) return;
  host.source?.input(host.query);
  host.bulkMessage = '';
  if (host.openOn.includes('type')) setOpen(host, true);
  host.results = computeResults(host);
  host.tracker.update(host.results);
  host.tracker.setActiveIndex(-1);
  host.activeGroup = undefined;
  if (host.announceDelay > 0) {
    host.holdResults = true;
    clearTimeout(host.holdTimer);
    host.holdTimer = setTimeout(() => {
      host.holdResults = false;
    }, host.announceDelay);
  }
  if (host.autoActivate && host.query !== '') {
    const first = multiSelectEdge(
      host.results.length,
      'first',
      host.disabledAt,
    );
    if (first >= 0) host.tracker.setActiveIndex(first);
  }
  host.emit('input', { text: host.query });
}
