import type { TreeColumnDef } from './tree-columns.js';
import { type TreeRow, nodeState } from './tree-model.js';
import { TreeColumnsUiHeights } from './tree-columns-ui-heights.js';

/** Automatic column sizing from the content. */
export abstract class TreeColumnsUiSizing extends TreeColumnsUiHeights {
  // ------------------------------------------------------------ auto size

  protected textWidth(text: string, def: TreeColumnDef): number {
    const g = this.grid;
    if (g.measureText) return g.measureText(text, def);
    return text.length * 7.5;
  }


  autoSizeColumn(
    id: string,
    rows: readonly TreeRow[] = this.grid.getRows(),
  ): number {
    const g = this.grid;
    const def = this.cols.get(id);
    if (!def) return 0;
    const strategy = g.autoSizeStrategy ?? 'all';
    let nodes: TreeRow[];
    if (strategy === 'all') {
      nodes = [];
      g.model.forEachNode((n) =>
        nodes.push({
          kind: 'node',
          node: n,
          level: n.level + 1,
          posinset: 1,
          setsize: 1,
          key: n.id,
        }),
      );
    } else nodes = rows.filter((r) => r.kind === 'node');
    if (strategy === 'sample')
      nodes = nodes.slice(0, g.autoSizeSampleSize ?? 200);
    const isTree = g.treeField === id;
    const indent = g.indentSize ?? 16;
    let widest = 0;
    for (const r of nodes) {
      const text = this.cols.text(def, nodeState(r.node).row);
      const extra = isTree ? (r.level - 1) * indent + 24 : 0;
      widest = Math.max(widest, this.textWidth(text, def) + extra);
    }
    if (g.includeHeaderInAutoSize !== false)
      widest = Math.max(widest, this.textWidth(def.header ?? id, def));
    const width = this.cols.setWidth(
      id,
      Math.ceil(widest + 16),
      'expand',
      this.width(),
    );
    this.fire('column-auto-sized', { id, width });
    return width;
  }

  async autoSizeColumns(): Promise<Record<string, number>> {
    const out: Record<string, number> = {};
    const rows = this.grid.getRows();
    for (const leaf of this.cols.leaves()) {
      out[leaf.id] = this.autoSizeColumn(leaf.id, rows);
      await Promise.resolve();
    }
    return out;
  }

  maybeAutoSizeOnLoad(): void {
    if (this.grid.autoSizeOnLoad && !this.sized && this.grid.model.nodes.size) {
      this.sized = true;
      void this.autoSizeColumns();
    }
  }
}
