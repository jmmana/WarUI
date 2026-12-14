import {
  PivotEngine,
  pivotCellKey,
  type PivotAxisNode,
  type PivotEngineConfig,
  type WarPivotGridLayout,
  type WarPivotGridRecordContext,
  type WarPivotGridResult,
  type WarPivotGridValue,
} from './pivot-engine.js';
import {
  boundsSwapped,
  dateMatches,
  isAggregateFilter,
  labelMatches,
  memberText,
  pickRanked,
  sortNodes,
  validateFilter,
  valueMatches,
  type PivotCandidate,
  type WarPivotGridFilter,
  type WarPivotGridSortConfig,
} from './pivot-filter-sort.js';
import type { WarPivotGridRecord } from './pivot-schema.js';

export const FILTER_STATE_VERSION = 1;

export type WarPivotGridEvaluationStage =
  'report' | 'member' | 'value' | 'topBottom';

export const DEFAULT_ORDER: readonly WarPivotGridEvaluationStage[] = [
  'report',
  'member',
  'value',
  'topBottom',
];

export interface WarPivotGridReportFilter {
  field: string;
  display?: 'dropdown' | 'slicer';
  multiSelect?: boolean;
  showItemsWithNoData?: boolean;
}

/** Where a filter state may be stored; nothing is stored without it. */
export interface WarPivotGridStateStorage {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): void | Promise<void>;
}

export interface WarPivotGridFilterState {
  version: number;
  filters: Record<string, WarPivotGridFilter[]>;
  report: Record<string, unknown[]>;
}

export interface WarPivotGridSortState {
  version: number;
  fields: Record<string, WarPivotGridSortConfig>;
}

export interface WarPivotGridFilterStep {
  stage: WarPivotGridEvaluationStage;
  field: string;
  type: string;
  description: string;
  membersBefore: number;
  membersAfter: number;
}

export interface WarPivotGridFilterExplanation {
  order: readonly WarPivotGridEvaluationStage[];
  totalsMode: 'visible' | 'all';
  steps: WarPivotGridFilterStep[];
}

export interface WarPivotGridClearOptions {
  includeReportFilters?: boolean;
  includeSorts?: boolean;
  preserveLocked?: boolean;
  force?: boolean;
}

/** What the model needs from the grid. */
export interface PivotFilterHost {
  engineConfig(): PivotEngineConfig;
  records(): readonly WarPivotGridRecord[];
  rows(): readonly string[];
  columns(): readonly string[];
  values(): readonly WarPivotGridValue[];
  /** Member checklist filters kept by the field list popup. */
  memberFilters(): ReadonlyMap<
    string,
    { type: 'include' | 'exclude'; values: unknown[] }
  >;
  setMemberFilter(
    field: string,
    f: { type: 'include' | 'exclude'; values: unknown[] } | undefined,
  ): void;
  reportFilters(): readonly WarPivotGridReportFilter[];
  allowMultiple(): boolean;
  order(): readonly WarPivotGridEvaluationStage[];
  locale(): string | undefined;
  emit(name: string, detail: unknown, cancelable?: boolean): boolean;
  warn(message: string): void;
  changed(): void;
  locked(field: string): boolean;
  fieldCaption(field: string): string;
  descriptions(): Readonly<Record<string, string>> | undefined;
  now(): Date;
}

type Ctx = WarPivotGridRecordContext;

const clone = <T>(v: T): T =>
  v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T);

/** Filters, sorts, report filters and their state. */
export class PivotFilterModel {
  private filters = new Map<string, WarPivotGridFilter[]>();
  private sorts = new Map<string, WarPivotGridSortConfig>();
  /** Selected members of each report filter (include list). */
  private report = new Map<string, unknown[]>();
  private undo: {
    filters: Map<string, WarPivotGridFilter[]>;
    sorts: Map<string, WarPivotGridSortConfig>;
    report: Map<string, unknown[]>;
    members: [string, { type: 'include' | 'exclude'; values: unknown[] }][];
  }[] = [];
  private steps: WarPivotGridFilterStep[] = [];
  notice = '';

