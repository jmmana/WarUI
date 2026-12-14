/** Headless pivot engine. It imports no DOM API and runs under Node.js. */
import type {
  WarPivotGridEmptyDisplay,
  WarPivotGridNumberFormat,
} from './pivot-format.js';
import { sliced } from './pivot-perf.js';
import {
  PivotAggregatorRegistry,
  pivotText,
  pivotValueKey,
  type WarPivotGridAggregator,
  type PivotAggregatorOptions,
  type PivotAddContext,
} from './pivot-aggregators.js';
import {
  PIVOT_ADDITIVE_AGGREGATES,
  PIVOT_NUMERIC_AGGREGATES,
  classifyValue,
  type WarPivotGridNullHandling,
} from './pivot-values.js';
import {
  applyShowValuesAs,
  type WarPivotGridShowValuesAs,
} from './pivot-show-as.js';
import {
  PivotExprError,
  evaluateExpression,
  parseExpression,
  type PivotExprFunction,
  type PivotExprFunctionSignature,
  type PivotExprLimits,
  type PivotExprNode,
} from './pivot-expression.js';
import {
  dateLevelInfo,
  dateMember,
  inferSchema,
  orderCalculated,
  parseDate,
  parseNumeric,
  type PivotArea,
  type PivotDataType,
  type PivotDateLevel,
  type PivotDateMember,
  type PivotDiagnostic,
  type WarPivotGridField,
  type PivotFieldQuality,
  type WarPivotGridHierarchy,
  type WarPivotGridInferOptions,
  type PivotInferredField,
  type WarPivotGridRecord,
} from './pivot-schema.js';

export const PIVOT_RESULT_VERSION = 1;

export interface WarPivotGridValue {
  field: string;
  /** Unique id; defaults to the field (a second use gets `field#2`). */
  id?: string;
  aggregate?: string;
  caption?: string;
  ignoreNulls?: boolean;
  orderBy?: string;
  orderDirection?: 'asc' | 'desc';
  skipNulls?: boolean;
  caseSensitive?: boolean;
  medianMode?: 'interpolate' | 'lower' | 'upper';
  comparer?: (a: unknown, b: unknown) => number;
  distinctKey?: (value: unknown) => unknown;
  weightField?: string;
  zeroWeightResult?: 'empty' | 'zero';
  excludeNegativeWeights?: boolean;
  numericMode?: 'float' | 'compensated' | 'decimal';
  decimalScale?: number;
  nullHandling?: WarPivotGridNullHandling;
  totalMode?: 'recompute' | 'rollup' | 'none';
  grandTotalMode?: 'recompute' | 'rollup' | 'none';
  rollupAggregate?: string;
  totalCaption?: string;
  showValuesAs?: WarPivotGridShowValuesAs;
  /** Measure scope expression, e.g. `Sum(Margin) / Sum(Revenue)`. */
  expression?: string;
  /** Intl driven display format. */
  format?: WarPivotGridNumberFormat;
  /** Format of subtotal cells; the field format when unset. */
  totalFormat?: WarPivotGridNumberFormat;
  /** Format of grand total cells; the total format when unset. */
  grandTotalFormat?: WarPivotGridNumberFormat;
  emptyCellDisplay?: WarPivotGridEmptyDisplay;
}

export interface WarPivotGridCalculatedItem {
  field: string;
  name: string;
  expression: string;
  position?: 'first' | 'last' | `after:${string}`;
  includeInTotals?: boolean;
  hideSourceMembers?: boolean;
}

export interface WarPivotGridMemberFilter {
  include?: readonly unknown[];
  exclude?: readonly unknown[];
}

/** What a record filter sees of one record. */
export interface WarPivotGridRecordContext {
  record: WarPivotGridRecord;
  /** The member key of a field for this record. */
  key(field: string): string;
  /** The member label of a field for this record. */
  label(field: string): string;
  /** The normalised value of a field. */
  value(field: string): unknown;
}

export interface WarPivotGridLayout {
  /** Extra record level predicate, applied with the member filters. */
  recordFilter?: (context: WarPivotGridRecordContext) => boolean;
  rows: readonly string[];
  columns: readonly string[];
  values: readonly WarPivotGridValue[];
  filters?: Readonly<Record<string, WarPivotGridMemberFilter>>;
  nullHandling?: WarPivotGridNullHandling;
  numericMode?: 'float' | 'compensated' | 'decimal';
  decimalScale?: number;
  calculatedItems?: readonly WarPivotGridCalculatedItem[];
  expressionLimits?: PivotExprLimits;
}

export interface WarPivotGridBlankMember {
  caption?: string;
  position?: 'first' | 'last';
  /** Hide the blank member; its records still count in totals. */
  hidden?: boolean;
  /** `exclude` drops records with a blank axis value from everything. */
  policy?: 'include' | 'exclude';
}

export interface PivotEngineConfig {
  fields?: readonly WarPivotGridField[];
  hierarchies?: readonly WarPivotGridHierarchy[];
  inferTypes?: boolean | WarPivotGridInferOptions;
  blankMember?: WarPivotGridBlankMember;
  treatEmptyStringAsNull?: boolean;
  invalidValuePolicy?: 'null' | 'exclude' | 'keep';
  recordKey?: string;
  recalcStrategy?: 'incremental' | 'full';
  instrumentation?: { enabled?: boolean };
  sortLocale?: string;
  aggregationCache?: boolean;
  /** Locale of date member labels. */
  locale?: string;
  layout?: WarPivotGridLayout;
  registry?: PivotAggregatorRegistry;
}

export interface PivotAxisNode {
  key: string;
  label: string;
  /** Member keys from the top level down to this member. */
  path: string[];
  depth: number;
  /** Field (or level) this member belongs to. */
  level: string;
  blank?: boolean;
  children: PivotAxisNode[];
  /** A calculated item. */
  calculated?: boolean;
}

export interface WarPivotGridResult {
  schemaVersion: number;
  rowTree: PivotAxisNode;
  colTree: PivotAxisNode;
  values: {
    field: string;
    id: string;
    aggregate: string;
    caption: string;
    totalCaption?: string;
    weightField?: string;
    showValuesAs?: string;
  }[];
  /** `cells[rowPathKey + '\u0001' + colPathKey][valueIndex]`, as displayed. */
  cells: Record<string, unknown[]>;
  /** Aggregates before show values as; only present when a field uses it. */
  raw?: Record<string, unknown[]>;
  /** Cell states other than a value: `error` (with record indices) or `unsupported`. */
  errors?: Record<string, Record<number, { kind: string; records: number[] }>>;
  /** Cells whose total mode is `none`. */
  blankedTotals?: string[];
  diagnostics?: string[];
  recordCount: number;
  /** Cell keys whose totals ignore the axis filters (totalsMode `all`). */
  allTotals?: string[];
}

export interface WarPivotGridChanges {
  add?: readonly WarPivotGridRecord[];
  update?: readonly WarPivotGridRecord[];
  remove?: readonly unknown[];
}

export interface WarPivotGridChangeResult {
  applied: boolean;
  issues: string[];
  affectedCells: number;
  durationMs: number;
  strategy: 'incremental' | 'full';
}

export interface WarPivotGridPerformanceReport {
  stages: Record<string, number>;
  records: number;
  cache: { hits: number; misses: number };
  computes: number;
}

export interface WarPivotGridCellRecordsOptions {
  fields?: readonly string[];
  skip?: number;
  take?: number;
}

type Handler = (detail: unknown) => void;

/** Joins member keys into one string. `[]` is the grand total. */
export const pivotPathKey = (path: readonly string[]): string =>
  path.map((k) => `\u0000${k}`).join('');
export const pivotCellKey = (
  row: readonly string[],
  col: readonly string[],
): string => `${pivotPathKey(row)}\u0001${pivotPathKey(col)}`;

