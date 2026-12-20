import type { DataViewHost } from './data-view-host.js';
import { key } from './data-view-masonry-strip-index.js';
import { dataViewFeatures as F, facetId } from './features.js';
import type {
  WarDataViewFacetValue,
  WarDataViewFilterChange,
} from './facets.js';
import type {
  WarDataViewTemplateResult,
  WarDataViewSearchChange,
  WarDataViewSearchField,
  WarDataViewEmptyReason,
  WarDataViewItem,
  WarDataViewLayout,
} from './types.js';
import { nothing, html } from 'lit';

/** Executes queryStateChanged for WarDataView. */
export function queryStateChanged(host: DataViewHost): void {
  const state = host.getQueryState();
  host.onQueryStateChange?.(state);
  host.emit('query-state-change', state);
  const sync = host.urlSync;
  if (sync?.enabled === false || !sync || typeof history === 'undefined')
    return;
  const prefix = sync.paramPrefix ?? 'dv.';
  const params = new URLSearchParams(location.search);
  for (const key of [...params.keys()])
    if (key.startsWith(prefix)) params.delete(key);
  const hasState =
    state.sort.length ||
    state.search ||
    state.scope ||
    Object.keys(state.facets).length ||
    state.expression;
  const query = hasState
    ? [params.toString(), F.serializeQueryState?.(state, prefix) ?? '']
        .filter(Boolean)
        .join('&')
    : params.toString();
  const url = `${location.pathname}${query ? `?${query}` : ''}${location.hash}`;
  if (sync.mode === 'replace') history.replaceState(null, '', url);
  else history.pushState(null, '', url);
}
/** Executes getFilters for WarDataView. */
export function getFilters(
  host: DataViewHost,
): Record<string, WarDataViewFacetValue> {
  return structuredClone(host.facetState);
}
/** Executes setFacetValue for WarDataView. */
export function setFacetValue(
  host: DataViewHost,
  id: string,
  value: WarDataViewFacetValue | null,
  source: 'user' | 'api' = 'api',
): void {
  const facet = host.facets.find((f) => facetId(f) === id);
  if (!facet) {
    console.warn(`WarDataView: unknown facet "${id}"`);
    return;
  }
  const previousFilters = host.getFilters();
  const next = { ...host.facetState };
  if (value === null || !(F.isFacetActive?.(value) ?? !!value)) delete next[id];
  else next[id] = value;
  if (JSON.stringify(next) === JSON.stringify(previousFilters)) return;
  host.facetState = next;
  const detail: WarDataViewFilterChange = {
    filters: host.getFilters(),
    previousFilters,
    source,
  };
  host.onFilterChange?.(detail);
  host.emit('filter-change', detail);
}
/** Executes facetPanel for WarDataView. */
export function facetPanel(
  host: DataViewHost,
): WarDataViewTemplateResult | typeof nothing {
  return host.renderFeature('facets') as
    WarDataViewTemplateResult | typeof nothing;
}
/** Computes resultCount for WarDataView. */
export function resultCount(host: DataViewHost): number {
  return host.itemCount;
}
/** Executes setSearch for WarDataView. */
export function setSearch(
  host: DataViewHost,
  text: string,
  source: 'user' | 'api' = 'api',
): void {
  clearTimeout(host.searchTimer);
  let query = text;
  if (query.length > 500) {
    console.warn('WarDataView: search query truncated to 500 characters');
    query = query.slice(0, 500);
  }
  host.searchDraft = query;
  const previousQuery = host.searchText;
  if (previousQuery === query) return;
  host.searchText = query;
  const detail: WarDataViewSearchChange = { query, previousQuery, source };
  host.onSearchChange?.(detail);
  host.emit('search-change', detail);
}
/** Executes clearSearch for WarDataView. */
export function clearSearch(host: DataViewHost): void {
  host.setSearch('', 'api');
}
/** Executes flushSearch for WarDataView. */
export function flushSearch(host: DataViewHost): void {
  if (host.searchDraft !== host.searchText)
    host.setSearch(host.searchDraft, 'user');
}
/** Executes setSearchScope for WarDataView. */
export function setSearchScope(host: DataViewHost, scope: string): void {
  const previousScope = host.searchScope;
  if (previousScope === scope) return;
  host.searchScope = scope;
  const detail = { scope, previousScope };
  host.onSearchScopeChange?.(detail);
  host.emit('search-scope-change', detail);
}
/** Executes searchFieldList for WarDataView. */
export function searchFieldList(
  host: DataViewHost,
): WarDataViewSearchField[] | undefined {
  return host.searchFields?.map((entry) =>
    typeof entry === 'string' ? { field: entry } : entry,
  );
}
/** Executes searchInput for WarDataView. */
export function searchInput(host: DataViewHost, value: string): void {
  host.searchDraft = value;
  host.onSearchInput?.({ query: value });
  clearTimeout(host.searchTimer);
  if (host.searchOnEnter) return;
  if (value === '' || host.searchDebounceMs <= 0) host.setSearch(value, 'user');
  else
    host.searchTimer = setTimeout(
      () => host.setSearch(value, 'user'),
      host.searchDebounceMs,
    );
}
/** Executes searchTemplate for WarDataView. */
export function searchTemplate(
  host: DataViewHost,
): WarDataViewTemplateResult | typeof nothing {
  return host.renderFeature('search') as
    WarDataViewTemplateResult | typeof nothing;
}
/** Executes clearFilters for WarDataView. */
export function clearFilters(host: DataViewHost): void {
  host.setSearch('', 'api');
  host.filter = undefined;
  host.filterExpression = undefined;
  void host.updateComplete.then(() => {
    host.shadowRoot
      ?.querySelector<HTMLElement>('[data-war-row][data-key]')
      ?.focus();
  });
}
/** Executes loadingResult for WarDataView. */
export function loadingResult(host: DataViewHost): WarDataViewTemplateResult {
  const skeleton =
    host.layoutSkeletonTemplates?.[host.layout] ??
    host.skeletonTemplate ??
    (F.defaultSkeleton?.(host) as typeof host.skeletonTemplate);
  if (!skeleton)
    return html`<div role="status">
      ${host.safeTemplate(host.loadingTemplate)}
    </div>`;
  const count =
    host.skeletonCount === 'auto'
      ? Math.max(1, Math.min(host.pageSize || 10, 12))
      : Math.max(0, Number(host.skeletonCount) || 0);
  return html`<div
    role="status"
    part="skeletons"
    data-animation=${host.skeletonAnimation}
  >
    <span class="war-visually-hidden">Loading</span>
    ${Array.from({ length: count }, (_, index) => html`<div aria-hidden="true" part="skeleton">${host.safeTemplate(() => skeleton(index))}</div>`)}
  </div>`;
}
/** Executes emptyTemplateResult for WarDataView. */
export function emptyTemplateResult(
  host: DataViewHost,
): WarDataViewTemplateResult {
  const context = host.emptyContext;
  const template =
    context.reason === 'filtered'
      ? (host.noResultsTemplate ?? host.emptyTemplate)
      : host.emptyTemplate;
  return html`<div role="status" part="empty">
    ${
      context.reason === 'filtered' &&
      context.query &&
      !host.noResultsTemplate &&
      host.emptyTemplate === host.defaultEmpty
        ? html`No results for “${context.query}”`
        : host.safeTemplate(() => template(context))
    }
  </div>`;
}
/** Computes showEmpty for WarDataView. */
export function showEmpty(host: DataViewHost): boolean {
  return (
    host.state === 'empty' || (host.state === 'loaded' && host.itemCount === 0)
  );
}
/** Computes emptyReason for WarDataView. */
export function emptyReason(host: DataViewHost): WarDataViewEmptyReason {
  return host.rows.length ? 'filtered' : 'no-data';
}
/** Executes resolveGap for WarDataView. */
export function resolveGap(
  host: DataViewHost,
  value: string | number | undefined,
): string {
  const tokens: Record<string, string> = {
    none: '0px',
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '32px',
  };
  const text = String(value ?? 'md').trim();
  if (text in tokens) return tokens[text]!;
  if (/^\d+(\.\d+)?$/.test(text)) return `${text}px`;
  if (/^\d+(\.\d+)?(px|rem|em|%|vw|vh|ch)$/.test(text)) return text;
  console.warn(`WarDataView: invalid gap "${text}", using md`);
  return tokens.md!;
}
/** Executes parseRatio for WarDataView. */
export function parseRatio(
  host: DataViewHost,
  value: string | number | undefined,
): string | undefined {
  if (value === undefined || value === 'none') return undefined;
  const text = String(value).trim();
  const pair = /^(\d+(?:\.\d+)?)\s*[/:]\s*(\d+(?:\.\d+)?)$/.exec(text);
  if (pair && Number(pair[1]) > 0 && Number(pair[2]) > 0)
    return `${pair[1]} / ${pair[2]}`;
  if (/^\d+(\.\d+)?$/.test(text) && Number(text) > 0) return text;
  console.warn(`WarDataView: invalid media aspect ratio "${text}"`);
  return undefined;
}
/** Executes mediaBox for WarDataView. */
export function mediaBox(
  host: DataViewHost,
  item: WarDataViewItem,
): WarDataViewTemplateResult | typeof nothing {
  return host.renderFeature('media', item) as
    WarDataViewTemplateResult | typeof nothing;
}
/** Executes getLayout for WarDataView. */
export function getLayout(host: DataViewHost): WarDataViewLayout {
  return host.layout;
}
/** Executes setLayout for WarDataView. */
export function setLayout(
  host: DataViewHost,
  next: WarDataViewLayout,
  source: 'user' | 'api' = 'api',
): boolean {
  if (host.layoutModes.length && !host.layoutModes.includes(next)) {
    console.warn(`WarDataView: layout "${next}" is not in layoutModes`);
    return false;
  }
  if (!host.applyingBreakpoint && host.breakpoints)
    host.layoutOverridden = true;
  const previous = host.layout;
  if (previous === next) return true;
  host.layout = next;
  host.announcement = `Layout: ${next}`;
  const detail = { previous, next, source };
  host.onLayoutChange?.(detail);
  host.emit('layout-change', detail);
  return true;
}