  constructor(private readonly host: PivotFilterHost) {}

  /** Seeds sorts and filters from `fields[]` settings. */
  seed(
    fields: readonly {
      name: string;
      sortOrder?: 'asc' | 'desc' | 'none';
      sortMode?: WarPivotGridSortConfig['mode'];
      sortByMeasure?: string;
      sortByColumnPath?: readonly string[];
      tieBreaker?: 'label' | 'dataOrder';
      unlistedMembersPosition?: 'first' | 'last';
      comparator?: WarPivotGridSortConfig['comparator'];
      customOrder?: readonly unknown[];
      filter?: unknown;
    }[],
  ): void {
    this.sorts.clear();
    for (const f of fields) {
      if (f.sortMode || f.sortOrder === 'none')
        this.sorts.set(f.name, {
          mode: f.sortMode ?? 'label',
          order: f.sortOrder ?? 'asc',
          ...(f.sortByMeasure ? { measure: f.sortByMeasure } : {}),
          ...(f.sortByColumnPath ? { columnPath: f.sortByColumnPath } : {}),
          ...(f.tieBreaker ? { tieBreaker: f.tieBreaker } : {}),
          ...(f.unlistedMembersPosition
            ? { unlistedMembersPosition: f.unlistedMembersPosition }
            : {}),
          ...(f.comparator ? { comparator: f.comparator } : {}),
          ...(f.customOrder ? { customOrder: f.customOrder.map(String) } : {}),
        });
      if (f.filter && !validateFilter(f.filter))
        this.filters.set(f.name, [f.filter as WarPivotGridFilter]);
    }
  }

  /** Report filters only, for the `all` totals mode. */
  unfiltered(): WarPivotGridResult {
    const tests = [...this.report].map(([field, sel]) => {
      const keys = new Set(sel.map(String));
      return (c: Ctx) => keys.has(memberText(c.value(field)));
    });
    return this.scratch(
      (c) => tests.every((t) => t(c)),
      this.host.rows(),
      this.host.columns(),
    );
  }

  // ------------------------------------------------------------- queries

  getFilters(field: string): readonly WarPivotGridFilter[] {
    const list = [...(this.filters.get(field) ?? [])];
    const m = this.host.memberFilters().get(field);
    if (m)
      list.unshift(
        m.type === 'include'
          ? { type: 'members', include: m.values }
          : { type: 'members', exclude: m.values },
      );
    return list;
  }

  activeFields(): string[] {
    const out = new Set<string>([...this.filters.keys()]);
    for (const f of this.host.memberFilters().keys()) out.add(f);
    for (const f of this.report.keys()) out.add(f);
    return [...out].filter(
      (f) => this.getFilters(f).length || this.report.get(f)?.length,
    );
  }

  hasFilter(field: string): boolean {
    return this.activeFields().includes(field);
  }

  getReportSelection(field: string): readonly unknown[] {
    return this.report.get(field) ?? [];
  }

  getSort(field: string): WarPivotGridSortConfig | undefined {
    return this.sorts.get(field);
  }

  sortFields(): string[] {
    return [...this.sorts.keys()];
  }

  clearable(options: WarPivotGridClearOptions = {}): string[] {
    const out = this.activeFields().filter(
      (f) =>
        (options.includeReportFilters !== false ||
          !this.host.reportFilters().some((r) => r.field === f)) &&
        !(options.preserveLocked !== false && this.host.locked(f)),
    );
    if (options.includeSorts) out.push(...this.sortFields());
    return out;
  }

  // ---------------------------------------------------------------- undo

