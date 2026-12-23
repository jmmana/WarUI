import { TreeNode, nodeState, type TreeRow } from './tree-model.js';
import type { TreeColumnDef } from './tree-columns.js';
import { type Spec, absent } from './tree-rows-support.js';
import type { TreeAggregateResult, TreeSummaryRow } from './tree-rows-types.js';
import { TreeRowsAggregate } from './tree-rows-aggregate.js';

/** Footer rows, pinned rows and row numbering. */
export abstract class TreeRowsPins extends TreeRowsAggregate {
  // -------------------------------------------------------- footer + summary

  protected footerNodes(): TreeNode[] {
    this.fresh();
    const vis = this.visible();
    const out: TreeNode[] = [];
    this.grid.model.forEachNode((n) => {
      if (vis && !vis.has(n.id)) return;
      if (this.kids(n).length) return;
      out.push(n);
    });
    if (this.g.pinnedRowsInTotals)
      for (const id of [...this.pins.top, ...this.pins.bottom]) {
        const s = this.standalone.get(id);
        if (s) out.push(s);
      }
    return out;
  }

  footerResult(def: TreeColumnDef, spec: Spec): TreeAggregateResult {
    return this.reduce(spec, def, this.footerNodes(), undefined);
  }

  hasFooterAggregate(def: TreeColumnDef): boolean {
    return !!(def as { footerAggregate?: unknown }).footerAggregate;
  }

  footerSpecs(def: TreeColumnDef): Spec[] {
    const f = (def as { footerAggregate?: Spec | Spec[] }).footerAggregate;
    return f === undefined ? [] : Array.isArray(f) ? f : [f];
  }

  footerContent(def: TreeColumnDef, spec: Spec): unknown {
    const r = this.footerResult(def, spec);
    const fmt = (
      def as {
        footerFormatter?: (v: unknown, c: unknown) => unknown;
      }
    ).footerFormatter;
    if (fmt) return fmt(r.value, { column: def, result: r });
    if (absent(r.value)) return '';
    return this.grid.colsUi.cols.text(
      { ...def, valueGetter: () => r.value },
      {},
    );
  }

  summaryContent(def: TreeColumnDef, row: TreeSummaryRow): unknown {
    const key = def.id ?? def.field ?? '';
    const spec = row.aggregates[key];
    return spec === undefined ? '' : this.footerContent(def, spec);
  }

  footerRowCount(): number {
    let n = 0;
    for (const l of this.grid.colsUi.cols.leaves())
      n = Math.max(n, this.footerSpecs(l.def).length);
    return n;
  }


  // ----------------------------------------------------------------- pinning

  pinRow(id: string, side: 'top' | 'bottom' = 'top'): boolean {
    if (!this.grid.getNodeById(id)) return false;
    this.unpinQuiet(id);
    this.pins[side].push(id);
    this.commitPins();
    this.fire('row-pinned', { id, side });
    this.grid.requestUpdate();
    return true;
  }

  unpinRow(id: string): boolean {
    const had = this.unpinQuiet(id);
    if (!had) return false;
    this.commitPins();
    this.fire('row-pinned', { id, side: null });
    this.grid.requestUpdate();
    return true;
  }

  protected unpinQuiet(id: string): boolean {
    const a = this.pins.top.indexOf(id);
    if (a >= 0) this.pins.top.splice(a, 1);
    const b = this.pins.bottom.indexOf(id);
    if (b >= 0) this.pins.bottom.splice(b, 1);
    return a >= 0 || b >= 0;
  }

  protected commitPins(): void {
    const g = this.g;
    g.pinnedTopRows = this.pins.top.map((i) => this.original(i));
    g.pinnedBottomRows = this.pins.bottom.map((i) => this.original(i));
  }

  protected original(id: string): unknown {
    return this.standalone.has(id)
      ? nodeState(this.standalone.get(id)!).row
      : id;
  }

  pinnedNode(id: string): TreeNode | undefined {
    return this.grid.getNodeById(id) ?? this.standalone.get(id);
  }

  pinnedSide(id: string): 'top' | 'bottom' | undefined {
    return this.pins.top.includes(id)
      ? 'top'
      : this.pins.bottom.includes(id)
        ? 'bottom'
        : undefined;
  }

  pinnedRows(side: 'top' | 'bottom'): TreeRow[] {
    const out: TreeRow[] = [];
    for (const id of this.pins[side]) {
      const node = this.pinnedNode(id);
      if (!node) continue;
      out.push({
        kind: 'node',
        node,
        level: this.standalone.has(id) ? 1 : node.level + 1,
        posinset: 1,
        setsize: 1,
        key: id,
      });
    }
    return out;
  }

  isStandalone(id: string): boolean {
    return this.standalone.has(id);
  }


  // --------------------------------------------------------------- numbering

  /** Called before each draw with the visible rows. */
  prepare(
    rows: readonly TreeRow[],
    leaves: readonly { id: string; def: TreeColumnDef }[],
  ): void {
    this.numbers = undefined;
    this.merged.clear();
    for (const leaf of leaves) {
      if (!(leaf.def as { rowSpanMergeEqual?: boolean }).rowSpanMergeEqual)
        continue;
      let i = 0;
      while (i < rows.length) {
        const a = rows[i]!;
        let j = i + 1;
        if (a.kind === 'node') {
          const v = this.valueIn(leaf.def, a.node);
          while (
            j < rows.length &&
            rows[j]!.kind === 'node' &&
            rows[j]!.node.parent === a.node.parent &&
            !absent(v) &&
            this.valueIn(leaf.def, rows[j]!.node) === v
          )
            j++;
          if (j - i > 1) {
            this.merged.set(`${a.key}\u0000${leaf.id}`, {
              role: 'first',
              n: j - i,
            });
            for (let k = i + 1; k < j; k++)
              this.merged.set(`${rows[k]!.key}\u0000${leaf.id}`, {
                role: 'cont',
                n: 0,
              });
          }
        }
        i = j;
      }
    }
  }

  mergeOf(key: string, field: string) {
    return this.merged.get(`${key}\u0000${field}`);
  }

  numberingOn(): boolean {
    const m = this.g.rowNumbers?.mode;
    return m === 'path' || m === 'flat';
  }
}
