import { devWarn } from '../../base/dev-warn.js';
import type { WarPivotGridMemberFilter } from './pivot-engine.js';
import { DEFAULT_ORDER, PivotFilterModel } from './pivot-filter-model.js';
import type { WarPivotGridClearOptions, WarPivotGridFilterExplanation, WarPivotGridFilterState } from './pivot-filter-model.js';
import type { WarPivotGridFilter } from './pivot-filter-sort.js';
import type { PivotGridHost } from './pivot-grid-host.js';

/** Executes pruneFilters for WarPivotGrid. */
export function handlePruneFilters(host: PivotGridHost, old: Record<string, WarPivotGridMemberFilter>): void {
  const known = new Set(host.engine?.getFieldList().map((f) => f.name));
  host.filters = Object.fromEntries(
    Object.entries(old).filter(([f]) => known.has(f)),
  );
}

/** Executes makeFilterModel for WarPivotGrid. */
export function createFilterModel(host: PivotGridHost): PivotFilterModel {
  return new PivotFilterModel({
    engineConfig: () => host.config(),
    records: () => host.engine?.getRecords() ?? host.getDataSource(),
    rows: () => host.rows,
    columns: () => host.columns,
    values: () => host.values,
    memberFilters: () => host.fieldFilters,
    setMemberFilter: (f, v) => {
      if (v) host.fieldFilters.set(f, v);
      else host.fieldFilters.delete(f);
    },
    reportFilters: () => host.reportFilters ?? [],
    allowMultiple: () => host.allowMultipleFiltersPerField,
    order: () => host.filterEvaluationOrder ?? DEFAULT_ORDER,
    locale: () => host.sortLocale,
    emit: (name, detail, cancelable) =>
      host.emit(name, detail, { cancelable: !!cancelable }),
    warn: (m) => devWarn('war-pivot-grid', m, true),
    changed: () => host.filtersChanged(),
    locked: (f) =>
      !!(host.fields ?? []).find((x) => x.name === f)?.filterLocked,
    fieldCaption: (f) =>
      (host.fields ?? []).find((x) => x.name === f)?.caption ?? f,
    descriptions: () => host.filterDescriptions,
    now: () => new Date(),
  });
}

/** Executes filtersChanged for WarPivotGrid. */
export function handleFiltersChanged(host: PivotGridHost): void {
  host.filterTick += 1;
  if (host.serverMode()) host.scheduleQuery();
  else void host.recompute();
  host.persistFilters();
  host.requestUpdate();
}

/** Executes persistFilters for WarPivotGrid. */
export function handlePersistFilters(host: PivotGridHost): void {
  const storage = host.stateStorage;
  if (!storage) return;
  void storage.setItem(
    host.stateStorageKey,
    JSON.stringify({
      filters: host.filterModel.filterState(),
      sorts: host.filterModel.sortState(),
    }),
  );
}

/** Executes restoreFilterState for WarPivotGrid. */
export async function handleRestoreFilterState(host: PivotGridHost): Promise<boolean> {
  const raw = await host.stateStorage?.getItem(host.stateStorageKey);
  if (!raw) return false;
  const saved = JSON.parse(raw) as {
    filters?: unknown;
    sorts?: unknown;
  };
  if (saved.filters) host.setFilterState(saved.filters);
  if (saved.sorts) host.setSortState(saved.sorts);
  return true;
}

/** Executes applyFilter for WarPivotGrid. */
export function applyFilter(host: PivotGridHost, field: string, filter: WarPivotGridFilter | readonly WarPivotGridFilter[],): boolean {
  return host.filterModel.applyFilter(field, filter);
}

/** Executes clearFilter for WarPivotGrid. */
export function handleClearFilter(host: PivotGridHost, field: string, options?: { force?: boolean }): boolean {
  return host.filterModel.clearFilter(field, options);
}

/** Executes clearAllFilters for WarPivotGrid. */
export function handleClearAllFilters(host: PivotGridHost, options?: WarPivotGridClearOptions): string[] {
  return host.filterModel.clearAll(options);
}

/** Executes undoLastFilterAction for WarPivotGrid. */
export function handleUndoLastFilterAction(host: PivotGridHost): boolean {
  return host.filterModel.undoLast();
}

/** Executes getFieldFilters for WarPivotGrid. */
export function getFieldFilters(host: PivotGridHost, field: string): readonly WarPivotGridFilter[] {
  return host.filterModel.getFilters(field);
}

/** Executes getFilterState for WarPivotGrid. */
export function getFilterState(host: PivotGridHost): WarPivotGridFilterState {
  return host.filterModel.filterState();
}

/** Executes setFilterState for WarPivotGrid. */
export function setFilterState(host: PivotGridHost, state: unknown): { ok: boolean; errors: string[] } {
  return host.filterModel.setFilterState(state, host.knownField);
}

/** Executes describeFilter for WarPivotGrid. */
export function formatDescribeFilter(host: PivotGridHost, field: string): string {
  return host.filterModel.describe(field);
}

/** Executes explainFilters for WarPivotGrid. */
export function handleExplainFilters(host: PivotGridHost): WarPivotGridFilterExplanation {
  return {
    ...host.filterModel.explain(),
    totalsMode: host.totalsMode,
  };
}

/** Executes setReportFilter for WarPivotGrid. */
export function setReportFilter(host: PivotGridHost, field: string, values: readonly unknown[]): boolean {
  return host.filterModel.setReportSelection(field, values);
}

/** Executes getReportFilter for WarPivotGrid. */
export function getReportFilter(host: PivotGridHost, field: string): readonly unknown[] {
  return host.filterModel.getReportSelection(field);
}

/** Executes getAvailableFilterTypes for WarPivotGrid. */
export function getAvailableFilterTypes(host: PivotGridHost): string[] {
  const all = [
    'members',
    'label',
    'value',
    'topN',
    'topPercent',
    'topSum',
    'date',
  ];
  const caps = host.dataSource?.capabilities;
  if (!host.serverMode() || !caps?.filterTypes || caps.clientFallback)
    return all;
  return all.filter((t) => caps.filterTypes?.includes(t));
}
