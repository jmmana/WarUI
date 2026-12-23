import { html } from 'lit';
import { html as staticHtml,unsafeStatic } from 'lit/static-html.js';
import type { DataListHost } from './data-list-host.js';
import type { WarDataListQueryFilterModel } from './query.js';
import { deserializeQuery,getFilterOperator,validateFilterModel } from './query.js';
import { toText } from './text.js';
import type { WarDataList } from './war-data-list.js';
import { handleQueryChanged } from './data-list-query-sort.js';
import { applyRestored } from './data-list-server-query.js';

/** Executes restoreQuery for WarDataList. */
export function applyQuery(host: DataListHost): void {
  const config = host.persistState;
  if (config) {
    const store =
      config.adapter ??
      (config.storage === 'session'
        ? globalThis.sessionStorage
        : globalThis.localStorage);
    try {
      const saved = JSON.parse(store?.getItem(config.key) ?? 'null') as {
        version: number;
        query: Partial<ReturnType<WarDataList['getQuery']>>;
      } | null;
      if (saved && saved.version === (config.version ?? 1)) {
        applyRestored(host, saved.query);
        host.event('stateRestored', {
          query: saved.query,
          source: 'storage',
        });
      }
    } catch {
      /* corrupt state is ignored */
    }
  }
  if (host.urlSync && globalThis.location) {
    const raw = host.urlSync.deserialize
      ? host.urlSync.deserialize(globalThis.location.search)
      : deserializeQuery(
          globalThis.location.search,
          host.urlSync.paramPrefix ?? '',
        );
    if (Object.keys(raw).length) {
      applyRestored(host, raw);
      host.event('stateRestored', { query: raw, source: 'url' });
    }
  }
}

/** Executes highlighted for WarDataList. */
export function highlighted(host: DataListHost, text: string) {
  const ranges = host.getHighlightRanges(text);
  if (!ranges.length) return text;
  const parts: unknown[] = [];
  let at = 0;
  for (const [start, end] of ranges) {
    parts.push(text.slice(at, start));
    const piece = text.slice(start, end);
    parts.push(
      host.renderHighlight
        ? host.renderHighlight(piece)
        : staticHtml`<${unsafeStatic(host.highlightTag)} class=${host.highlightClass}>${piece}</${unsafeStatic(host.highlightTag)}>`,
    );
    at = end;
  }
  parts.push(text.slice(at));
  return html`${parts}`;
}

/** Executes setFilter for WarDataList. */
export function setFilter(host: DataListHost, model: WarDataListQueryFilterModel | undefined, source = 'api',): void {
  host.filterModel = model;
  host.event('filterChange', { filter: model, source });
  handleQueryChanged(host, source, ['filter']);
}

/** Executes clearFilter for WarDataList. */
export function clearFilter(host: DataListHost): void {
  host.setFilter(undefined);
}

/** Executes clearAllFilters for WarDataList. */
export function closeAllFilters(host: DataListHost): void {
  host.filterModel = undefined;
  host.facetSelection = {};
  host.searchTerm = '';
  host.draftSearch = '';
  host.event('filterChange', { filter: undefined, source: 'api' });
  handleQueryChanged(host, 'api', ['filter', 'facets']);
}

/** Executes validateFilterModel for WarDataList. */
export function handleValidateFilterModel(host: DataListHost, model: WarDataListQueryFilterModel = host.filterModel ?? [],): string[] {
  return validateFilterModel(model, {
    maxDepth: host.filterBuilder?.maxDepth,
    allowNot: host.filterBuilder?.allowNot,
    fields: host.filterFields,
  });
}

/** Executes toggleFacet for WarDataList. */
export function toggleFacet(host: DataListHost, field: string, value: unknown): void {
  const facet = host.facets?.find((f) => f.field === field);
  const current = host.facetSelection[field] ?? [];
  const has = current.includes(value);
  host.facetSelection = {
    ...host.facetSelection,
    [field]: has
      ? current.filter((v) => v !== value)
      : facet?.multiSelect === false
        ? [value]
        : [...current, value],
  };
  host.event('facetChange', { field, values: host.facetSelection[field] });
  handleQueryChanged(host, 'user', ['facets']);
}

/** Executes chips for WarDataList. */
export function chips(host: DataListHost): { id: string; label: string; remove: () => void }[] {
  const out: { id: string; label: string; remove: () => void }[] = [];
  const flat = Array.isArray(host.filterModel) ? host.filterModel : [];
  flat.forEach((condition, index) => {
    const text = host.activeFilterFormatter
      ? host.activeFilterFormatter(condition)
      : `${host.filterFields?.find((f) => f.field === condition.field)?.label ?? condition.field} ${getFilterOperator(condition.operator)?.label ?? condition.operator} ${toText(condition.value)}`.trim();
    out.push({
      id: `f${index}`,
      label: text,
      remove: () =>
        host.setFilter(
          flat.filter((_, i) => i !== index),
          'user',
        ),
    });
  });
  for (const [field, values] of Object.entries(host.facetSelection))
    for (const value of values)
      out.push({
        id: `${field}:${String(value)}`,
        label: `${field}: ${String(value)}`,
        remove: () => host.toggleFacet(field, value),
      });
  if (host.searchTerm)
    out.push({
      id: 'search',
      label: `Search: ${host.searchTerm}`,
      remove: () => host.clearSearch(),
    });
  return out;
}

/** Executes persistQuery for WarDataList. */
export function persistQuery(host: DataListHost): void {
  if (!host.persistState) return;
  const config = host.persistState;
  const store =
    config.adapter ??
    (config.storage === 'session'
      ? globalThis.sessionStorage
      : globalThis.localStorage);
  try {
    const query = host.getQuery() as unknown as Record<string, unknown>;
    const picked = config.include
      ? Object.fromEntries(
          Object.entries(query).filter(([k]) => config.include!.includes(k)),
        )
      : query;
    store?.setItem(
      config.key,
      JSON.stringify({ version: config.version ?? 1, query: picked }),
    );
  } catch {
    /* storage unavailable */
  }
}

/** Executes clearStoredState for WarDataList. */
export function clearStoredState(host: DataListHost): void {
  const config = host.persistState;
  if (!config) return;
  try {
    (
      config.adapter ??
      (config.storage === 'session'
        ? globalThis.sessionStorage
        : globalThis.localStorage)
    )?.removeItem?.(config.key);
  } catch {
    /* ignore */
  }
}