const BLANK_KEY = '\u0000blank';
interface Member {
  key: string;
  label: string;
  sort: unknown;
  raw: unknown;
  blank: boolean;
  level: string;
}
interface LiveNode {
  id: number;
  member: Member;
  pk: string;
  depth: number;
  parent: LiveNode | undefined;
  children: Map<string, LiveNode>;
  count: number;
}
interface Cell {
  recs: Set<number>;
  states: unknown[];
  rn: LiveNode;
  cn: LiveNode;
}
interface ValueDef {
  field: string;
  id: string;
  aggregate: string;
  caption: string;
  agg: WarPivotGridAggregator;
  opts: PivotAggregatorOptions;
  cfg: WarPivotGridValue;
  nh: WarPivotGridNullHandling | undefined;
  numericAgg: boolean;
  ast?: PivotExprNode;
}
interface Placement {
  rows: LiveNode[];
  cols: LiveNode[];
}
interface Axis {
  roots: string[];
  /** Resolves one record to its members, top level first. */
  path(index: number): Member[] | 'drop';
}

const now = (): number =>
  typeof performance !== 'undefined' ? performance.now() : Date.now();

export class PivotEngine {
  readonly diagnostics: PivotDiagnostic[] = [];
  private readonly handlers = new Map<string, Set<Handler>>();
  private readonly registry: PivotAggregatorRegistry;
  private cfg: PivotEngineConfig;
  private layout: WarPivotGridLayout = { rows: [], columns: [], values: [] };
  private source: WarPivotGridRecord[] = [];
  private records: (WarPivotGridRecord | undefined)[] = [];
  private norm: (Record<string, unknown> | undefined)[] = [];
  private excluded = new Set<number>();
  private keyIndex = new Map<unknown, number>();
  private schema = new Map<string, PivotInferredField>();
  private defs = new Map<string, WarPivotGridField>();
  private quality = new Map<string, PivotFieldQuality>();
  private calcOrder: WarPivotGridField[] = [];
  private calcBroken = new Set<string>();
  private rowRoot = this.makeRoot();
  private colRoot = this.makeRoot();
  private cells = new Map<string, Cell>();
  private placements = new Map<number, Placement>();
  private nextId = 1;
  private memberCache = new Map<string, Member>();
  private snapshot: WarPivotGridResult | undefined;
  private disposed = false;
  private perf = {
    stages: {} as Record<string, number>,
    hits: 0,
    misses: 0,
    computes: 0,
  };
  private collator: Intl.Collator;
  /** Counts schema rebuilds, so callers can cache what they derive. */
  schemaVersion = 0;
  /** How many times a calculated field ran (for dependency tests). */
  calculateRuns = 0;
  private parentChildCache = new Map<string, Map<number, Member[] | 'drop'>>();

  constructor(config: PivotEngineConfig = {}) {
    this.cfg = config;
    this.registry = config.registry ?? new PivotAggregatorRegistry();
    this.collator = new Intl.Collator(config.sortLocale, { numeric: true });
    if (config.layout) this.layout = config.layout;
  }

  // ---------------------------------------------------------------- events

  on(event: string, handler: Handler): () => void {
    let set = this.handlers.get(event);
    if (!set) this.handlers.set(event, (set = new Set()));
    set.add(handler);
    return () => set.delete(handler);
  }

  private emit(event: string, detail?: unknown): void {
    for (const h of this.handlers.get(event) ?? []) h(detail);
  }

  private live(): void {
    if (this.disposed) throw new Error('PivotEngine is disposed');
  }

  private regVersion = 0;
  private unregistered = new Set<string>();

  registerAggregator(
    name: string,
    definition: WarPivotGridAggregator,
    options: { override?: boolean } = {},
  ): void {
    this.live();
    this.registry.register(name, definition, options);
    this.unregistered.delete(name);
    this.regVersion += 1;
    this.vdCache = undefined;
    this.emit('aggregateRegistered', { name, label: definition.label ?? name });
  }

  /** Removes a custom aggregator; fields that use it revert to the default. */
  unregisterAggregator(name: string): boolean {
    this.live();
    const had = this.registry.unregister(name);
    if (had) {
      this.unregistered.add(name);
      this.regVersion += 1;
      this.vdCache = undefined;
      this.snapshot = undefined;
      this.aggKeyLast = '';
    }
    return had;
  }

  aggregatorLabel(name: string): string {
    return this.registry.get(name)?.label ?? name;
  }

  registerExpressionFunction(
    name: string,
    fn: PivotExprFunction,
    sig: PivotExprFunctionSignature,
  ): void {
    this.live();
    if (typeof fn !== 'function')
      throw new Error('Expression function must be a function');
    const wrapped: PivotExprFunction = (...args) => {
      const out = fn(...args);
      if (out && typeof (out as { then?: unknown }).then === 'function')
        throw new Error(
          `Expression function "${name}" must not return a Promise`,
        );
      return out;
    };
    this.exprFunctions[name.toUpperCase()] = { fn: wrapped, sig };
    this.snapshot = undefined;
  }

  get customExpressionFunctions(): Record<
    string,
    { fn: PivotExprFunction; sig: PivotExprFunctionSignature }
  > {
    return this.exprFunctions;
  }

  get aggregators(): readonly string[] {
    return this.registry.list();
  }

  // ----------------------------------------------------------------- data

  /** Replaces the data. The caller's array and objects are never changed. */
  setData(records: readonly WarPivotGridRecord[]): void {
    this.live();
    this.source = [...records];
    this.records = [...records];
    this.keyIndex.clear();
    this.excluded.clear();
    this.diagnostics.length = 0;
    this.quality.clear();
    this.memberCache.clear();
    this.parentChildCache.clear();
    const t = now();
    const infer = this.cfg.inferTypes;
    this.schema = inferSchema(
      this.source,
      [...(this.cfg.fields ?? [])],
      typeof infer === 'object' ? infer : {},
      this.diagnostics,
    );
    if (infer === false)
      for (const [k, v] of this.schema)
        if (v.source === 'inferred')
          this.schema.set(k, { ...v, type: 'string' });
    this.defs = new Map((this.cfg.fields ?? []).map((f) => [f.name, f]));
    const ordered = orderCalculated(this.cfg.fields ?? [], this.diagnostics);
    this.calcOrder = ordered.order;
    this.calcBroken = ordered.broken;
    this.emit('schemaInferred', { schema: this.getInferredSchema() });
    this.norm = this.records.map((r, i) =>
      r ? this.normalize(r, i, undefined, undefined) : undefined,
    );
    if (this.cfg.recordKey)
      this.records.forEach(
        (r, i) => r && this.keyIndex.set(r[this.cfg.recordKey as string], i),
      );
    this.stage('normalize', t);
    this.schemaVersion += 1;
    this.emitQuality();
    this.snapshot = undefined;
    this.rebuild();
  }

  hasKey(key: unknown): boolean {
    return this.keyIndex.has(key);
  }

  getInferredSchema(): Record<string, PivotInferredField> {
    return Object.fromEntries(this.schema);
  }

  getDataQualityReport(): {
    fields: Record<string, PivotFieldQuality>;
    totals: PivotFieldQuality;
    diagnostics: PivotDiagnostic[];
  } {
    const totals = { nulls: 0, invalid: 0, coerced: 0 };
    for (const q of this.quality.values()) {
      totals.nulls += q.nulls;
      totals.invalid += q.invalid;
      totals.coerced += q.coerced;
    }
    return {
      fields: Object.fromEntries(this.quality),
      totals,
      diagnostics: [...this.diagnostics],
    };
  }

  private emitQuality(): void {
    const r = this.getDataQualityReport();
    if (r.totals.nulls + r.totals.invalid + r.totals.coerced > 0)
      this.emit('dataQualityIssues', r);
  }

  private q(field: string): PivotFieldQuality {
    let q = this.quality.get(field);
    if (!q) this.quality.set(field, (q = { nulls: 0, invalid: 0, coerced: 0 }));
    return q;
  }