  private snapshot(): void {
    this.undo.push({
      filters: new Map([...this.filters].map(([k, v]) => [k, clone(v)])),
      sorts: new Map(this.sorts),
      report: new Map([...this.report].map(([k, v]) => [k, [...v]])),
      members: [...this.host.memberFilters()].map(([k, v]) => [
        k,
        { type: v.type, values: [...v.values] },
      ]),
    });
    if (this.undo.length > 50) this.undo.shift();
  }

  canUndo(): boolean {
    return this.undo.length > 0;
  }

  undoLast(): boolean {
    const s = this.undo.pop();
    if (!s) return false;
    this.filters = s.filters;
    this.sorts = s.sorts;
    this.report = s.report;
    const now = [...this.host.memberFilters().keys()];
    for (const f of now) this.host.setMemberFilter(f, undefined);
    for (const [f, v] of s.members) this.host.setMemberFilter(f, v);
    this.host.emit('filter-undo', {});
    this.host.changed();
    return true;
  }

  // -------------------------------------------------------------- filters

  /** Applies one filter (or several) to a field; false when it was refused. */
  applyFilter(
    field: string,
    filter: WarPivotGridFilter | readonly WarPivotGridFilter[],
    options: { force?: boolean } = {},
  ): boolean {
    const list = Array.isArray(filter)
      ? [...(filter as WarPivotGridFilter[])]
      : [filter as WarPivotGridFilter];
    for (const f of list) {
      const error = validateFilter(f);
      if (error) {
        this.host.emit('filter-rejected', { field, reason: error });
        this.notice = error;
        return false;
      }
    }
    if (this.host.locked(field) && !options.force) {
      this.host.emit('filter-rejected', { field, reason: 'locked' });
      return false;
    }
    const previous = this.getFilters(field);
    if (
      !this.host.emit(
        'before-filter-apply',
        { field, previous, filters: list },
        true,
      )
    )
      return false;
    this.snapshot();
    let replaced = false;
    const members = list.filter((f) => f.type === 'members');
    const rest = list.filter((f) => f.type !== 'members');
    if (!this.host.allowMultiple()) {
      const hadOther = previous.length > 0;
      const sameKind =
        previous.length === list.length &&
        previous.every((p, i) => p.type === list[i]?.type);
      replaced = hadOther && !sameKind;
      this.filters.delete(field);
      this.host.setMemberFilter(field, undefined);
    } else if (rest.length) {
      const keep = (this.filters.get(field) ?? []).filter(
        (e) => !rest.some((r) => r.type === e.type),
      );
      this.filters.set(field, keep);
    }
    for (const m of members) {
      if (m.type !== 'members') continue;
      if (m.include)
        this.host.setMemberFilter(field, {
          type: 'include',
          values: [...m.include],
        });
      else if (m.exclude)
        this.host.setMemberFilter(field, {
          type: 'exclude',
          values: [...m.exclude],
        });
      else this.host.setMemberFilter(field, undefined);
    }
    if (rest.length)
      this.filters.set(field, [...(this.filters.get(field) ?? []), ...rest]);
    if (!this.filters.get(field)?.length) this.filters.delete(field);
    this.notice = replaced
      ? `The previous filter on ${this.host.fieldCaption(field)} was replaced.`
      : '';
    const first = rest.find((f) => f.type === 'label');
    if (first?.type === 'label' && boundsSwapped(first, this.host.locale())) {
      this.notice = 'The bounds were swapped because From was greater than To.';
      this.host.emit('filter-notice', { field, notice: this.notice });
    }
    if (replaced)
      this.host.emit('filter-notice', { field, notice: this.notice });
    this.host.emit('filter-change', {
      field,
      previous,
      current: this.getFilters(field),
    });
    this.host.changed();
    return true;
  }

  clearFilter(field: string, options: { force?: boolean } = {}): boolean {
    if (this.host.locked(field) && !options.force) return false;
    if (!this.hasFilter(field)) return false;
    const previous = this.getFilters(field);
    this.snapshot();
    this.filters.delete(field);
    this.report.delete(field);
    this.host.setMemberFilter(field, undefined);
    this.host.emit('filter-change', { field, previous, current: [] });
    this.host.changed();
    return true;
  }

