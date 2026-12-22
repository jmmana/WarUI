import { getNow } from './pivot-engine-keys.js';
import { type WarPivotGridResult, PIVOT_RESULT_VERSION, type PivotAxisNode } from './pivot-engine-types.js';
import type { Cell, ValueDef, LiveNode } from './pivot-engine-nodes.js';
import type { WarPivotGridAggregator, PivotAggregatorOptions } from './pivot-aggregators.js';
import { applyShowValuesAs } from './pivot-show-as.js';
import { PIVOT_ADDITIVE_AGGREGATES } from './pivot-values.js';
import { PivotEngineCellsBase } from './pivot-engine-base-cells.js';


/** Describes each value definition for the plain result. */
function getValueSummaries(defs: ValueDef[]): WarPivotGridResult['values'] {
  return defs.map((d) => ({
    field: d.field,
    id: d.id,
    aggregate: d.aggregate,
    caption: d.caption,
    ...(d.cfg.totalCaption ? { totalCaption: d.cfg.totalCaption } : {}),
    ...(d.cfg.weightField ? { weightField: d.cfg.weightField } : {}),
    ...(d.cfg.showValuesAs && d.cfg.showValuesAs.mode !== 'none'
      ? { showValuesAs: d.cfg.showValuesAs.mode }
      : {}),
  }));
}

/** Computation of the plain result. */
export class PivotEngineComputeBase extends PivotEngineCellsBase {
  // --------------------------------------------------------------- result

  /** Computes (when needed) and returns the plain, versioned result. */
  compute(): WarPivotGridResult {
    this.live();
    if (this.snapshot) return this.snapshot;
    const t = getNow();
    const defs = this.valueDefs();
    const diagnostics: string[] = [...this.layoutDiag];
    const errors: NonNullable<WarPivotGridResult['errors']> = {};
    const markError = (k: string, vi: number, kind: string, records: number[]) => {
      (errors[k] ??= {})[vi] = { kind, records };
    };
    const raw = new Map<string, unknown[]>();
    for (const [k, c] of this.cells)
      raw.set(
        k,
        defs.map((d, vi) =>
          this.cellResult(d, vi, c, k, markError, diagnostics),
        ),
      );
    const { eff, blank } = this.effectiveValues(defs, raw);
    this.stage('snapshot', t);
    const t2 = getNow();
    const rowTree = this.plainTree(this.rowRoot, this.layout.rows);
    const colTree = this.plainTree(this.colRoot, this.layout.columns);
    for (const item of this.layout.calculatedItems ?? [])
      this.calcItem(item, rowTree, colTree, eff, defs, errors, diagnostics);
    const rawOut = this.applyShowAs(defs, eff, rowTree, colTree, diagnostics);
    const cells = this.finalCells(defs, eff, blank, errors);
    this.emitPrecisionWarnings(defs, raw);
    this.emitCellErrors(errors, defs);
    const result: WarPivotGridResult = {
      schemaVersion: PIVOT_RESULT_VERSION,
      rowTree,
      colTree,
      values: getValueSummaries(defs),
      cells,
      ...(rawOut ? { raw: rawOut } : {}),
      ...(Object.keys(errors).length ? { errors } : {}),
      ...(blank.size ? { blankedTotals: [...blank] } : {}),
      ...(diagnostics.length ? { diagnostics } : {}),
      recordCount: this.placements.size,
    };
    this.stage('sort', t2);
    this.snapshot = result;
    this.emit('computed', { recordCount: result.recordCount });
    return result;
  }


  /** Whether a cell sits on a subtotal or grand total. */
  protected isTotalCell(c: Cell): boolean {
    return c.rn.children.size > 0 || c.cn.children.size > 0;
  }


