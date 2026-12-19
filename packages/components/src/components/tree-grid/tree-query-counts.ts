import type { TreeMatchCount, TreeRowFilterState } from './tree-query-types.js';
import { type TreeNode, nodeState } from './tree-model.js';
import { TreeQueryEval } from './tree-query-eval.js';

/** Row filter state and match counts. */
export abstract class TreeQueryCounts extends TreeQueryEval {
  rowState(id: string): TreeRowFilterState {
    return this.view()?.state.get(String(id)) ?? 'none';
  }

  isContext(id: string): boolean {
    const custom = this.g.isContextRow;
    if (custom) return !!custom(id);
    return this.rowState(id) === 'context';
  }

  getMatchCount(): TreeMatchCount {
    const rows = this.grid.getRows().filter((r) => r.kind === 'node');
    if (this.server)
      return {
        matches: this.serverMatchCount ?? rows.length,
        context: 0,
        inherited: 0,
        visibleRows: rows.length,
        groups: 0,
      };
    const v = this.view();
    return {
      matches: v ? v.matches : rows.length,
      context: v?.context ?? 0,
      inherited: v?.inherited ?? 0,
      visibleRows: rows.length,
      groups: v?.context ?? 0,
    };
  }

  getNodeMatchCount(id: string): { matched: number; total: number } {
    const model = this.grid.model;
    const node = model.getNode(String(id));
    if (!node) return { matched: 0, total: 0 };
    const v = this.view();
    const scope = this.g.countScope ?? 'children';
    let total = 0;
    let matched = 0;
    const counts = (n: TreeNode) => {
      total++;
      const key = nodeState(n).id;
      if (
        !v ||
        v.state.get(key) === 'match' ||
        v.state.get(key) === 'inherited'
      )
        matched++;
    };
    if (scope === 'children')
      for (const k of nodeState(node).children) counts(k);
    else
      model.walkSubtree(node, (d) => {
        if (d !== node && this.isLeaf(d)) counts(d);
      });
    return { matched, total };
  }

  subtreeMatches(id: string): number {
    return this.view()?.sub.get(id) ?? 0;
  }
}