  /** Selects the members of a report filter; an empty list clears it. */
  setReportSelection(field: string, values: readonly unknown[]): boolean {
    const previous = [...(this.report.get(field) ?? [])];
    if (
      !this.host.emit(
        'before-filter-apply',
        { field, previous, filters: [{ type: 'members', include: values }] },
        true,
      )
    )
      return false;
    this.snapshot();
    if (values.length) this.report.set(field, [...values]);
    else this.report.delete(field);
    this.host.emit('filter-change', { field, previous, current: [...values] });
    this.host.changed();
    return true;
  }

  clearAll(options: WarPivotGridClearOptions = {}): string[] {
    const removed: string[] = [];
    const fields = new Set(this.activeFields());
    const reports = new Set(this.host.reportFilters().map((r) => r.field));
    for (const f of fields) {
      if (
        !options.force &&
        options.preserveLocked !== false &&
        this.host.locked(f)
      )
        continue;
      if (
        !options.force &&
        options.includeReportFilters === false &&
        reports.has(f)
      )
        continue;
      removed.push(f);
    }
    if (!removed.length && !(options.includeSorts && this.sorts.size))
      return [];
    this.snapshot();
    for (const f of removed) {
      this.filters.delete(f);
      this.report.delete(f);
      this.host.setMemberFilter(f, undefined);
    }
    if (options.includeSorts) this.sorts.clear();
    this.host.emit('filters-cleared', { fields: removed });
    this.host.changed();
    return removed;
  }

  // ----------------------------------------------------------- sort state

  setSort(
    field: string,
    cfg: WarPivotGridSortConfig | undefined,
    reason = 'api',
  ): boolean {
    const previous = this.sorts.get(field);
    if (
      !this.host.emit(
        'before-sort-change',
        { fieldId: field, previous, current: cfg },
        true,
      )
    )
      return false;
    if (cfg) this.sorts.set(field, cfg);
    else this.sorts.delete(field);
    this.host.emit('sort-change', {
      fieldId: field,
      previous,
      current: cfg,
      reason,
    });
    this.host.changed();
    return true;
  }

  sortState(): WarPivotGridSortState {
    const fields: Record<string, WarPivotGridSortConfig> = {};
    for (const [f, c] of this.sorts) {
      const { comparator, ...rest } = c;
      void comparator;
      fields[f] = clone(rest);
    }
    return { version: FILTER_STATE_VERSION, fields };
  }

  setSortState(state: unknown, known: (field: string) => boolean): void {
    const s = state as Partial<WarPivotGridSortState> | undefined;
    if (!s || s.version !== FILTER_STATE_VERSION)
      throw new Error(
        `war-pivot-grid: unsupported sort state version ${String(s?.version)} (this build reads ${FILTER_STATE_VERSION})`,
      );
    const next = new Map<string, WarPivotGridSortConfig>();
    for (const [f, c] of Object.entries(s.fields ?? {})) {
      if (!known(f)) {
        this.host.warn(`ignored sort state for unknown field "${f}"`);
        continue;
      }
      const prior = this.sorts.get(f);
      next.set(f, {
        ...c,
        ...(prior?.comparator ? { comparator: prior.comparator } : {}),
      });
    }
    const previous = new Map(this.sorts);
    if (
      !this.host.emit(
        'before-sort-change',
        { fieldId: '*', previous: this.sortState(), current: s },
        true,
      )
    )
      return;
    this.sorts = next;
    this.host.emit('sort-change', {
      fieldId: '*',
      previous: Object.fromEntries(previous),
      current: Object.fromEntries(next),
      reason: 'setState',
    });
    this.host.changed();
  }