  /** Normalized values of all schema fields for one record. */
  private normalize(
    rec: WarPivotGridRecord,
    index: number,
    previous: Record<string, unknown> | undefined,
    changed: Set<string> | undefined,
  ): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    const emptyIsNull = this.cfg.treatEmptyStringAsNull !== false;
    const policy = this.cfg.invalidValuePolicy ?? 'null';
    for (const [name, info] of this.schema) {
      const def = this.defs.get(name);
      if (def?.calculate) continue;
      let v = rec[name];
      if (v === undefined || v === null || (emptyIsNull && v === '')) {
        this.q(name).nulls += 1;
        out[name] = null;
        continue;
      }
      switch (info.type) {
        case 'number': {
          if (typeof v === 'number' && Number.isFinite(v)) break;
          const n = parseNumeric(v);
          if (n !== undefined) {
            this.q(name).coerced += 1;
            v = n;
          } else v = this.invalid(name, v, policy, index);
          break;
        }
        case 'date': {
          if (v instanceof Date && !Number.isNaN(v.getTime())) break;
          const d = parseDate(v, this.inferFormats());
          if (d) {
            this.q(name).coerced += typeof v === 'string' ? 1 : 0;
            v = d;
          } else v = this.invalid(name, v, policy, index);
          break;
        }
        case 'boolean':
          if (typeof v !== 'boolean') {
            const s = pivotText(v).toLowerCase();
            if (s === 'true' || s === 'false') {
              this.q(name).coerced += 1;
              v = s === 'true';
            } else v = this.invalid(name, v, policy, index);
          }
          break;
        default:
          break;
      }
      out[name] = v;
    }
    const view: WarPivotGridRecord = { ...rec };
    const dirty = new Set(changed);
    for (const f of this.calcOrder) {
      const reuse =
        previous &&
        changed &&
        f.dependsOn &&
        !f.dependsOn.some((d) => dirty.has(d));
      if (reuse && f.name in previous) {
        out[f.name] = previous[f.name];
        view[f.name] = previous[f.name];
        continue;
      }
      if (this.calcBroken.has(f.name)) {
        out[f.name] = null;
        continue;
      }
      this.calculateRuns += 1;
      dirty.add(f.name);
      try {
        out[f.name] =
          (f.calculate as (r: WarPivotGridRecord) => unknown)(view) ?? null;
      } catch (error) {
        out[f.name] = null;
        this.diagnostics.push({
          code: 'calculate-error',
          field: f.name,
          message: `calculate threw for "${f.name}": ${String(error)}`,
        });
      }
      view[f.name] = out[f.name];
      if (!this.schema.has(f.name))
        this.schema.set(f.name, {
          type:
            f.dataType ??
            (typeof out[f.name] === 'number' ? 'number' : 'string'),
          source: 'explicit',
          ratio: 1,
          sampled: 0,
        });
    }
    return out;
  }

  private inferFormats(): readonly string[] {
    const o = this.cfg.inferTypes;
    return typeof o === 'object' && o.dateFormats
      ? ['iso', ...o.dateFormats]
      : ['iso'];
  }

  private invalid(
    name: string,
    v: unknown,
    policy: string,
    index: number,
  ): unknown {
    this.q(name).invalid += 1;
    if (policy === 'exclude') this.excluded.add(index);
    return policy === 'keep' ? v : null;
  }

  // --------------------------------------------------------------- layout

  /** Applies a layout. Rejected placements are reported and left out. */
  setLayout(
    layout: WarPivotGridLayout,
    options: { deferRebuild?: boolean } = {},
  ): {
    rejected: { field: string; area: string; reason: string }[];
  } {
    this.live();
    const rejected: { field: string; area: string; reason: string }[] = [];
    const hier = new Map((this.cfg.hierarchies ?? []).map((h) => [h.name, h]));
    const allowed = (field: string, area: PivotArea): boolean => {
      const a = this.defs.get(field)?.allowedAreas;
      if (a && !a.includes(area)) {
        rejected.push({
          field,
          area,
          reason: `"${field}" is not allowed in ${area}`,
        });
        return false;
      }
      return true;
    };
    const axis = (names: readonly string[], area: 'rows' | 'columns') => {
      const used = new Set<string>();
      for (const n of names) {
        const h = hier.get(n);
        for (const l of h?.levels ?? []) used.add(l);
      }
      return names.filter((n) => {
        if (!allowed(n, area)) return false;
        if (!hier.has(n) && used.has(n)) {
          rejected.push({
            field: n,
            area,
            reason: `"${n}" is already used by a hierarchy on the same axis`,
          });
          return false;
        }
        return true;
      });
    };
    const values = layout.values.filter((v) => {
      if (!v.expression && !allowed(v.field, 'values')) return false;
      if (v.aggregate === 'weightedAvg') {
        const w = v.weightField;
        const t = w ? this.schema.get(w)?.type : undefined;
        if (!w || t !== 'number') {
          rejected.push({
            field: v.field,
            area: 'values',
            reason: !w
              ? `weightedAvg of "${v.field}" needs a weightField`
              : `weightField "${w}" of "${v.field}" is missing or not numeric`,
          });
          return false;
        }
      }
      if (
        v.aggregate &&
        !this.registry.get(v.aggregate) &&
        !this.unregistered.has(v.aggregate)
      ) {
        rejected.push({
          field: v.field,
          area: 'values',
          reason: `Unknown aggregate "${v.aggregate}"`,
        });
        return false;
      }
      return true;
    });
    this.layout = {
      ...layout,
      rows: axis(layout.rows, 'rows'),
      columns: axis(layout.columns, 'columns'),
      values,
    };
    for (const r of rejected) this.emit('layoutRejected', r);
    this.snapshot = undefined;
    this.vdCache = undefined;
    const key = this.aggKey();
    if (
      key !== this.aggKeyLast ||
      !this.placementsReady ||
      this.cfg.aggregationCache === false
    ) {
      this.cacheMisses += 1;
      this.aggKeyLast = key;
      this.placementsReady = true;
      if (options.deferRebuild) this.rebuildPending = true;
      else this.rebuild();
    } else this.cacheHits += 1;
    return { rejected };
  }

  private placementsReady = false;
  private cacheHits = 0;
  private cacheMisses = 0;
  /** True after a deferred `setLayout` until `rebuildSliced` finishes. */
  rebuildPending = false;

  getCacheStats(): {
    hits: number;
    misses: number;
    entries: number;
    approxBytes: number;
  } {
    return {
      hits: this.cacheHits,
      misses: this.cacheMisses,
      entries: this.cells.size,
      approxBytes: this.cells.size * 96,
    };
  }

  clearAggregationCache(): void {
    this.aggKeyLast = '';
    this.placementsReady = false;
  }

  /** Places the records in slices; returns false when cancelled. */
  async rebuildSliced(options: {
    sliceMs: number;
    onProgress?: (p: number) => void;
    isCancelled?: () => boolean;
  }): Promise<boolean> {
    this.rebuildPending = false;
    this.rowRoot = this.makeRoot();
    this.colRoot = this.makeRoot();
    this.cells.clear();
    this.placements.clear();
    this.errRecs.clear();
    this.unsafeRecs.clear();
    this.parentChildCache.clear();
    this.rowAxis = this.axisFor(this.layout.rows);
    this.colAxis = this.axisFor(this.layout.columns);
    const t = now();
    const res = await sliced(
      this.records.length,
      (i) => {
        if (this.records[i]) this.place(i);
      },
      options,
    );
    if (!res.done) {
      this.aggKeyLast = '';
      this.placementsReady = false;
      return false;
    }
    this.stage('aggregate', t);
    this.perf.computes += 1;
    this.snapshot = undefined;
    this.vdCache = undefined;
    return true;
  }

  /** Everything that changes the aggregates; display options are left out. */
  private aggKey(): string {
    const l = this.layout;
    const id = (f: unknown): number => {
      let n = this.fnIds.get(f);
      if (n === undefined) this.fnIds.set(f, (n = this.fnIds.size + 1));
      return n;
    };
    return JSON.stringify(
      [
        l.rows,
        l.columns,
        l.filters,
        l.recordFilter ? id(l.recordFilter) : 0,
        l.nullHandling,
        l.numericMode,
        l.decimalScale,
        l.expressionLimits,
        this.regVersion,
        this.schemaVersion,
        l.values.map((v) => {
          const {
            showValuesAs: _a,
            totalMode: _b,
            grandTotalMode: _c,
            rollupAggregate: _d,
            totalCaption: _e,
            caption: _f,
            ...rest
          } = v;
          void [_a, _b, _c, _d, _e, _f];
          return rest;
        }),
      ],
      (_k, v: unknown) => (typeof v === 'function' ? `fn${id(v)}` : v),
    );
  }

  getLayout(): WarPivotGridLayout {
    return this.layout;
  }

  /** Field captions; `visible=false` fields are left out of lists. */
  getFieldList(): { name: string; caption: string; type: PivotDataType }[] {
    return [...this.schema]
      .filter(([n]) => this.defs.get(n)?.visible !== false)
      .map(([name, s]) => ({
        name,
        caption: this.defs.get(name)?.caption ?? name,
        type: s.type,
      }));
  }

  private vdCache:
    { layout: WarPivotGridLayout; ver: number; defs: ValueDef[] } | undefined;
  private errRecs = new Map<string, Set<number>>();
  private unsafeRecs = new Map<string, Set<number>>();
  private layoutDiag: string[] = [];
  private calcLimits: PivotExprLimits = {};
  private exprFunctions: Record<
    string,
    { fn: PivotExprFunction; sig: PivotExprFunctionSignature }
  > = {};
  private aggKeyLast = '';
  private fnIds = new Map<unknown, number>();

  private valueDefs(): ValueDef[] {
    const c = this.vdCache;
    if (c && c.layout === this.layout && c.ver === this.schemaVersion)
      return c.defs;
    const ids = new Set<string>();
    const diag: string[] = [];
    const defs = this.layout.values.map((v): ValueDef => {
      const type = this.schema.get(v.field)?.type;
      let aggregate = v.aggregate ?? (type === 'number' ? 'sum' : 'count');
      if (v.expression) aggregate = 'measure';
      let agg = v.expression
        ? this.registry.get('count')
        : this.registry.get(aggregate);
      if (!agg) {
        diag.push(
          `Unknown aggregate "${aggregate}" for "${v.field}"; using the default`,
        );
        aggregate = type === 'number' ? 'sum' : 'count';
        agg = this.registry.get(aggregate);
      }
      let id = v.id ?? v.field;
      for (let n = 2; ids.has(id); n += 1) id = `${v.id ?? v.field}#${n}`;
      ids.add(id);
      const nh = v.nullHandling ?? this.layout.nullHandling;
      const mode = v.numericMode ?? this.layout.numericMode;
      const scale = v.decimalScale ?? this.layout.decimalScale;
      const opts: PivotAggregatorOptions = {
        ignoreNulls: v.ignoreNulls !== false,
        ...(v.caseSensitive === undefined
          ? {}
          : { caseSensitive: v.caseSensitive }),
        ...(v.comparer ? { comparer: v.comparer } : {}),
        ...(v.medianMode ? { medianMode: v.medianMode } : {}),
        ...(v.skipNulls === undefined ? {} : { skipNulls: v.skipNulls }),
        ...(v.orderDirection ? { orderDirection: v.orderDirection } : {}),
        ...(v.zeroWeightResult ? { zeroWeightResult: v.zeroWeightResult } : {}),
        ...(v.excludeNegativeWeights ? { excludeNegativeWeights: true } : {}),
        ...(v.distinctKey ? { distinctKey: v.distinctKey } : {}),
        ...(mode ? { numericMode: mode } : {}),
        ...(scale === undefined ? {} : { decimalScale: scale }),
      };
      let ast: PivotExprNode | undefined;
      if (v.expression) {
        try {
          ast = parseExpression(v.expression, this.layout.expressionLimits);
        } catch (error) {
          diag.push(
            `Expression of "${v.field}": ${String((error as Error).message)}`,
          );
        }
      }
      const label = (agg as WarPivotGridAggregator).label;
      return {
        field: v.field,
        id,
        aggregate,
        caption:
          v.caption ??
          (v.expression
            ? v.field
            : `${this.defs.get(v.field)?.caption ?? v.field}${v.aggregate ? ` (${label ?? aggregate})` : ''}`),
        agg: agg as WarPivotGridAggregator,
        opts,
        cfg: v,
        nh,
        numericAgg: PIVOT_NUMERIC_AGGREGATES.has(aggregate),
        ...(ast ? { ast } : {}),
      };
    });
    this.layoutDiag = diag;
    this.vdCache = { layout: this.layout, ver: this.schemaVersion, defs };
    return defs;
  }

  /** The value of one record for one value field, after the null rules. */
  private valueOf(i: number, d: ValueDef): unknown {
    const norm = this.norm[i]?.[d.field] ?? null;
    if (typeof norm === 'number' && Math.abs(norm) > Number.MAX_SAFE_INTEGER) {
      let set = this.unsafeRecs.get(d.id);
      if (!set) this.unsafeRecs.set(d.id, (set = new Set()));
      set.add(i);
    }
    const nh = d.nh;
    if (!nh) return norm;
    const rec = this.records[i];
    const src = this.defs.get(d.field)?.calculate || !rec ? norm : rec[d.field];
    const c = classifyValue(src, nh, d.numericAgg);
    if (c.kind === 'ok') return c.value;
    const t = nh.treatAs ?? 'ignore';
    if (t === 'zero') return 0;
    if (t === 'error') {
      let set = this.errRecs.get(d.id);
      if (!set) this.errRecs.set(d.id, (set = new Set()));
      set.add(i);
    }
    return null;
  }

  private ctx(i: number, d: ValueDef): PivotAddContext {
    const o = d.cfg.orderBy;
    const w = d.cfg.weightField;
    return {
      index: i,
      ...(o ? { order: this.norm[i]?.[o] } : {}),
      ...(w ? { weight: this.norm[i]?.[w] } : {}),
    };
  }

  // ------------------------------------------------------------- members

  private blank(level: string): Member {
    return {
      key: BLANK_KEY,
      label: this.cfg.blankMember?.caption ?? '(blank)',
      sort: null,
      raw: null,
      blank: true,
      level,
    };
  }

  private cached(id: string, make: () => Member): Member {
    let m = this.memberCache.get(id);
    if (m) this.perf.hits += 1;
    else {
      this.perf.misses += 1;
      this.memberCache.set(id, (m = make()));
    }
    return m;
  }

  private fieldMember(name: string, v: unknown): Member {
    if (v === null || v === undefined) return this.blank(name);
    const key = v instanceof Date ? String(v.getTime()) : pivotText(v);
    return this.cached(`${name}\u0001${key}`, () => ({
      key,
      label: v instanceof Date ? v.toISOString().slice(0, 10) : pivotText(v),
      sort: v instanceof Date ? v.getTime() : v,
      raw: v,
      blank: false,
      level: name,
    }));
  }

  private dateMembers(
    name: string,
    v: unknown,
    levels: readonly PivotDateLevel[],
  ): Member[] {
    const def = this.defs.get(name);
    const h =
      def?.dateHierarchy ??
      (def?.groupBy
        ? { levels: [def.groupBy], timeZone: def.dateFormat?.timeZone }
        : undefined);
    if (!h) return [];
    if (def?.groupBy && !(v instanceof Date) && def.dateHierarchy === undefined)
      return [this.blank(`${name}.${def.groupBy}`)];
    if (!(v instanceof Date))
      return levels.map((l) => this.blank(`${name}.${l}`));
    const m = dateMember(v, h);
    if (def?.groupBy && !def.dateHierarchy)
      return [this.groupedMember(name, def, m)];
    return levels.map((l) => {
      const info = dateLevelInfo(l, m, h);
      return this.cached(`${name}.${l}\u0001${info.key}`, () => ({
        key: info.key,
        label: info.label,
        sort: info.sort,
        raw: info.sort,
        blank: false,
        level: `${name}.${l}`,
      }));
    });
  }

  /** One member per period of a `groupBy` date field. */
  private groupedMember(
    name: string,
    def: WarPivotGridField,
    m: PivotDateMember,
  ): Member {
    const l = def.groupBy as PivotDateLevel;
    const pad = (n: number) => String(n).padStart(2, '0');
    const key =
      l === 'year'
        ? `${m.year}`
        : l === 'quarter'
          ? `${m.year}-Q${m.quarter}`
          : l === 'month'
            ? `${m.year}-${pad(m.month)}`
            : l === 'week'
              ? `${m.year}-W${pad(m.week)}`
              : `${m.year}-${pad(m.month)}-${pad(m.day)}`;
    const sort =
      m.year * 10000 +
      (l === 'quarter'
        ? m.quarter * 100
        : l === 'month'
          ? m.month * 100
          : l === 'week'
            ? m.week * 100
            : l === 'day'
              ? m.month * 100 + m.day
              : 0);
    const df = def.dateFormat;
    let label = key;
    if (df) {
      const when = new Date(
        Date.UTC(
          m.year,
          l === 'quarter' ? (m.quarter - 1) * 3 : m.month - 1,
          l === 'day' ? m.day : 1,
        ),
      );
      const opts: Intl.DateTimeFormatOptions = {
        ...(df.options ?? { dateStyle: df.preset ?? 'medium' }),
        timeZone: 'UTC',
      };
      try {
        label = new Intl.DateTimeFormat(
          df.locale ?? this.cfg.locale,
          opts,
        ).format(when);
      } catch {
        label = key;
      }
    }
    return this.cached(`${name}.${l}\u0001${key}`, () => ({
      key,
      label,
      sort,
      raw: sort,
      blank: false,
      level: `${name}.${l}`,
    }));
  }

  private axisFor(names: readonly string[]): Axis {
    const hier = new Map((this.cfg.hierarchies ?? []).map((h) => [h.name, h]));
    const parts: ((i: number) => Member[] | 'drop')[] = [];
    for (const name of names) {
      const h = hier.get(name);
      const def = this.defs.get(name);
      if (h?.parentKey && h.childKey)
        parts.push((i) => this.parentChildPath(h, i));
      else if (h?.levels)
        parts.push((i) => {
          const out: Member[] = [];
          for (const l of h.levels as readonly string[]) {
            const v = this.norm[i]?.[l];
            if (h.hideEmptyLevels && (v === null || v === undefined)) continue;
            out.push(this.fieldMember(l, v));
          }
          return out;
        });
      else if (def?.dateHierarchy || def?.groupBy)
        parts.push((i) =>
          this.dateMembers(
            name,
            this.norm[i]?.[name],
            def.dateHierarchy?.levels ?? [def.groupBy ?? 'year'],
          ),
        );
      else parts.push((i) => [this.fieldMember(name, this.norm[i]?.[name])]);
    }
    return {
      roots: [...names],
      path: (i) => {
        const out: Member[] = [];
        for (const p of parts) {
          const m = p(i);
          if (m === 'drop') return 'drop';
          out.push(...m);
        }
        if (
          this.cfg.blankMember?.policy === 'exclude' &&
          out.some((m) => m.blank)
        )
          return 'drop';
        return out;
      },
    };
  }

  private parentChildPath(
    h: WarPivotGridHierarchy,
    index: number,
  ): Member[] | 'drop' {
    let cache = this.parentChildCache.get(h.name);
    if (!cache) {
      cache = new Map();
      this.parentChildCache.set(h.name, cache);
      const byKey = new Map<string, number>();
      this.records.forEach(
        (r, i) => r && byKey.set(String(r[h.childKey as string]), i),
      );
      const reportedCycle = new Set<number>();
      this.records.forEach((r, i) => {
        if (!r) return;
        const chain: number[] = [i];
        const seen = new Set<number>([i]);
        let cur = i;
        let drop = false;
        for (;;) {
          const pk = this.records[cur]?.[h.parentKey as string];
          if (pk === null || pk === undefined || pk === '') break;
          const next = byKey.get(pivotText(pk));
          if (next === undefined) {
            const policy = h.orphanPolicy ?? 'root';
            if (policy !== 'root') drop = true;
            if (policy === 'error')
              this.diagnostics.push({
                code: 'orphan',
                message: `Orphan "${String(r[h.childKey as string])}" in "${h.name}"`,
              });
            break;
          }
          if (seen.has(next)) {
            if (!reportedCycle.has(cur)) {
              reportedCycle.add(cur);
              this.diagnostics.push({
                code: 'hierarchy-cycle',
                field: h.name,
                message: `Cycle in hierarchy "${h.name}" at "${String(this.records[next]?.[h.childKey as string])}"`,
              });
            }
            break;
          }
          seen.add(next);
          chain.unshift(next);
          cur = next;
        }
        cache?.set(
          i,
          drop
            ? 'drop'
            : chain.map((ri) => {
                const rec = this.records[ri] as WarPivotGridRecord;
                const key = String(rec[h.childKey as string]);
                return this.cached(`${h.name}\u0001${key}`, () => ({
                  key,
                  label: String(
                    rec[
                      (h as { captionField?: string }).captionField ??
                        h.childKey ??
                        ''
                    ],
                  ),
                  sort: key,
                  raw: key,
                  blank: false,
                  level: h.name,
                }));
              }),
        );
      });
    }
    return cache.get(index) ?? 'drop';
  }

  // ----------------------------------------------------------------- trees

  private makeRoot(): LiveNode {
    return {
      id: 0,
      member: {
        key: '',
        label: '',
        sort: null,
        raw: null,
        blank: false,
        level: '',
      },
      pk: '',
      depth: 0,
      parent: undefined,
      children: new Map(),
      count: 0,
    };
  }

  private descend(root: LiveNode, members: readonly Member[]): LiveNode[] {
    const chain = [root];
    let node = root;
    for (const m of members) {
      let next = node.children.get(m.key);
      if (!next) {
        next = {
          id: this.nextId++,
          member: m,
          pk: `${node.pk}\u0000${m.key}`,
          depth: node.depth + 1,
          parent: node,
          children: new Map(),
          count: 0,
        };
        node.children.set(m.key, next);
      }
      chain.push(next);
      node = next;
    }
    return chain;
  }

  private passes(i: number): boolean {
    const rf = this.layout.recordFilter;
    if (rf) {
      const norm = this.norm[i];
      const member = (f: string) => this.fieldMember(f, norm?.[f]);
      if (
        !rf({
          record: this.records[i] as WarPivotGridRecord,
          key: (f) => member(f).key,
          label: (f) => member(f).label,
          value: (f) => norm?.[f],
        })
      )
        return false;
    }
    const filters = this.layout.filters;
    if (!filters) return true;
    let sets = this.filterSets.get(filters);
    if (!sets) {
      sets = Object.entries(filters).map(([field, f]) => ({
        field,
        inc: f.include
          ? new Set(f.include.map((x) => pivotValueKey(x ?? null)))
          : undefined,
        exc: f.exclude
          ? new Set(f.exclude.map((x) => pivotValueKey(x ?? null)))
          : undefined,
      }));
      this.filterSets.set(filters, sets);
    }
    for (const f of sets) {
      const k = pivotValueKey(this.norm[i]?.[f.field] ?? null);
      if (f.inc && !f.inc.has(k)) return false;
      if (f.exc?.has(k)) return false;
    }
    return true;
  }

  private readonly filterSets = new WeakMap<
    object,
    { field: string; inc?: Set<string>; exc?: Set<string> }[]
  >();

  private rowAxis: Axis = { roots: [], path: () => [] };
  private colAxis: Axis = { roots: [], path: () => [] };

  private rebuild(): void {
    this.rowRoot = this.makeRoot();
    this.colRoot = this.makeRoot();
    this.cells.clear();
    this.placements.clear();
    this.errRecs.clear();
    this.unsafeRecs.clear();
    this.parentChildCache.clear();
    this.rowAxis = this.axisFor(this.layout.rows);
    this.colAxis = this.axisFor(this.layout.columns);
    const t = now();
    this.records.forEach((r, i) => r && this.place(i));
    this.stage('aggregate', t);
    this.perf.computes += 1;
    this.emit('aggregated', {
      durationMs: now() - t,
      recordCount: this.placements.size,
    });
  }

  private place(i: number): void {
    if (this.excluded.has(i) || !this.passes(i)) return;
    const rm = this.rowAxis.path(i);
    const cm = this.colAxis.path(i);
    if (rm === 'drop' || cm === 'drop') return;
    const rows = this.descend(this.rowRoot, rm);
    const cols = this.descend(this.colRoot, cm);
    for (const n of rows) n.count += 1;
    for (const n of cols) n.count += 1;
    this.placements.set(i, { rows, cols });
    const defs = this.valueDefs();
    const vals = defs.map((d) => (d.ast ? null : this.valueOf(i, d)));
    for (const rn of rows)
      for (const cn of cols) {
        const key = `${rn.pk}\u0001${cn.pk}`;
        let cell = this.cells.get(key);
        if (!cell) {
          cell = {
            recs: new Set(),
            states: defs.map((d) => d.agg.init(d.opts)),
            rn,
            cn,
          };
          this.cells.set(key, cell);
        }
        cell.recs.add(i);
        defs.forEach((d, vi) => {
          if (d.ast) return;
          cell.states[vi] = d.agg.add(
            cell.states[vi],
            vals[vi],
            d.opts,
            this.ctx(i, d),
          );
        });
      }
  }

  /** Removes a record; returns the keys of the cells it touched. */
  private unplace(i: number): string[] {
    const p = this.placements.get(i);
    if (!p) return [];
    this.placements.delete(i);
    for (const set of this.errRecs.values()) set.delete(i);
    for (const set of this.unsafeRecs.values()) set.delete(i);
    const defs = this.valueDefs();
    const touched: string[] = [];
    for (const rn of p.rows)
      for (const cn of p.cols) {
        const key = `${rn.pk}\u0001${cn.pk}`;
        const cell = this.cells.get(key);
        if (!cell) continue;
        touched.push(key);
        cell.recs.delete(i);
        if (!cell.recs.size) {
          this.cells.delete(key);
          continue;
        }
        defs.forEach((d, vi) => {
          if (d.ast) return;
          if (d.agg.remove && !d.nh)
            cell.states[vi] = d.agg.remove(
              cell.states[vi],
              this.norm[i]?.[d.field] ?? null,
              d.opts,
            );
          else {
            let s = d.agg.init(d.opts);
            for (const r of cell.recs)
              s = d.agg.add(s, this.valueOf(r, d), d.opts, this.ctx(r, d));
            cell.states[vi] = s;
          }
        });
      }
    for (const list of [p.rows, p.cols])
      for (const n of list) {
        n.count -= 1;
        if (n.count <= 0 && n.parent) n.parent.children.delete(n.member.key);
      }
    return touched;
  }

  // -------------------------------------------------------------- changes

  /** Applies a change set atomically. */
  applyChanges(changes: WarPivotGridChanges): WarPivotGridChangeResult {
    this.live();
    const t = now();
    const key = this.cfg.recordKey;
    const issues: string[] = [];
    const fail = (): WarPivotGridChangeResult => ({
      applied: false,
      issues,
      affectedCells: 0,
      durationMs: now() - t,
      strategy: 'incremental',
    });
    if (!key) {
      issues.push('applyChanges needs config.recordKey');
      return fail();
    }
    const pending = new Map(this.keyIndex);
    for (const r of [...(changes.add ?? []), ...(changes.update ?? [])])
      if (r[key] === undefined || r[key] === null)
        issues.push(`record without "${key}"`);
    if (issues.length) return fail();
    for (const r of changes.add ?? []) {
      const k = r[key];
      if (pending.has(k)) issues.push(`add: key "${String(k)}" already exists`);
      else pending.set(k, -1);
    }
    for (const r of changes.update ?? [])
      if (!pending.has(r[key]))
        issues.push(`update: unknown key "${String(r[key])}"`);
    for (const k of changes.remove ?? [])
      if (!pending.has(k)) issues.push(`remove: unknown key "${String(k)}"`);
    if (issues.length) return fail();
    const full = this.cfg.recalcStrategy === 'full';
    const touched = new Set<string>();
    for (const k of changes.remove ?? []) {
      const i = this.keyIndex.get(k) as number;
      for (const c of this.unplace(i)) touched.add(c);
      this.records[i] = undefined;
      this.norm[i] = undefined;
      this.keyIndex.delete(k);
    }
    for (const r of changes.update ?? []) {
      const i = this.keyIndex.get(r[key]) as number;
      const old = this.records[i] as WarPivotGridRecord;
      const changed = new Set(
        [...new Set([...Object.keys(old), ...Object.keys(r)])].filter(
          (f) => old[f] !== r[f],
        ),
      );
      for (const c of this.unplace(i)) touched.add(c);
      this.records[i] = r;
      this.norm[i] = this.normalize(r, i, this.norm[i], changed);
      this.place(i);
      this.placements
        .get(i)
        ?.rows.forEach((rn) =>
          this.placements
            .get(i)
            ?.cols.forEach((cn) => touched.add(`${rn.pk}\u0001${cn.pk}`)),
        );
    }
    for (const r of changes.add ?? []) {
      const i = this.records.length;
      this.records.push(r);
      this.norm.push(this.normalize(r, i, undefined, undefined));
      this.keyIndex.set(r[key], i);
      this.place(i);
      this.placements
        .get(i)
        ?.rows.forEach((rn) =>
          this.placements
            .get(i)
            ?.cols.forEach((cn) => touched.add(`${rn.pk}\u0001${cn.pk}`)),
        );
    }
    this.snapshot = undefined;
    this.parentChildCache.clear();
    if (full) this.rebuild();
    else
      this.emit('aggregated', {
        durationMs: now() - t,
        recordCount: this.placements.size,
      });
    const result: WarPivotGridChangeResult = {
      applied: true,
      issues,
      affectedCells: touched.size,
      durationMs: now() - t,
      strategy: full ? 'full' : 'incremental',
    };
    this.emit('changesApplied', result);
    return result;
  }

  // --------------------------------------------------------------- result

  private stage(name: string, since: number): void {
    if (this.cfg.instrumentation?.enabled)
      this.perf.stages[name] = (this.perf.stages[name] ?? 0) + (now() - since);
  }

  /** Computes (when needed) and returns the plain, versioned result. */
  compute(): WarPivotGridResult {
    this.live();
    if (this.snapshot) return this.snapshot;
    const t = now();
    const defs = this.valueDefs();
    const diagnostics: string[] = [...this.layoutDiag];
    const errors: NonNullable<WarPivotGridResult['errors']> = {};
    const markError = (
      k: string,
      vi: number,
      kind: string,
      records: number[],
    ) => {
      (errors[k] ??= {})[vi] = { kind, records };
    };
    // raw aggregates
    const raw = new Map<string, unknown[]>();
    for (const [k, c] of this.cells)
      raw.set(
        k,
        defs.map((d, vi) =>
          this.cellResult(d, vi, c, k, markError, diagnostics),
        ),
      );
    // total modes
    const isTotal = (c: Cell) =>
      c.rn.children.size > 0 || c.cn.children.size > 0;
    const isGrand = (c: Cell) =>
      (c.rn === this.rowRoot && c.rn.children.size > 0) ||
      (c.cn === this.colRoot && c.cn.children.size > 0);
    const modeOf = (d: ValueDef, c: Cell) =>
      isGrand(c)
        ? (d.cfg.grandTotalMode ?? d.cfg.totalMode ?? 'recompute')
        : (d.cfg.totalMode ?? 'recompute');
    const memo = new Map<string, unknown>();
    const effective = (c: Cell, k: string, vi: number): unknown => {
      const d = defs[vi] as ValueDef;
      const base = raw.get(k)?.[vi];
      if (!isTotal(c) || modeOf(d, c) !== 'rollup') return base;
      const mk = `${k}\u0002${vi}`;
      if (memo.has(mk)) return memo.get(mk);
      const kids: [LiveNode, LiveNode][] = c.rn.children.size
        ? [...c.rn.children.values()].map((n) => [n, c.cn])
        : [...c.cn.children.values()].map((n) => [c.rn, n]);
      const agg = this.registry.get(
        d.cfg.rollupAggregate ?? 'sum',
      ) as WarPivotGridAggregator;
      const o: PivotAggregatorOptions = { ignoreNulls: true };
      let st = agg.init(o);
      let any = false;
      for (const [r, cn] of kids) {
        const ck = `${r.pk}\u0001${cn.pk}`;
        const cc = this.cells.get(ck);
        if (!cc) continue;
        const v = effective(cc, ck, vi);
        if (v === null || v === undefined) continue;
        st = agg.add(st, v, o);
        any = true;
      }
      const out = any ? agg.result(st, o) : null;
      memo.set(mk, out);
      return out;
    };
    const eff = new Map<string, unknown[]>();
    const blank = new Set<string>();
    for (const [k, c] of this.cells) {
      const row = defs.map((d, vi) => {
        const m = isTotal(c) ? modeOf(d, c) : 'recompute';
        if (m === 'none') blank.add(`${k}\u0002${vi}`);
        return effective(c, k, vi);
      });
      eff.set(k, row);
    }
    this.stage('snapshot', t);
    const t2 = now();
    const rowTree = this.plainTree(this.rowRoot, this.layout.rows);
    const colTree = this.plainTree(this.colRoot, this.layout.columns);
    for (const item of this.layout.calculatedItems ?? [])
      this.calcItem(item, rowTree, colTree, eff, defs, errors, diagnostics);
    // show values as
    const anyShow = defs.some(
      (d) => d.cfg.showValuesAs && d.cfg.showValuesAs.mode !== 'none',
    );
    const rawOut: Record<string, unknown[]> = {};
    if (anyShow) for (const [k, v] of eff) rawOut[k] = [...v];
    defs.forEach((d, vi) => {
      const sa = d.cfg.showValuesAs;
      if (!sa || sa.mode === 'none') return;
      const input = new Map<string, unknown>();
      for (const [k, v] of eff) input.set(k, v[vi]);
      const out = applyShowValuesAs({
        rowTree,
        colTree,
        raw: input,
        config: sa,
        additive: PIVOT_ADDITIVE_AGGREGATES.has(d.aggregate),
      });
      for (const m of out.diagnostics) diagnostics.push(`${d.id}: ${m}`);
      for (const [k, v] of eff) v[vi] = out.values.get(k);
    });
    const cells: Record<string, unknown[]> = {};
    for (const [k, v] of eff) {
      const row = v.map((x, vi) =>
        blank.has(`${k}\u0002${vi}`) ? undefined : x,
      );
      defs.forEach((_d, vi) => {
        if (errors[k]?.[vi]) row[vi] = undefined;
      });
      cells[k] = row;
    }
    const blanked = [...blank];
    // precision
    defs.forEach((d, vi) => {
      const unsafe = this.unsafeRecs.get(d.id);
      const keys: string[] = [];
      for (const [k, c] of this.cells) {
        const x = raw.get(k)?.[vi];
        if (
          (typeof x === 'number' && Math.abs(x) > Number.MAX_SAFE_INTEGER) ||
          (unsafe?.size && [...c.recs].some((r) => unsafe.has(r)))
        )
          keys.push(k);
      }
      if (keys.length)
        this.emit('precisionWarning', {
          field: d.field,
          id: d.id,
          cells: keys,
        });
    });
    for (const [k, byVi] of Object.entries(errors))
      for (const [vi, e] of Object.entries(byVi))
        if (e.kind === 'error')
          this.emit('cellError', {
            key: k,
            valueIndex: Number(vi),
            field: defs[Number(vi)]?.field,
            records: e.records,
          });
    const result: WarPivotGridResult = {
      schemaVersion: PIVOT_RESULT_VERSION,
      rowTree,
      colTree,
      values: defs.map((d) => ({
        field: d.field,
        id: d.id,
        aggregate: d.aggregate,
        caption: d.caption,
        ...(d.cfg.totalCaption ? { totalCaption: d.cfg.totalCaption } : {}),
        ...(d.cfg.weightField ? { weightField: d.cfg.weightField } : {}),
        ...(d.cfg.showValuesAs && d.cfg.showValuesAs.mode !== 'none'
          ? { showValuesAs: d.cfg.showValuesAs.mode }
          : {}),
      })),
      cells,
      ...(anyShow ? { raw: rawOut } : {}),
      ...(Object.keys(errors).length ? { errors } : {}),
      ...(blanked.length ? { blankedTotals: blanked } : {}),
      ...(diagnostics.length ? { diagnostics } : {}),
      recordCount: this.placements.size,
    };
    this.stage('sort', t2);
    this.snapshot = result;
    this.emit('computed', { recordCount: result.recordCount });
    return result;
  }

  private cellResult(
    d: ValueDef,
    vi: number,
    c: Cell,
    k: string,
    markError: (k: string, vi: number, kind: string, r: number[]) => void,
    diagnostics: string[],
  ): unknown {
    const bad = this.errRecs.get(d.id);
    if (bad?.size) {
      const hit = [...c.recs].filter((r) => bad.has(r));
      if (hit.length) {
        markError(k, vi, 'error', hit);
        return undefined;
      }
    }
    try {
      if (d.ast) return this.measure(d.ast, c);
      const v = d.agg.result(c.states[vi], d.opts);
      const t = d.agg.valueType;
      if (t && t !== 'any' && v !== null && v !== undefined) {
        const ok = t === 'date' ? v instanceof Date : typeof v === t;
        if (!ok) {
          markError(k, vi, 'error', []);
          diagnostics.push(`"${d.id}" returned ${typeof v}, expected ${t}`);
          return undefined;
        }
      }
      return v;
    } catch (error) {
      markError(k, vi, 'error', []);
      const msg = `"${d.id}" failed: ${String((error as Error).message)}`;
      if (!diagnostics.includes(msg)) diagnostics.push(msg);
      return undefined;
    }
  }

  /** Measure scope: evaluates an expression with aggregates over the cell records. */
  private measure(ast: PivotExprNode, c: Cell): unknown {
    const col = (field: string): number[] => {
      const out: number[] = [];
      for (const r of c.recs) {
        const v = this.norm[r]?.[field];
        if (typeof v === 'number' && Number.isFinite(v)) out.push(v);
      }
      return out;
    };
    try {
      return evaluateExpression(ast, {
        ref: () => null,
        aggregate: (fn, field) => {
          if (fn === 'COUNT') {
            let n = 0;
            for (const r of c.recs) if (this.norm[r]?.[field] != null) n += 1;
            return n;
          }
          const xs = col(field);
          if (!xs.length) return null;
          if (fn === 'SUM') return xs.reduce((a, b) => a + b, 0);
          if (fn === 'AVG') return xs.reduce((a, b) => a + b, 0) / xs.length;
          return fn === 'MIN' ? Math.min(...xs) : Math.max(...xs);
        },
        functions: this.exprFunctions,
        limits: this.layout.expressionLimits ?? this.calcLimits,
      });
    } catch (error) {
      if (error instanceof PivotExprError) return undefined;
      throw error;
    }
  }

  /** Adds a calculated item to the plain trees and the effective cells. */
  private calcItem(
    item: WarPivotGridCalculatedItem,
    rowTree: PivotAxisNode,
    colTree: PivotAxisNode,
    eff: Map<string, unknown[]>,
    defs: ValueDef[],
    errors: NonNullable<WarPivotGridResult['errors']>,
    diagnostics: string[],
  ): void {
    let ast: PivotExprNode;
    try {
      ast = parseExpression(item.expression, this.layout.expressionLimits);
    } catch (error) {
      diagnostics.push(
        `Calculated item "${item.name}": ${String((error as Error).message)}`,
      );
      return;
    }
    const all = (t: PivotAxisNode): PivotAxisNode[] => [
      t,
      ...t.children.flatMap(all),
    ];
    const onRows = all(rowTree).some((n) => n.level === item.field);
    const onCols = !onRows && all(colTree).some((n) => n.level === item.field);
    if (!onRows && !onCols) {
      diagnostics.push(
        `Calculated item "${item.name}": "${item.field}" is not on an axis`,
      );
      return;
    }
    const tree = onRows ? rowTree : colTree;
    const other = all(onRows ? colTree : rowTree);
    const parents = all(tree).filter((n) =>
      n.children.some((c) => c.level === item.field),
    );
    const nonAdd = new Set([
      'distinctCount',
      'median',
      'variance',
      'stdev',
      'varp',
      'stdevp',
    ]);
    for (const parent of parents) {
      if (
        parent.children.some(
          (c) => c.key === item.name || c.label === item.name,
        )
      ) {
        diagnostics.push(
          `Calculated item "${item.name}" collides with a member of "${item.field}"`,
        );
        continue;
      }
      const node: PivotAxisNode = {
        key: item.name,
        label: item.name,
        path: [...parent.path, item.name],
        depth: parent.depth + 1,
        level: item.field,
        calculated: true,
        children: [],
      };
      const keyOf = (np: readonly string[], op: readonly string[]) =>
        onRows ? pivotCellKey(np, op) : pivotCellKey(op, np);
      const used = new Set<string>();
      for (const o of other) {
        const vals = defs.map((d, vi) => {
          if (nonAdd.has(d.aggregate)) {
            (errors[keyOf(node.path, o.path)] ??= {})[vi] = {
              kind: 'unsupported',
              records: [],
            };
            return undefined;
          }
          let missing = false;
          const v = evaluateExpression(ast, {
            ref: (name) => {
              const m = parent.children.find(
                (c) => c.key === name || c.label === name,
              );
              if (!m) {
                missing = true;
                return null;
              }
              used.add(m.key);
              const x = eff.get(keyOf(m.path, o.path))?.[vi];
              return x === undefined ? null : x;
            },
            functions: this.exprFunctions,
            limits: this.layout.expressionLimits ?? this.calcLimits,
          });
          if (missing) {
            const msg = `Calculated item "${item.name}" references a missing member`;
            if (!diagnostics.includes(msg)) diagnostics.push(msg);
            return undefined;
          }
          return v === null ? undefined : v;
        });
        if (vals.some((x) => x !== undefined)) {
          eff.set(keyOf(node.path, o.path), vals);
          if (item.includeInTotals) {
            const tk = keyOf(parent.path, o.path);
            const t = eff.get(tk);
            if (t)
              vals.forEach((x, vi) => {
                if (typeof x === 'number' && typeof t[vi] === 'number')
                  t[vi] = t[vi] + x;
              });
          }
        }
      }
      const pos = item.position ?? 'last';
      if (pos === 'first') parent.children.unshift(node);
      else if (pos.startsWith('after:')) {
        const at = parent.children.findIndex(
          (c) => c.key === pos.slice(6) || c.label === pos.slice(6),
        );
        parent.children.splice(
          at < 0 ? parent.children.length : at + 1,
          0,
          node,
        );
      } else parent.children.push(node);
      if (item.hideSourceMembers)
        parent.children = parent.children.filter(
          (c) => c.calculated || !used.has(c.key),
        );
    }
  }

  getResult(): WarPivotGridResult {
    return this.compute();
  }

  private plainTree(node: LiveNode, names: readonly string[]): PivotAxisNode {
    const hide = this.cfg.blankMember?.hidden === true;
    const convert = (n: LiveNode, path: string[]): PivotAxisNode => ({
      key: n.member.key,
      label: n.member.label,
      path,
      depth: n.depth,
      level: n.member.level,
      ...(n.member.blank ? { blank: true } : {}),
      children: this.sortedChildren(n)
        .filter((c) => !(hide && c.member.blank))
        .map((c) => convert(c, [...path, c.member.key])),
    });
    void names;
    return convert(node, []);
  }

  private sortedChildren(n: LiveNode): LiveNode[] {
    const list = [...n.children.values()];
    if (list.length < 2) return list;
    const level = list[0]?.member.level ?? '';
    const base = level.includes('.')
      ? level.slice(0, level.indexOf('.'))
      : level;
    const def = this.defs.get(level) ?? this.defs.get(base);
    const collator = def?.sortLocale
      ? new Intl.Collator(def.sortLocale, { numeric: true })
      : this.collator;
    const dir = def?.sortOrder === 'desc' ? -1 : 1;
    const pos = this.cfg.blankMember?.position ?? 'last';
    const order = def?.customOrder?.map((x) => String(x));
    const cmpVal = (a: Member, b: Member): number => {
      if (def?.compare)
        return def.compare(
          { key: a.key, caption: a.label },
          { key: b.key, caption: b.label },
        );
      if (def?.sortBy === 'caption') return collator.compare(a.label, b.label);
      if (typeof a.sort === 'number' && typeof b.sort === 'number')
        return a.sort - b.sort;
      return collator.compare(String(a.sort), String(b.sort));
    };
    return list.sort((x, y) => {
      const a = x.member;
      const b = y.member;
      if (a.blank || b.blank) {
        if (a.blank && b.blank) return 0;
        return (a.blank ? 1 : -1) * (pos === 'first' ? -1 : 1);
      }
      if (def?.sortBy === 'custom' && order) {
        const ia = order.indexOf(a.key);
        const ib = order.indexOf(b.key);
        if (ia >= 0 && ib >= 0) return (ia - ib) * dir;
        if (ia >= 0) return -1;
        if (ib >= 0) return 1;
        return collator.compare(a.label, b.label);
      }
      return cmpVal(a, b) * dir;
    });
  }

  /** The live records, in source order. */
  getRecords(): WarPivotGridRecord[] {
    return this.records.filter((r): r is WarPivotGridRecord => !!r);
  }

  /** The raw, unformatted value of one cell; undefined when it has no records. */
  getCellValue(
    rowPath: readonly string[],
    colPath: readonly string[],
    valueIndex = 0,
  ): unknown {
    this.live();
    return this.compute().cells[pivotCellKey(rowPath, colPath)]?.[valueIndex];
  }

  /** Source records behind one cell, in source order, with paging. */
  getCellRecords(
    rowPath: readonly string[],
    colPath: readonly string[],
    options: WarPivotGridCellRecordsOptions = {},
  ): WarPivotGridRecord[] {
    this.live();
    const cell = this.cells.get(pivotCellKey(rowPath, colPath));
    if (!cell) return [];
    const ids = [...cell.recs].sort((a, b) => a - b);
    const page = ids.slice(
      options.skip ?? 0,
      options.take === undefined
        ? undefined
        : (options.skip ?? 0) + options.take,
    );
    return page.map((i) => {
      const rec = this.records[i] as WarPivotGridRecord;
      if (!options.fields) return rec;
      return Object.fromEntries(options.fields.map((f) => [f, rec[f]]));
    });
  }

  /** Every distinct member of one field, unfiltered, in sorted order. */
  getFieldMembers(
    field: string,
  ): { key: string; label: string; value: unknown }[] {
    this.live();
    const root = this.makeRoot();
    const members = new Map<string, Member>();
    this.records.forEach((r, i) => {
      if (!r) return;
      const m = this.fieldMember(field, this.norm[i]?.[field]);
      members.set(m.key, m);
      this.descend(root, [m]);
    });
    return this.sortedChildren(root).map((n) => ({
      key: n.member.key,
      label: n.member.label,
      value: n.member.raw,
    }));
  }

  /** Direct children of one hierarchy path, in sorted order. */
  getHierarchyMembers(
    name: string,
    path: readonly string[] = [],
  ): { key: string; label: string }[] {
    this.live();
    const axis = this.axisFor([name]);
    const root = this.makeRoot();
    this.records.forEach((r, i) => {
      if (!r || this.excluded.has(i)) return;
      const members = axis.path(i);
      if (members === 'drop') return;
      for (const n of this.descend(root, members)) n.count += 1;
    });
    let node: LiveNode | undefined = root;
    for (const k of path) node = node?.children.get(k);
    return this.sortedChildren(node ?? this.makeRoot()).map((c) => ({
      key: c.member.key,
      label: c.member.label,
    }));
  }

  /** Same-axis member order of the current result, top level first. */
  getPerformanceReport(): WarPivotGridPerformanceReport {
    return {
      stages: { ...this.perf.stages },
      records: this.placements.size,
      cache: { hits: this.perf.hits, misses: this.perf.misses },
      computes: this.perf.computes,
    };
  }

  clearCaches(): void {
    this.live();
    this.memberCache.clear();
    this.parentChildCache.clear();
    this.snapshot = undefined;
    this.perf = {
      stages: {},
      hits: 0,
      misses: 0,
      computes: this.perf.computes,
    };
  }

  dispose(): void {
    this.disposed = true;
    this.handlers.clear();
    this.cells.clear();
    this.placements.clear();
    this.memberCache.clear();
    this.records = [];
    this.norm = [];
    this.snapshot = undefined;
  }
}

export function createPivotEngine(config: PivotEngineConfig = {}): PivotEngine {
  return new PivotEngine(config);
}

/** Reads one cell from a plain result (also one made by a worker or provider). */
export function pivotResultCell(
  result: WarPivotGridResult,
  rowPath: readonly string[],
  colPath: readonly string[],
  valueIndex = 0,
): unknown {
  return result.cells[pivotCellKey(rowPath, colPath)]?.[valueIndex];
}

/** Median and p95 compute time over `iterations` full computations. */
export function benchmarkPivot(
  records: readonly WarPivotGridRecord[],
  config: PivotEngineConfig,
  iterations = 5,
): { median: number; p95: number; iterations: number; samples: number[] } {
  const samples: number[] = [];
  for (let i = 0; i < iterations; i += 1) {
    const e = createPivotEngine(config);
    const t = now();
    e.setData(records);
    e.compute();
    samples.push(now() - t);
    e.dispose();
  }
  const s = [...samples].sort((a, b) => a - b);
  const at = (p: number) =>
    s[Math.min(s.length - 1, Math.ceil(p * s.length) - 1)] ?? 0;
  return { median: at(0.5), p95: at(0.95), iterations, samples };
}
