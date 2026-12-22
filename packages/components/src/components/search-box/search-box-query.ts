import { loadSuggestions } from './search-box-suggestions.js';
import { msg } from './search-box-api.js';
import { clearFind, ensureHighlightStyles, filterItems, findInRoot, paintFind } from './find.js';
import { parseOperators, splitTerms } from './query.js';
import type { SearchSource } from './search-box-types.js';
import type { SearchBoxHost } from './search-box-host.js';

/** Executes setValue for WarSearchBox. */
export function setValue(host: SearchBoxHost, value: string, notify: boolean, programmatic = false): void {
  host.value = value;
  host.activeIndex = -1;
  host.pickedRange = undefined;
  if (notify)
    host.emit('input', { value, ...(programmatic && { programmatic }) });
  handleQueryUpdate(host);
}

/** Executes afterQueryChange for WarSearchBox. */
export function handleQueryUpdate(host: SearchBoxHost): void {
  syncFind(host);
  loadSuggestions(host);
  if (host.debounce > 0 && !host.composing) {
    host.clock.clearTimeout(host.timer);
    host.timer = host.clock.setTimeout(
      () => handleSearchRun(host, 'debounce'),
      host.debounce,
    );
  }
  if (
    host.minLength > 0 &&
    host.value &&
    host.normalizedValue.length < host.minLength
  )
    host.status = msg(host, 'searchBoxMinHint', {
      min: host.minLength,
    });
}

/** Executes runSearch for WarSearchBox. */
export function handleSearchRun(host: SearchBoxHost, source: SearchSource): boolean {
  const normalized = host.normalizedValue;
  if (
    normalized.length < host.minLength ||
    (host.minLength > 0 && !normalized)
  )
    return false;
  if (host.page !== undefined && source !== 'history') {
    if (
      host.lastSearched !== undefined &&
      normalized !== host.lastSearched &&
      source !== 'page'
    ) {
      host.page = 1;
      host.emit('page', { page: 1 });
    }
  }
  host.lastSearched = normalized;
  if (source !== 'debounce') {
    host.clock.clearTimeout(host.timer);
    host.history.push(normalized);
    if (normalized) host.recentStore?.add(normalized);
    host.menuOpen = false;
  }
  if (host.syncUrl && source !== 'history')
    writeUrl(host, normalized, source !== 'debounce');
  host.emit('search', {
    value: host.value,
    normalized,
    terms: splitTerms(normalized),
    parsed: parseOperators(normalized),
    scope: host.scope,
    source,
    page: host.page,
    chain: host.refinements,
    dateRange: host.dateRange,
  });
  if (host.refine && source === 'submit' && normalized) {
    host.chain = [
      ...host.chain.filter((step) => step !== normalized),
      normalized,
    ];
    host.value = '';
    host.emit('refine', { chain: host.refinements });
    syncFind(host);
  }
  return true;
}

/** Executes writeUrl for WarSearchBox. */
export function writeUrl(host: SearchBoxHost, query: string, push: boolean): void {
  const url = new URL(host.ownerDocument.location.href);
  if (query) url.searchParams.set(host.syncUrl, query);
  else url.searchParams.delete(host.syncUrl);
  const page = `${host.syncUrl}-page`;
  if (host.page !== undefined && host.page > 1)
    url.searchParams.set(page, String(host.page));
  else url.searchParams.delete(page);
  const history = host.ownerDocument.defaultView?.history;
  // With paging, each search is a history entry so that Back keeps the page.
  if (
    push &&
    host.page !== undefined &&
    url.href !== host.ownerDocument.location.href
  )
    history?.pushState(null, '', url);
  else history?.replaceState(null, '', url);
}

/** Executes readUrl for WarSearchBox. */
export function readUrl(host: SearchBoxHost): void {
  const params = new URL(host.ownerDocument.location.href).searchParams;
  const query = params.get(host.syncUrl) ?? '';
  if (host.page !== undefined)
    host.page = Number(params.get(`${host.syncUrl}-page`)) || 1;
  host.value = query;
}

/** Handles handlePop callback for WarSearchBox. */
export function handlePop(host: SearchBoxHost): void {
  if (!host.syncUrl || host.page === undefined) return;
  readUrl(host);
  host.emit('page', { page: host.page });
  handleSearchRun(host, 'history');
}

/** Executes findRoot for WarSearchBox. */
export function findRoot(host: SearchBoxHost): Element | null {
  const scope = host.getRootNode() as Document | ShadowRoot;
  return host.findIn ? scope.querySelector(host.findIn) : null;
}

/** Executes syncFind for WarSearchBox. */
export function syncFind(host: SearchBoxHost): void {
  const root = findRoot(host);
  if (root) {
    ensureHighlightStyles(host.ownerDocument);
    host.ranges = findInRoot(root, host.normalizedValue, 0).ranges;
    host.findState = {
      total: host.ranges.length,
      current: host.ranges.length ? 1 : 0,
    };
    scrollToMatch(host);
  } else if (!host.findIn) {
    clearFind(host.ownerDocument);
  }
  if (host.filterIn)
    host.filterCount = filterItems(
      host.ownerDocument,
      host.filterIn,
      [...host.chain, host.normalizedValue].join(' ').trim(),
    );
}

/** Executes scrollToMatch for WarSearchBox. */
export function scrollToMatch(host: SearchBoxHost): void {
  const range = host.ranges[host.findState.current - 1];
  if (!range) return;
  paintFind(host.ownerDocument, host.ranges, host.findState.current - 1);
  range.startContainer.parentElement?.scrollIntoView?.({ block: 'center' });
}

/** Executes stepFind for WarSearchBox. */
export function applyFindStep(host: SearchBoxHost, direction: 1 | -1): void {
  const total = host.findState.total;
  if (!total) return;
  const current =
    ((host.findState.current - 1 + direction + total) % total) + 1;
  host.findState = { total, current };
  scrollToMatch(host);
}