  filterState(): WarPivotGridFilterState {
    const filters: Record<string, WarPivotGridFilter[]> = {};
    for (const f of new Set([
      ...this.filters.keys(),
      ...this.host.memberFilters().keys(),
    ])) {
      const list = this.getFilters(f);
      if (list.length) filters[f] = clone([...list]);
    }
    const report: Record<string, unknown[]> = {};
    for (const [f, v] of this.report) report[f] = [...v];
    return { version: FILTER_STATE_VERSION, filters, report };
  }

  /** Validates before applying anything: all or nothing. */
  setFilterState(
    state: unknown,
    known: (field: string) => boolean,
  ): { ok: boolean; errors: string[] } {
    const errors: string[] = [];
    const s = state as Partial<WarPivotGridFilterState> | undefined;
    if (!s || typeof s !== 'object')
      return { ok: false, errors: ['state must be an object'] };
    if (s.version !== FILTER_STATE_VERSION)
      return {
        ok: false,
        errors: [
          `unsupported filter state version ${String(s.version)} (this build reads ${FILTER_STATE_VERSION})`,
        ],
      };
    for (const [f, list] of Object.entries(s.filters ?? {})) {
      if (!known(f)) errors.push(`unknown field "${f}"`);
      if (!Array.isArray(list))
        errors.push(`filters of "${f}" must be an array`);
      else
        for (const x of list) {
          const e = validateFilter(x);
          if (e) errors.push(`${f}: ${e}`);
        }
    }
    if (errors.length) {
      this.host.emit('filter-rejected', { reason: 'invalid state', errors });
      return { ok: false, errors };
    }
    if (
      !this.host.emit(
        'before-filter-apply',
        { field: '*', previous: this.filterState(), filters: s },
        true,
      )
    )
      return { ok: false, errors: ['cancelled'] };
    this.snapshot();
    this.filters.clear();
    for (const f of [...this.host.memberFilters().keys()])
      this.host.setMemberFilter(f, undefined);
    for (const [f, list] of Object.entries(s.filters ?? {})) {
      const rest: WarPivotGridFilter[] = [];
      for (const x of list) {
        if (x.type === 'members') {
          if (x.include)
            this.host.setMemberFilter(f, {
              type: 'include',
              values: [...x.include],
            });
          else if (x.exclude)
            this.host.setMemberFilter(f, {
              type: 'exclude',
              values: [...x.exclude],
            });
        } else rest.push(x);
      }
      if (rest.length) this.filters.set(f, rest);
    }
    this.report = new Map(
      Object.entries(s.report ?? {}).map(([k, v]) => [k, [...v]]),
    );
    this.host.emit('filter-change', {
      field: '*',
      previous: undefined,
      current: this.filterState(),
    });
    this.host.changed();
    return { ok: true, errors: [] };
  }

  // ---------------------------------------------------------- description