  /** The total mode that applies to a value in a cell. */
  protected totalModeOf(d: ValueDef, c: Cell) {
    const isGrand =
      (c.rn === this.rowRoot && c.rn.children.size > 0) ||
      (c.cn === this.colRoot && c.cn.children.size > 0);
    return isGrand
      ? (d.cfg.grandTotalMode ?? d.cfg.totalMode ?? 'recompute')
      : (d.cfg.totalMode ?? 'recompute');
  }


  /** Raw aggregates with the total modes applied: roll-ups and blanked totals. */
  protected effectiveValues(defs: ValueDef[], raw: Map<string, unknown[]>) {
    const memo = new Map<string, unknown>();
    const effective = (c: Cell, k: string, vi: number): unknown => {
      const d = defs[vi] as ValueDef;
      const base = raw.get(k)?.[vi];
      if (!this.isTotalCell(c) || this.totalModeOf(d, c) !== 'rollup')
        return base;
      const mk = `${k}\u0002${vi}`;
      if (memo.has(mk)) return memo.get(mk);
      const out = this.rollup(c, d, vi, effective);
      memo.set(mk, out);
      return out;
    };
    const eff = new Map<string, unknown[]>();
    const blank = new Set<string>();
    for (const [k, c] of this.cells) {
      const row = defs.map((d, vi) => {
        const m = this.isTotalCell(c) ? this.totalModeOf(d, c) : 'recompute';
        if (m === 'none') blank.add(`${k}\u0002${vi}`);
        return effective(c, k, vi);
      });
      eff.set(k, row);
    }
    return { eff, blank };
  }


  /** A total as the roll-up of the effective values of its children. */
  protected rollup(
    c: Cell,
    d: ValueDef,
    vi: number,
    effective: (c: Cell, k: string, vi: number) => unknown,
  ): unknown {
    const kids: [LiveNode, LiveNode][] = c.rn.children.size
      ? [...c.rn.children.values()].map((n) => [n, c.cn])
      : [...c.cn.children.values()].map((n) => [c.rn, n]);
    const agg = this.registry.get(
      d.cfg.rollupAggregate ?? 'sum',
    ) as WarPivotGridAggregator;
    const o: PivotAggregatorOptions = { ignoreNulls: true };
    let st = agg.init(o);
    let hasAny = false;
    for (const [r, cn] of kids) {
      const ck = `${r.pk}\u0001${cn.pk}`;
      const cc = this.cells.get(ck);
      if (!cc) continue;
      const v = effective(cc, ck, vi);
      if (v === null || v === undefined) continue;
      st = agg.add(st, v, o);
      hasAny = true;
    }
    return hasAny ? agg.result(st, o) : null;
  }


  /** Applies show-values-as to the effective values; the raw copy when any applies. */
  protected applyShowAs(
    defs: ValueDef[],
    eff: Map<string, unknown[]>,
    rowTree: PivotAxisNode,
    colTree: PivotAxisNode,
    diagnostics: string[],
  ): Record<string, unknown[]> | undefined {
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
    return anyShow ? rawOut : undefined;
  }


  /** The cells of the result: blanked totals and errors become undefined. */
  protected finalCells(
    defs: ValueDef[],
    eff: Map<string, unknown[]>,
    blank: Set<string>,
    errors: NonNullable<WarPivotGridResult['errors']>,
  ): Record<string, unknown[]> {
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
    return cells;
  }


  /** Warns about cells whose sums passed the safe integer range. */
  protected emitPrecisionWarnings(defs: ValueDef[], raw: Map<string, unknown[]>) {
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
  }


  /** Emits one event per cell that failed to aggregate. */
  protected emitCellErrors(
    errors: NonNullable<WarPivotGridResult['errors']>,
    defs: ValueDef[],
  ) {
    for (const [k, byVi] of Object.entries(errors))
      for (const [vi, e] of Object.entries(byVi))
        if (e.kind === 'error')
          this.emit('cellError', {
            key: k,
            valueIndex: Number(vi),
            field: defs[Number(vi)]?.field,
            records: e.records,
          });
  }
}
