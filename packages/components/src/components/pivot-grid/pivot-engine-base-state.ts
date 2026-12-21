import type { PivotDiagnostic, WarPivotGridRecord, PivotInferredField, WarPivotGridField, PivotFieldQuality } from './pivot-schema.js';
import type { Handler, Cell, Placement, Member, ValueDef, Axis, LiveNode } from './pivot-engine-nodes.js';
import { getNow } from './pivot-engine-keys.js';
import { PivotAggregatorRegistry, type WarPivotGridAggregator } from './pivot-aggregators.js';
import type { PivotEngineConfig, WarPivotGridLayout, WarPivotGridResult } from './pivot-engine-types.js';
import type { PivotExprFunction, PivotExprFunctionSignature, PivotExprLimits } from './pivot-expression.js';



/** Engine state, listeners, registration and data quality. */
export class PivotEngineStateBase {
  readonly diagnostics: PivotDiagnostic[] = [];

  protected readonly handlers = new Map<string, Set<Handler>>();

  protected readonly registry: PivotAggregatorRegistry;

  protected cfg: PivotEngineConfig;

  protected layout: WarPivotGridLayout = { rows: [], columns: [], values: [] };

  protected source: WarPivotGridRecord[] = [];

  protected records: (WarPivotGridRecord | undefined)[] = [];

  protected norm: (Record<string, unknown> | undefined)[] = [];

  protected excluded = new Set<number>();

  protected keyIndex = new Map<unknown, number>();

  protected schema = new Map<string, PivotInferredField>();

  protected defs = new Map<string, WarPivotGridField>();

  protected quality = new Map<string, PivotFieldQuality>();

  protected calcOrder: WarPivotGridField[] = [];

  protected calcBroken = new Set<string>();

  protected rowRoot = this.makeRoot();

  protected colRoot = this.makeRoot();

  protected cells = new Map<string, Cell>();

  protected placements = new Map<number, Placement>();

  protected nextId = 1;

  protected memberCache = new Map<string, Member>();

  protected snapshot: WarPivotGridResult | undefined;

  protected disposed = false;

  protected perf = {
    stages: {} as Record<string, number>,
    hits: 0,
    misses: 0,
    computes: 0,
  };

  protected collator: Intl.Collator;

  /** Counts schema rebuilds, so callers can cache what they derive. */
  schemaVersion = 0;

  /** How many times a calculated field ran (for dependency tests). */
  calculateRuns = 0;

  protected parentChildCache = new Map<string, Map<number, Member[] | 'drop'>>();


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


  protected emit(event: string, detail?: unknown): void {
    for (const h of this.handlers.get(event) ?? []) h(detail);
  }


  protected live(): void {
    if (this.disposed) throw new Error('PivotEngine is disposed');
  }


  protected regVersion = 0;

  protected unregistered = new Set<string>();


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


  protected emitQuality(): void {
    const r = this.getDataQualityReport();
    if (r.totals.nulls + r.totals.invalid + r.totals.coerced > 0)
      this.emit('dataQualityIssues', r);
  }


  protected q(field: string): PivotFieldQuality {
    let q = this.quality.get(field);
    if (!q) this.quality.set(field, (q = { nulls: 0, invalid: 0, coerced: 0 }));
    return q;
  }


  protected placementsReady = false;

  protected cacheHits = 0;

  protected cacheMisses = 0;

  /** True after a deferred `setLayout` until `rebuildSliced` finishes. */
  rebuildPending = false;


  protected vdCache:
    { layout: WarPivotGridLayout; ver: number; defs: ValueDef[] } | undefined;

  protected errRecs = new Map<string, Set<number>>();

  protected unsafeRecs = new Map<string, Set<number>>();

  protected layoutDiag: string[] = [];

  protected calcLimits: PivotExprLimits = {};

  protected exprFunctions: Record<
    string,
    { fn: PivotExprFunction; sig: PivotExprFunctionSignature }
  > = {};

  protected aggKeyLast = '';

  protected fnIds = new Map<unknown, number>();


  protected readonly filterSets = new WeakMap<
    object,
    { field: string; inc?: Set<string>; exc?: Set<string> }[]
  >();


  protected rowAxis: Axis = { roots: [], path: () => [] };

  protected colAxis: Axis = { roots: [], path: () => [] };

  protected stage(name: string, since: number): void {
    if (this.cfg.instrumentation?.enabled)
      this.perf.stages[name] = (this.perf.stages[name] ?? 0) + (getNow() - since);
  }

  protected makeRoot(): LiveNode {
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
}