  describe(field: string): string {
    const caption = this.host.fieldCaption(field);
    const texts = this.host.descriptions();
    const parts = this.getFilters(field).map((f) => {
      const tpl = texts?.[f.type];
      const fmt = (d: Record<string, unknown>, fallback: string) =>
        tpl
          ? tpl.replace(/\{(\w+)\}/g, (_m, k: string) => memberText(d[k]))
          : fallback;
      switch (f.type) {
        case 'members':
          return fmt(
            { field: caption, count: (f.include ?? f.exclude ?? []).length },
            f.include
              ? `${caption}: ${f.include.length} selected`
              : `${caption}: ${(f.exclude ?? []).length} hidden`,
          );
        case 'label':
          return fmt(
            {
              field: caption,
              operator: f.operator,
              value: f.value,
              valueTo: f.valueTo ?? '',
            },
            `${caption} ${f.operator} ${f.value}${f.valueTo !== undefined ? ` and ${f.valueTo}` : ''}`,
          );
        case 'value':
          return fmt(
            {
              field: caption,
              operator: f.operator,
              value: f.value,
              valueTo: f.valueTo ?? '',
            },
            `${caption} value ${f.operator} ${f.value}${f.valueTo !== undefined ? ` and ${f.valueTo}` : ''}`,
          );
        case 'topN':
          return fmt(
            { field: caption, direction: f.direction ?? 'top', count: f.count },
            `${f.direction === 'bottom' ? 'Bottom' : 'Top'} ${f.count} ${caption}`,
          );
        case 'topPercent':
          return fmt(
            {
              field: caption,
              direction: f.direction ?? 'top',
              percent: f.percent,
            },
            `${f.direction === 'bottom' ? 'Bottom' : 'Top'} ${f.percent}% of ${caption}`,
          );
        case 'topSum':
          return fmt(
            {
              field: caption,
              direction: f.direction ?? 'top',
              threshold: f.threshold,
            },
            `${f.direction === 'bottom' ? 'Bottom' : 'Top'} ${caption} totalling ${f.threshold}${f.thresholdKind === 'percentOfTotal' ? '%' : ''}`,
          );
        case 'date':
          return fmt(
            { field: caption },
            f.relative
              ? `${caption} ${f.relative.direction} ${f.relative.count ?? 1} ${f.relative.unit}`
              : `${caption} ${f.operator ?? 'between'} ${String(f.from ?? '')}${f.to ? ` and ${String(f.to)}` : ''}`,
          );
      }
    });
    const sel = this.report.get(field);
    if (sel?.length) parts.push(`${caption}: ${sel.length} selected`);
    return parts.join('; ');
  }

  explain(): WarPivotGridFilterExplanation {
    return {
      order: this.host.order(),
      totalsMode: 'visible',
      steps: this.steps.map((s) => ({ ...s })),
    };
  }

  // ------------------------------------------------------------ evaluation

  private recordPass(
    f: WarPivotGridFilter,
    field: string,
  ): (c: Ctx) => boolean {
    const locale = this.host.locale();
    const now = this.host.now();
    switch (f.type) {
      case 'label':
        return (c) => {
          const raw = c.value(field);
          const label =
            raw === null || raw === undefined ? null : c.label(field);
          return labelMatches(f, label, locale);
        };
      case 'date':
        return (c) => dateMatches(f, c.value(field), now);
      case 'members': {
        const inc = f.include?.map(String);
        const exc = f.exclude?.map(String);
        return (c) => {
          const v = memberText(c.value(field));
          if (inc && !inc.includes(v)) return false;
          return !exc?.includes(v);
        };
      }
      default:
        return () => true;
    }
  }

  private scratch(
    predicate: (c: Ctx) => boolean,
    rows: readonly string[],
    columns: readonly string[],
  ): WarPivotGridResult {
    const cfg = { ...this.host.engineConfig() };
    delete cfg.layout;
    const engine = new PivotEngine(cfg);
    engine.setData(this.host.records());
    const layout: WarPivotGridLayout = {
      rows,
      columns,
      values: this.host.values(),
      recordFilter: predicate,
    };
    engine.setLayout(layout);
    const result = engine.compute();
    engine.dispose();
    return result;
  }

  private measureIndex(measure: string | undefined): number {
    const values = this.host.values();
    if (!measure) return 0;
    const i = values.findIndex(
      (v) => (v.id ?? v.field) === measure || v.field === measure,
    );
    return Math.max(0, i);
  }

