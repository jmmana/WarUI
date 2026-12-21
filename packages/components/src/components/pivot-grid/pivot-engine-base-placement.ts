import { getNow } from './pivot-engine-keys.js';
import type { WarPivotGridChanges, WarPivotGridChangeResult } from './pivot-engine-types.js';
import type { WarPivotGridRecord } from './pivot-schema.js';
import { PivotEngineAxesBase } from './pivot-engine-base-axes.js';


/** Record placement and incremental changes. */
export class PivotEnginePlacementBase extends PivotEngineAxesBase {
  protected rebuild(): void {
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
    this.records.forEach((r, i) => r && this.place(i));
    this.stage('aggregate', t);
    this.perf.computes += 1;
    this.emit('aggregated', {
      durationMs: getNow() - t,
      recordCount: this.placements.size,
    });
  }


  protected place(i: number): void {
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
  protected unplace(i: number): string[] {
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
    const t = getNow();
    const key = this.cfg.recordKey;
    const issues: string[] = [];
    const fail = (): WarPivotGridChangeResult => ({
      applied: false,
      issues,
      affectedCells: 0,
      durationMs: getNow() - t,
      strategy: 'incremental',
    });
    if (!key) {
      issues.push('applyChanges needs config.recordKey');
      return fail();
    }
    if (!this.validateChanges(changes, key, issues)) return fail();
    const full = this.cfg.recalcStrategy === 'full';
    const touched = new Set<string>();
    this.removeRecords(changes.remove ?? [], touched);
    this.updateRecords(changes.update ?? [], key, touched);
    this.addRecords(changes.add ?? [], key, touched);
    this.snapshot = undefined;
    this.parentChildCache.clear();
    if (full) this.rebuild();
    else
      this.emit('aggregated', {
        durationMs: getNow() - t,
        recordCount: this.placements.size,
      });
    const result: WarPivotGridChangeResult = {
      applied: true,
      issues,
      affectedCells: touched.size,
      durationMs: getNow() - t,
      strategy: full ? 'full' : 'incremental',
    };
    this.emit('changesApplied', result);
    return result;
  }


  /** Checks a change set against the keys; true when it can be applied. */
  protected validateChanges(
    changes: WarPivotGridChanges,
    key: string,
    issues: string[],
  ): boolean {
    const pending = new Map(this.keyIndex);
    for (const r of [...(changes.add ?? []), ...(changes.update ?? [])])
      if (r[key] === undefined || r[key] === null)
        issues.push(`record without "${key}"`);
    if (issues.length) return false;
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
    return issues.length === 0;
  }


  /** Removes records by key, collecting the cells they touched. */
  protected removeRecords(keys: readonly unknown[], touched: Set<string>) {
    for (const k of keys) {
      const i = this.keyIndex.get(k) as number;
      for (const c of this.unplace(i)) touched.add(c);
      this.records[i] = undefined;
      this.norm[i] = undefined;
      this.keyIndex.delete(k);
    }
  }


  /** Updates records by key, collecting the cells they touched. */
  protected updateRecords(
    records: readonly WarPivotGridRecord[],
    key: string,
    touched: Set<string>,
  ) {
    for (const r of records) {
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
      this.touchPlacedCells(i, touched);
    }
  }


  /** Adds records, collecting the cells they touched. */
  protected addRecords(
    records: readonly WarPivotGridRecord[],
    key: string,
    touched: Set<string>,
  ) {
    for (const r of records) {
      const i = this.records.length;
      this.records.push(r);
      this.norm.push(this.normalize(r, i, undefined, undefined));
      this.keyIndex.set(r[key], i);
      this.place(i);
      this.touchPlacedCells(i, touched);
    }
  }


  /** Adds the cell keys a placed record falls in. */
  protected touchPlacedCells(i: number, touched: Set<string>) {
    this.placements
      .get(i)
      ?.rows.forEach((rn) =>
        this.placements
          .get(i)
          ?.cols.forEach((cn) => touched.add(`${rn.pk}\u0001${cn.pk}`)),
      );
  }
}
