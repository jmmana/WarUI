import type { DataViewHost } from './data-view-host.js';
import type {
  WarDataViewTemplateResult,
  WarDataViewSlotContext,
  WarDataViewEmptyContext,
  WarDataViewErrorContext,
  WarDataViewFilterExpression,
  WarDataViewActiveFilter,
} from './types.js';
import { nothing, html } from 'lit';
import type {
  WarDataViewExpressionError,
  WarDataViewOperator,
} from './expression.js';
import { loadFeature } from '../../base/features.js';
import { applyFeatureCall } from './data-view-feature-calls.js';
import { dataViewFeatures as F, facetId } from './features.js';
import type { WarDataViewFilterChange } from './facets.js';

/** Executes toolbarTemplate for WarDataView. */
export function toolbarTemplate(
  host: DataViewHost,
  position: 'top' | 'bottom',
): WarDataViewTemplateResult | typeof nothing {
  const template = host.slots?.toolbar;
  if (!template || host.toolbarPosition !== position) return nothing;
  const content = host.safeTemplate(() => template(host.toolbarContext));
  const controls = (root: HTMLElement): HTMLElement[] =>
    [
      ...root.querySelectorAll<HTMLElement>(
        'button, input, select, textarea, [tabindex]',
      ),
    ].filter((node) => !node.hasAttribute('disabled'));
  const rove = (root: HTMLElement, active?: HTMLElement): void =>
    controls(root).forEach((node, index, all) =>
      node.setAttribute(
        'tabindex',
        (active ? node === active : index === 0) || all.length === 1
          ? '0'
          : '-1',
      ),
    );
  return html`<div
    role="toolbar"
    aria-label="Toolbar"
    aria-orientation="horizontal"
    part="toolbar"
    @focusin=${(event: FocusEvent) =>
      rove(event.currentTarget as HTMLElement, event.target as HTMLElement)}
    @keydown=${(event: KeyboardEvent) => {
      const key = event.key;
      if (key !== 'ArrowRight' && key !== 'ArrowLeft') return;
      const root = event.currentTarget as HTMLElement;
      const all = controls(root);
      const at = all.indexOf(event.target as HTMLElement);
      if (at < 0) return;
      if ((event.target as HTMLElement).tagName === 'INPUT') return;
      event.preventDefault();
      all[
        (at + (key === 'ArrowRight' ? 1 : all.length - 1)) % all.length
      ]!.focus();
    }}
  >
    ${content}
  </div>`;
}
/** Computes slotContext for WarDataView. */
export function slotContext(host: DataViewHost): WarDataViewSlotContext {
  return {
    total: host.total ?? host.itemCount,
    visibleCount: host.itemCount,
    layout: host.layout,
  };
}
/** Executes slotWrapper for WarDataView. */
export function getSlotWrapper(
  host: DataViewHost,
  label: 'Header' | 'Footer',
  template:
    | ((context: WarDataViewSlotContext) => WarDataViewTemplateResult)
    | undefined,
): WarDataViewTemplateResult | typeof nothing {
  if (!template) return nothing;
  const content = slotTemplate(host, template);
  return html`<div role="group" aria-label=${label} part=${label.toLowerCase()}>
    ${content}
  </div>`;
}
/** Executes slotTemplate for WarDataView. */
export function slotTemplate(
  host: DataViewHost,
  template:
    | ((context: WarDataViewSlotContext) => WarDataViewTemplateResult)
    | undefined,
): WarDataViewTemplateResult | typeof nothing {
  if (!template) return nothing;
  const context = host.slotContext;
  const result = host.safeTemplate(() => template(context));
  return html`${result}`;
}
/** Computes itemCount for WarDataView. */
export function itemCount(host: DataViewHost): number {
  return host.visible().length;
}
/** Computes emptyContext for WarDataView. */
export function emptyContext(host: DataViewHost): WarDataViewEmptyContext {
  return {
    reason: host.emptyReason,
    query: host.searchText,
    layout: host.layout,
    clearFilters: () => host.clearFilters(),
  };
}
/** Executes errorContext for WarDataView. */
export function errorContext(host: DataViewHost): WarDataViewErrorContext {
  return {
    error: host.failure!,
    retry: () => {
      void host.retry();
    },
    partial: host.rows.length > 0,
    mode: host.errorMode,
  };
}
/** Executes setFilterExpression for WarDataView. */
export function setFilterExpression(
  host: DataViewHost,
  expression: WarDataViewFilterExpression | undefined,
): WarDataViewExpressionError[] {
  if (expression && !F.validateFilterExpression) {
    // Checked and applied when the code arrives.
    void loadFeature(host, 'query').then((code) => code && setFilterExpression(host, expression));
    return [];
  }
  const errors = expression
    ? (F.validateFilterExpression?.(expression, {
        ...F.builtInOperators,
        ...host.operators,
      }) ?? [])
    : [];
  if (errors.length) return errors;
  const previousFilters = host.getFilters();
  host.filterExpression = expression;
  const detail: WarDataViewFilterChange = {
    filters: host.getFilters(),
    previousFilters,
    source: 'api',
  };
  host.onFilterChange?.(detail);
  host.emit('filter-change', detail);
  return [];
}
/** Executes getFilterExpression for WarDataView. */
export function getFilterExpression(
  host: DataViewHost,
): WarDataViewFilterExpression | undefined {
  return host.filterExpression && structuredClone(host.filterExpression);
}
/** Executes validateFilterExpression for WarDataView. */
export function getExpressionErrors(
  host: DataViewHost,
  expression: unknown,
): WarDataViewExpressionError[] {
  const read = () =>
    F.validateFilterExpression?.(expression, { ...F.builtInOperators, ...host.operators });
  return read() ?? applyFeatureCall(host, 'query', read, []);
}
/** Executes registerOperator for WarDataView. */
export function registerOperator(
  host: DataViewHost,
  name: string,
  operator: WarDataViewOperator,
): void {
  host.operators = { ...host.operators, [name]: operator };
}
/** Executes getActiveFilters for WarDataView. */
export function getActiveFilters(
  host: DataViewHost,
): WarDataViewActiveFilter[] {
  const out: WarDataViewActiveFilter[] = [];
  const query = host.searchText.trim();
  if (query)
    out.push({ id: 'search', kind: 'search', label: `Search: "${query}"` });
  syncFacets(host, out);
  return out.map((f) => ({
    ...f,
    label: host.chipFormatter?.(f) ?? f.label,
  }));
}
/** Syncs facets for getActiveFilters. */
function syncFacets(host: DataViewHost, out: WarDataViewActiveFilter[]) {
  for (const facet of host.facets) {
    const id = facetId(facet);
    const value = host.facetState[id];
    if (!value || !(F.isFacetActive?.(value) ?? !!value)) continue;
    const name = facet.label ?? facet.field;
    let parts: string[];
    if (Array.isArray(value))
      parts = value.map((v) => (v === '\u0000empty' ? '(Empty)' : v));
    else if ('values' in value) parts = value.values;
    else if ('preset' in value || 'from' in value || 'to' in value) {
      const date = value;
      parts = [date.preset ?? `${date.from ?? ''}–${date.to ?? ''}`];
    } else {
      const range = value as { min?: number; max?: number; };
      const f = facet.formatValue ?? String;
      parts = [
        `${range.min === undefined ? '' : f(range.min)}–${range.max === undefined ? '' : f(range.max)}`,
      ];
    }
    if (host.chipGrouping === 'value' && parts.length > 1)
      for (const part of parts)
        out.push({
          id: `${id}:${part}`,
          kind: 'facet',
          facetId: id,
          values: [part],
          label: `${name}: ${part}`,
        });

    else
      out.push({
        id,
        kind: 'facet',
        facetId: id,
        values: parts,
        label: `${name}: ${parts.join(', ')}`,
      });
  }
  if (host.filterExpression)
    out.push({
      id: 'expression',
      kind: 'expression',
      label: 'Custom filter',
    });
}