  /** The record predicate for the current filter state, or undefined for none. */
  predicate(): ((c: Ctx) => boolean) | undefined {
    this.steps = [];
    const reportFields = new Set(this.host.reportFilters().map((r) => r.field));
    const tests: Record<WarPivotGridEvaluationStage, ((c: Ctx) => boolean)[]> =
      {
        report: [],
        member: [],
        value: [],
        topBottom: [],
      };
    const aggregate: {
      field: string;
      filter: WarPivotGridFilter;
      stage: 'value' | 'topBottom';
    }[] = [];
    for (const [field, sel] of this.report) {
      const keys = new Set(sel.map(String));
      tests.report.push((c) => keys.has(memberText(c.value(field))));
      this.steps.push({
        stage: 'report',
        field,
        type: 'report',
        description: this.describe(field),
        membersBefore: 0,
        membersAfter: keys.size,
      });
    }
    for (const field of new Set([
      ...this.filters.keys(),
      ...this.host.memberFilters().keys(),
    ])) {
      const stageBase = reportFields.has(field) ? 'report' : 'member';
      for (const f of this.getFilters(field)) {
        if (isAggregateFilter(f))
          aggregate.push({
            field,
            filter: f,
            stage: f.type === 'value' ? 'value' : 'topBottom',
          });
        else {
          tests[stageBase].push(this.recordPass(f, field));
          this.steps.push({
            stage: stageBase,
            field,
            type: f.type,
            description: this.describe(field),
            membersBefore: 0,
            membersAfter: 0,
          });
        }
      }
    }
    const order = this.host.order();
    const staged = (stage: WarPivotGridEvaluationStage) => (c: Ctx) =>
      tests[stage].every((t) => t(c));
    let current: (c: Ctx) => boolean = (c) =>
      order.every((s) => s === 'value' || s === 'topBottom' || staged(s)(c));
    for (const stage of order) {
      if (stage !== 'value' && stage !== 'topBottom') continue;
      for (const a of aggregate.filter((x) => x.stage === stage)) {
        const allowed = this.allowedFor(a.field, a.filter, current);
        if (!allowed) continue;
        const prev = current;
        const { axisFields, level, keys } = allowed;
        current = (c) =>
          prev(c) &&
          keys.has(
            axisFields
              .slice(0, level + 1)
              .map((f) => c.key(f))
              .join('\u0001'),
          );
        this.steps.push({
          stage,
          field: a.field,
          type: a.filter.type,
          description: this.describe(a.field),
          membersBefore: allowed.before,
          membersAfter: keys.size,
        });
      }
    }
    const any =
      Object.values(tests).some((t) => t.length) || aggregate.length > 0;
    return any ? current : undefined;
  }

  private allowedFor(
    field: string,
    f: WarPivotGridFilter,
    base: (c: Ctx) => boolean,
  ):
    | {
        axisFields: readonly string[];
        level: number;
        keys: Set<string>;
        before: number;
      }
    | undefined {
    const rows = this.host.rows();
    const columns = this.host.columns();
    const onRows = rows.includes(field);
    const onCols = columns.includes(field);
    if (!onRows && !onCols) {
      this.host.warn(
        `filter on "${field}" ignored: the field is not on an axis`,
      );
      return undefined;
    }
    const axisFields = onRows ? rows : columns;
    const level = axisFields.indexOf(field);
    const result = this.scratch(
      base,
      onRows ? rows : [],
      onCols && !onRows ? columns : [],
    );
    const tree = onRows ? result.rowTree : result.colTree;
    const vi = this.measureIndex('measure' in f ? f.measure : undefined);
    const valueAt = (n: PivotAxisNode): number | null => {
      const key = onRows ? pivotCellKey(n.path, []) : pivotCellKey([], n.path);
      const v = result.cells[key]?.[vi];
      return typeof v === 'number' ? v : null;
    };
    const groups: PivotAxisNode[][] = [];
    const walk = (n: PivotAxisNode) => {
      if (n.depth === level) groups.push(n.children);
      else n.children.forEach(walk);
    };
    walk(tree);
    const scope = 'scope' in f && f.scope ? f.scope : 'perParent';
    const keys = new Set<string>();
    let before = 0;
    const cand = (n: PivotAxisNode): PivotCandidate => ({
      path: n.path,
      label: n.label,
      value: valueAt(n),
    });
    const groupsToUse = scope === 'global' ? [groups.flat()] : groups;
    const decimals = this.host.values()[vi]?.decimalScale;
    for (const g of groupsToUse) {
      before += g.length;
      if (f.type === 'value') {
        for (const n of g)
          if (valueMatches(f, valueAt(n), decimals))
            keys.add(n.path.join('\u0001'));
      } else if (
        f.type === 'topN' ||
        f.type === 'topPercent' ||
        f.type === 'topSum'
      ) {
        for (const c of pickRanked(f, g.map(cand)))
          keys.add(c.path.join('\u0001'));
      }
    }
    return { axisFields, level, keys, before };
  }

