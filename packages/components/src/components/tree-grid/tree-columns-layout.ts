import { type TreePinSide, pinSide, type TreeColumnDef } from './tree-columns-types.js';
import type { TreeLeaf, TreeGroupCell } from './tree-columns-state-types.js';
import { TreeColumnsBase } from './tree-columns-base.js';

/** Widths, pins and the layout of the leaf columns and group cells. */
export abstract class TreeColumnsLayout extends TreeColumnsBase {
  pinOf(id: string): TreePinSide | null {
    if (this.pins.has(id)) return this.pins.get(id) ?? null;
    const p = this.byId.get(id)?.pinned;
    return pinSide(p);
  }


  // ---------------------------------------------------------------- layout

  minOf(def: TreeColumnDef): number {
    return def.minWidth ?? 40;
  }

  maxOf(def: TreeColumnDef): number {
    return def.maxWidth ?? Infinity;
  }

  protected clampWidth(def: TreeColumnDef, w: number): number {
    return Math.min(this.maxOf(def), Math.max(this.minOf(def), w));
  }


  /** Widths of the visible leaves for a container width. */
  layout(container: number): { widths: Map<string, number>; scroll: boolean } {
    const leaves = this.leaves();
    const widths = new Map<string, number>();
    const flexible: TreeLeaf[] = [];
    let used = 0;
    used = this.sizeFixedColumns(leaves, widths, flexible, used);
    let remaining = Math.max(0, container - used);
    let open = [...flexible];
    ({ open, remaining } = this.shareFlexibleWidth(open, remaining, widths));
    const sum = [...widths.values()].reduce((a, b) => a + b, 0);
    return { widths, scroll: sum > container + 0.5 };
  }


  /** Sizes the fixed columns and collects the flexible ones. */
  protected sizeFixedColumns(
    leaves: TreeLeaf[],
    widths: Map<string, number>,
    flexible: TreeLeaf[],
    used: number,
  ) {
    for (const leaf of leaves) {
      const def = this.resolved(leaf.def);
      const user = this.sizes.get(leaf.id);
      if (user !== undefined) widths.set(leaf.id, this.clampWidth(def, user));
      else if (
        def.flex &&
        def.widthMode !== 'fixed' &&
        def.width === undefined
      ) {
        flexible.push(leaf);
        continue;
      } else
        widths.set(
          leaf.id,
          this.clampWidth(def, def.width ?? this.defaultColumnWidth),
        );
      used += widths.get(leaf.id)!;
    }
    return used;
  }


  /** Shares the remaining width between the flexible columns. */
  protected shareFlexibleWidth(
    open: TreeLeaf[],
    remaining: number,
    widths: Map<string, number>,
  ) {
    for (;;) {
      const total = open.reduce((a, l) => a + (l.def.flex ?? 1), 0);
      let clamped = false;
      for (const leaf of [...open]) {
        const def = this.resolved(leaf.def);
        const share = (remaining * (leaf.def.flex ?? 1)) / total;
        const w = this.clampWidth(def, share);
        if (w !== share) {
          widths.set(leaf.id, w);
          remaining -= w;
          open = open.filter((l) => l !== leaf);
          clamped = true;
          break;
        }
      }
      if (!clamped) {
        for (const leaf of open) {
          const def = this.resolved(leaf.def);
          widths.set(
            leaf.id,
            this.clampWidth(def, (remaining * (leaf.def.flex ?? 1)) / total),
          );
        }
        break;
      }
      if (!open.length) break;
    }
    return { open, remaining };
  }


  groupCells(widths: Map<string, number>): {
    cells: TreeGroupCell[];
    depth: number;
  } {
    const leaves = this.leaves();
    const cells: TreeGroupCell[] = [];
    let depth = 0;
    const index = new Map(leaves.map((l, i) => [l.id, i]));
    const visit = (
      list: readonly TreeColumnDef[],
      level: number,
      path: string[],
    ) => {
      for (const [i, def] of this.ordered(list).entries()) {
        if (!def.children) continue;
        const id = this.idOf(def, i);
        const under = this.leavesUnder(def).filter((l) => index.has(l));
        if (!under.length) continue;
        const idx = under.map((l) => index.get(l)!);
        const start = Math.min(...idx);
        cells.push({
          id,
          def,
          depth: level,
          start,
          span: Math.max(...idx) - start + 1,
          width: under.reduce((a, l) => a + (widths.get(l) ?? 0), 0),
          path,
        });
        depth = Math.max(depth, level + 1);
        visit(def.children, level + 1, [...path, id]);
      }
    };
    visit(this.defs, 0, []);
    return { cells, depth };
  }


  // ------------------------------------------------------------- resizing

  setWidth(
    id: string,
    width: number,
    mode: 'shift' | 'expand' = 'expand',
    container = 0,
  ): number {
    const def = this.byId.get(id);
    if (!def) return 0;
    const r = this.resolved(def);
    const old =
      this.layout(container || 1e9).widths.get(id) ?? this.defaultColumnWidth;
    const next = this.clampWidth(r, width);
    this.sizes.set(id, next);
    if (mode === 'shift') {
      const leaves = this.leaves();
      const at = leaves.findIndex((l) => l.id === id);
      const neighbour = leaves[at + 1];
      if (neighbour) {
        const nd = this.resolved(neighbour.def);
        const nOld =
          this.layout(container || 1e9).widths.get(neighbour.id) ??
          this.defaultColumnWidth;
        this.sizes.set(neighbour.id, this.clampWidth(nd, nOld - (next - old)));
      }
    }
    this.stateChanged();
    this.host.changed();
    return next;
  }
}
