import { nodeState, type TreeNode } from './tree-model.js';
import type { TreeColumns } from './tree-columns.js';
import type { TreeSelectionSource } from './tree-selection-types.js';
import { TreeSelectionQuery } from './tree-selection-query.js';

/** Selection summary values and the live announcements. */
export abstract class TreeSelectionSummary extends TreeSelectionQuery {
  // ------------------------------------------------------------ summary

  getSelectionSummary(
    options: {
      columns?: readonly string[];
      aggregates?: readonly string[];
      countMode?: 'leaves' | 'all' | 'topmost';
    } = {},
  ) {
    const g = this.g;
    const model = this.grid.model;
    const cols = this.grid.colsUi.cols;
    const mode = options.countMode ?? g.summaryCountMode ?? 'all';
    const keys = new Set(this.getSelectedKeys());
    const nodes = [...keys].map((k) => model.getNode(k)!).filter(Boolean);
    const counted = nodes.filter((n) => {
      if (mode === 'leaves') return !nodeState(n).children.length;
      if (mode === 'topmost') {
        for (let p = nodeState(n).parent; p; p = nodeState(p).parent)
          if (keys.has(nodeState(p).id)) return false;
      }
      return true;
    });
    const ids =
      options.columns ??
      g.summaryColumns ??
      this.grid.colsUi.cols
        .leaves()
        .filter(
          (l) => this.grid.colsUi.cols.resolved(l.def).baseType === 'number',
        )
        .map((l) => l.id);
    const columns: Record<string, Record<string, number | null>> = {};
    this.summarizeColumns(ids, counted, cols, columns);
    let partial = false;
    for (const id of this.inc) {
      const node = model.getNode(id);
      if (node && model.isLazy(node)) partial = true;
    }
    return { count: counted.length, selected: keys.size, partial, columns };
  }




  /** Sums, averages and bounds the selected values of each column. */
  protected summarizeColumns(
    ids: readonly string[],
    counted: TreeNode[],
    cols: TreeColumns,
    columns: Record<string, Record<string, number | null>>,
  ) {
    for (const id of ids) {
      const def = this.grid.query.columnDef(id);
      let sum = 0;
      let n = 0;
      let min = Infinity;
      let max = -Infinity;
      let skipped = 0;
      for (const node of counted) {
        const v = cols.valueOf({ ...def, id }, node.row);
        if (typeof v !== 'number' || Number.isNaN(v)) {
          skipped++;
          continue;
        }
        sum += v;
        n++;
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
      columns[id] = {
        sum,
        avg: n ? sum / n : null,
        min: n ? min : null,
        max: n ? max : null,
        count: n,
        skipped,
      };
    }
  }




  // ----------------------------------------------------- announcements

  protected announce(source: TreeSelectionSource): void {
    const mode = this.g.announceSelection;
    if (!mode) return;
    if (source === 'api' && !this.g.announceProgrammatic) return;
    clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => {
      const count = this.resolve(this.snap()).size;
      const m = this.g.selectionMessages ?? {};
      const template = m.summary ?? '{count} selected';
      const text = template
        .replace('{count}', String(count))
        .replace('{scope}', this.g.selectAllScope ?? 'all');
      this.announcement = text;
      this.grid.requestUpdate();
    }, this.g.announcementDebounceMs ?? 250);
  }
}
