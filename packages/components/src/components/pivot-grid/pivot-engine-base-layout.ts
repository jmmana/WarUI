import { type WarPivotGridRecord, inferSchema, orderCalculated, type PivotArea, type PivotDataType } from './pivot-schema.js';
import { getNow } from './pivot-engine-keys.js';
import type { WarPivotGridLayout, WarPivotGridValue } from './pivot-engine-types.js';
import { sliced } from './pivot-perf.js';
import { PivotEnginePlacementBase } from './pivot-engine-base-placement.js';


/** Data loading, layout and aggregation cache. */
export class PivotEngineLayoutBase extends PivotEnginePlacementBase {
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
    const t = getNow();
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
    this.layout = this.acceptLayout(layout, rejected);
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


  /** The layout without the placements the fields or aggregates do not allow. */
  protected acceptLayout(
    layout: WarPivotGridLayout,
    rejected: { field: string; area: string; reason: string }[],
  ): WarPivotGridLayout {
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
    const values = layout.values.filter((v) =>
      this.valueAllowed(v, allowed, rejected),
    );
    return {
      ...layout,
      rows: axis(layout.rows, 'rows'),
      columns: axis(layout.columns, 'columns'),
      values,
    };
  }


  /** Whether a value field may be placed, reporting why not. */
  protected valueAllowed(
    v: WarPivotGridValue,
    allowed: (field: string, area: PivotArea) => boolean,
    rejected: { field: string; area: string; reason: string }[],
  ): boolean {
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
  }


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
    const t = getNow();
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
  protected aggKey(): string {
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
}