  /** Whether any aggregate-based filter or sort needs the data. */
  get hasState(): boolean {
    return this.activeFields().length > 0 || this.sorts.size > 0;
  }

  // ---------------------------------------------------------------- sorting

  /** A copy of the result with the member order of every sorted field. */
  sortResult(
    result: WarPivotGridResult,
    firstIndex: (field: string, key: string, label?: string) => number,
    onError: (field: string, error: unknown) => void,
  ): WarPivotGridResult {
    const autos = [...this.filters].filter(([, l]) =>
      l.some((f) => f.type === 'topN' && f.autoSort),
    );
    if (!this.sorts.size && !autos.length) return result;
    const locale = this.host.locale();
    const rows = this.host.rows();
    const columns = this.host.columns();
    const apply = (
      root: PivotAxisNode,
      axis: 'rows' | 'columns',
    ): PivotAxisNode => {
      const copy = (n: PivotAxisNode): PivotAxisNode => {
        const childLevel = n.children[0]?.level ?? '';
        const base = childLevel.includes('.')
          ? childLevel.slice(0, childLevel.indexOf('.'))
          : childLevel;
        const cfg =
          this.sorts.get(childLevel) ??
          this.sorts.get(base) ??
          this.autoSort(base);
        const kids = n.children.map(copy);
        const first = kids[0];
        if (!cfg || !first || kids.length < 2) return { ...n, children: kids };
        const field = this.sorts.get(childLevel) ? childLevel : base;
        const vi = this.measureIndex(cfg.measure);
        const sorted = sortNodes(kids, cfg, {
          locale,
          measure: (node) => {
            if (axis === 'rows') {
              const col = cfg.columnPath ?? [];
              return result.cells[pivotCellKey(node.path, [...col])]?.[vi];
            }
            return result.cells[pivotCellKey([], node.path)]?.[vi];
          },
          firstIndex: (node) => firstIndex(field, node.key, node.label),
          onError: (e) => onError(field, e),
          warn: (m) => this.host.warn(m),
        });
        return { ...n, children: sorted };
      };
      return copy(root);
    };
    void rows;
    void columns;
    return {
      ...result,
      rowTree: apply(result.rowTree, 'rows'),
      colTree: apply(result.colTree, 'columns'),
    };
  }

  private autoSort(field: string): WarPivotGridSortConfig | undefined {
    const f = this.filters
      .get(field)
      ?.find((x) => x.type === 'topN' && x.autoSort);
    if (f?.type !== 'topN') return undefined;
    return {
      mode: 'value',
      ...(f.measure ? { measure: f.measure } : {}),
      order: f.direction === 'bottom' ? 'asc' : 'desc',
    };
  }

  /** Drops column paths that no longer exist; returns the fields reverted. */
  validatePaths(result: WarPivotGridResult): string[] {
    const reverted: string[] = [];
    for (const [field, cfg] of this.sorts) {
      if (!cfg.columnPath?.length) continue;
      let node: PivotAxisNode | undefined = result.colTree;
      for (const k of cfg.columnPath)
        node = node?.children.find((c) => c.key === k);
      if (!node) {
        const { columnPath, ...rest } = cfg;
        void columnPath;
        this.sorts.set(field, rest);
        reverted.push(field);
      }
    }
    return reverted;
  }

  notifyReverted(fields: string[]): void {
    for (const f of fields)
      this.host.emit('sort-change', {
        fieldId: f,
        previous: undefined,
        current: this.sorts.get(f),
        reason: 'pathInvalidated',
      });
  }
}
