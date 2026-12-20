import type { WarPivotGridResult, WarPivotGridCellRecordsOptions, WarPivotGridPerformanceReport } from './pivot-engine-types.js';
import type { WarPivotGridRecord } from './pivot-schema.js';
import { pivotCellKey } from './pivot-engine-keys.js';
import type { Member, LiveNode } from './pivot-engine-nodes.js';
import { PivotEngineComputeBase } from './pivot-engine-base-compute.js';



export class PivotEngine extends PivotEngineComputeBase {
  getResult(): WarPivotGridResult {
    return this.compute();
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