/** Executes removeFilter for WarDataView. */
export function removeFilter(
  host: DataViewHost,
  id: string,
  source: 'user' | 'api' = 'api',
): void {
  const filter = host.getActiveFilters().find((f) => f.id === id);
  if (!filter) return;
  if (filter.kind === 'search') host.setSearch('', source);
  else if (filter.kind === 'expression') host.setFilterExpression(undefined);
  else if (filter.facetId) {
    const current = host.facetState[filter.facetId];
    const rest =
      filter.values && Array.isArray(current) && id.includes(':')
        ? current.filter((v) => !filter.values!.includes(v))
        : filter.values &&
            current &&
            !Array.isArray(current) &&
            'values' in current &&
            id.includes(':')
          ? {
              ...current,
              values: current.values.filter((v) => !filter.values!.includes(v)),
            }
          : null;
    host.setFacetValue(filter.facetId, rest, source);
  }
  host.onChipRemove?.(filter);
}
/** Executes clearAll for WarDataView. */
export function clearAll(host: DataViewHost): void {
  if (host.confirmClearAll && !globalThis.confirm('Clear all filters?')) return;
  const scope = host.clearAllScope;
  const previousFilters = host.getFilters();
  if (scope.includes('search')) host.setSearch('', 'user');
  if (scope.includes('expression')) host.filterExpression = undefined;
  if (scope.includes('facets'))
    host.facetState = structuredClone(host.defaultFilters);
  if (scope.includes('sort')) host.setSort(null, 'user');
  const detail: WarDataViewFilterChange = {
    filters: host.getFilters(),
    previousFilters,
    source: 'user',
  };
  host.onFilterChange?.(detail);
  host.emit('filter-change', detail);
  host.onClearAll?.({ scope: [...scope] });
  host.emit('clear-all', { scope: [...scope] });
}
