import { getNextSortState } from './pivot-a11.js';
import { getValueKey } from './pivot-aggregators.js';
import type { WarPivotGridResult } from './pivot-engine.js';
import type { WarPivotGridSortState } from './pivot-filter-model.js';
import { memberText } from './pivot-filter-sort.js';
import type { WarPivotGridSortConfig } from './pivot-filter-sort.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { Col } from './pivot-grid-row-columns.js';
import { sortMembersByLocale } from './pivot-i18n.js';

/** Executes sortBy for WarPivotGrid. */
export function handleSortBy(host: PivotGridHost, axis: 'rows' | 'columns', measure: string, direction: 'asc' | 'desc' | 'none',): void {
  const field = host.rows[0];
  if (!field) return;
  if (direction === 'none') host.setFieldSort(field, undefined);
  else
    host.setFieldSort(field, {
      mode: 'value',
      measure,
      columnPath: [],
      order: direction,
    });
  host.emit('sort-changed', { axis, measure, direction });
  host.a11yCtl.announce(
    host.a11yCtl.t(
      direction === 'asc'
        ? 'sortedAsc'
        : direction === 'desc'
          ? 'sortedDesc'
          : 'sortedNone',
    ) + `: ${measure}`,
  );
}

/** Executes headerSort for WarPivotGrid. */
export function handleHeaderSort(host: PivotGridHost, e: Event, c: Col, result: WarPivotGridResult): void {
  if (!host.headerSortEnabled) return;
  if ((e.target as Element).closest?.('.toggle, .resize-handle')) return;
  const field = host.rows[0];
  const measure = result.values[c.vi]?.id;
  if (!field || !measure) return;
  const path = c.kind === 'grand' ? [] : [...c.node.path];
  const current = host.sortAria(c, result) ?? 'none';
  const next = getNextSortState(
    host.a11y?.sortCycle ?? 'asc-desc-none',
    current,
  );
  if (next === 'none') host.setFieldSort(field, undefined);
  else
    host.setFieldSort(field, {
      mode: 'value',
      measure,
      columnPath: path,
      order: next === 'ascending' ? 'asc' : 'desc',
    });
  host.emit('sort-changed', { axis: 'columns', measure, direction: next });
  host.a11yCtl.announce(
    host.a11yCtl.t(
      next === 'ascending'
        ? 'sortedAsc'
        : next === 'descending'
          ? 'sortedDesc'
          : 'sortedNone',
    ) + `: ${result.values[c.vi]?.caption ?? measure}`,
  );
  host.a11yCtl.restoreFocusAfterRender(e.currentTarget as Element | null);
}

/** Executes getSortState for WarPivotGrid. */
export function getSortState(host: PivotGridHost): WarPivotGridSortState {
  return host.filterModel.sortState();
}

/** Executes setSortState for WarPivotGrid. */
export function setSortState(host: PivotGridHost, state: unknown): void {
  host.filterModel.setSortState(state, host.knownField);
}

/** Executes getFieldSort for WarPivotGrid. */
export function getFieldSort(host: PivotGridHost, field: string): WarPivotGridSortConfig | undefined {
  return host.filterModel.getSort(field);
}

/** Executes setFieldSort for WarPivotGrid. */
export function setFieldSort(host: PivotGridHost, field: string, config: WarPivotGridSortConfig | undefined,): boolean {
  return host.filterModel.setSort(field, config);
}

/** Executes firstIndexer for WarPivotGrid. */
export function handleFirstIndexer(host: PivotGridHost): ( field: string, key: string, label?: string, ) => number {
  const cache = new Map<string, Map<string, number>>();
  const records = host.engine?.getRecords() ?? [];
  return (field, key, label) => {
    let m = cache.get(field);
    if (!m) {
      m = new Map();
      records.forEach((r, i) => {
        const v = r[field];
        for (const k of [getValueKey(v ?? null), memberText(v)])
          if (!m?.has(k)) m?.set(k, i);
      });
      cache.set(field, m);
    }
    return (
      m.get(key) ??
      (label === undefined ? undefined : m.get(label)) ??
      Number.MAX_SAFE_INTEGER
    );
  };
}

/** Executes sortMemberLabels for WarPivotGrid. */
export function handleSortMemberLabels(host: PivotGridHost, labels: readonly string[], direction: 'asc' | 'desc' = 'asc',): string[] {
  return sortMembersByLocale(
    labels,
    host.locale,
    host.i18n?.collator,
    direction,
  );
}
