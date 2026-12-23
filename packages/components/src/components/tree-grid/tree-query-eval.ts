import type {
  TreeView,
  Criteria,
  TreeRowFilterState,
} from './tree-query-types.js';
import type { TreeColumnDef } from './tree-columns.js';
import { type TreeNode, treeRead, TreeModel, nodeState } from './tree-model.js';
import { str, collectAllNodes } from './tree-query-support.js';
import { TreeQueryFilter } from './tree-query-filter.js';

/** Evaluating the filter over the tree into a view. */
export abstract class TreeQueryEval extends TreeQueryFilter {
  protected searchCols(): TreeColumnDef[] {
    const leaves = this.grid.colsUi.cols.leaves();
    const only = this.g.quickSearchColumns;
    return leaves
      .filter((l) => !only || only.includes(l.id))
      .map((l) => ({ ...l.def, id: l.id }));
  }

  searchHit(node: TreeNode): boolean {
    const q = this.norm(this.g.quickSearch ?? '');
    if (!q) return false;
    const cols = this.grid.colsUi.cols;
    return this.searchCols().some((def) =>
      this.norm(cols.text(def, node.row)).includes(q),
    );
  }

  protected evalNode(c: Criteria, node: TreeNode): boolean {
    const cols = this.grid.colsUi.cols;
    for (const id of c.ids) {
      const f = c.columns[id]!;
      c.info ??= new Map();
      let info = c.info.get(id);
      if (!info) {
        const def = this.columnDef(id);
        const r = cols.resolved({ ...def, id });
        info = {
          type: this.filterTypeOf(def),
          get: (row: unknown) =>
            r.valueGetter ? r.valueGetter(row) : treeRead(row, r.field ?? id),
        };
        c.info.set(id, info);
      }
      const value = info.get(node.row);
      const custom = c.defs.get(id);
      if (custom) {
        try {
          if (!custom.predicate(value, node.row, node, f.custom)) return false;
        } catch (error) {
          this.fire('error', {
            source: 'filter',
            column: id,
            error,
          });
        }
        continue;
      }
      const tests = f.conditions.map((cond) =>
        this.test(cond, info.type, value),
      );
      const ok = f.join === 'OR' ? tests.some(Boolean) : tests.every(Boolean);
      if (!ok) return false;
    }
    if (c.searchFilter && !this.searchHit(node)) return false;
    if (c.external) {
      try {
        if (!c.external(node.row, node)) return false;
      } catch (error) {
        this.fire('error', {
          source: 'filter',
          error,
        });
      }
    }
    return true;
  }

  protected narrows(prev: Criteria, next: Criteria): boolean {
    if (prev.external !== next.external || prev.defs.size || next.defs.size)
      return false;
    const grew = (a: string, b: string) => b !== a && b.includes(a) && !!a;
    let changed = false;
    if (prev.search !== next.search) {
      if (!prev.searchFilter || !next.searchFilter) return false;
      if (!grew(prev.search.toLowerCase(), next.search.toLowerCase()))
        return false;
      changed = true;
    }
    const ids = new Set([...prev.ids, ...next.ids]);
    for (const id of ids) {
      const a = prev.columns[id];
      const b = next.columns[id];
      if (JSON.stringify(a) === JSON.stringify(b)) continue;
      if (!a || !b) {
        if (a) return false;
        changed = true;
        continue;
      }
      const ca = a.conditions[0];
      const cb = b.conditions[0];
      if (
        a.conditions.length !== 1 ||
        b.conditions.length !== 1 ||
        !ca ||
        !cb ||
        ca.operator !== cb.operator ||
        !['contains', 'startsWith', 'equals'].includes(ca.operator) ||
        ca.operator === 'equals' ||
        !grew(
          str(ca.value ?? '').toLowerCase(),
          str(cb.value ?? '').toLowerCase(),
        )
      )
        return false;
      changed = true;
    }
    return changed;
  }

  /** The filter result, cached until the data or the criteria change. */
  view(): TreeView | undefined {
    if (this.server) return undefined;
    const key = `${this.grid.model.rev}:${this.version}`;
    if (key === this.viewKey) return this.cachedView;
    this.viewKey = key;
    const c = this.criteria();
    if (!c.active) {
      this.cachedView = undefined;
      this.lastEval = undefined;
      this.evalCount = 0;
      return undefined;
    }
    const t = performance.now();
    const model = this.grid.model;
    const mode = this.mode;
    const all: TreeNode[] = collectAllNodes(model);
    const { direct, leafOnly, evals } = this.evaluateFilterNodes(
      all,
      model,
      mode,
      c,
    );
    const { state, sub, matches, context, inherited } = this.buildFilterState(
      direct,
      model,
      mode,
      leafOnly,
      all,
    );
    this.cachedView = {
      visible: new Set(state.keys()),
      state,
      direct,
      sub,
      matches,
      context,
      inherited,
      evals,
    };
    this.metrics.push({
      operation: 'filter',
      durationMs: performance.now() - t,
      nodes: all.length,
    });
    return this.cachedView;
  }

  /** Evaluates the filter on the candidate nodes and remembers the result. */
  protected evaluateFilterNodes(
    all: TreeNode[],
    model: TreeModel,
    mode: string,
    c: Criteria,
  ) {
    let pool: readonly TreeNode[] = all;
    if (
      this.g.incrementalFilter &&
      this.lastEval &&
      this.lastEval.key === `${model.rev}:${mode}` &&
      this.narrows(this.lastEval.criteria, c)
    ) {
      const prior = this.lastEval.direct;
      pool = all.filter((n) => prior.has(nodeState(n).id));
    }
    const direct = new Set<string>();
    let evals = 0;
    const leafOnly = mode === 'leaves';
    for (const n of pool) {
      if (leafOnly && !this.isLeaf(n)) continue;
      evals++;
      if (this.evalNode(c, n)) direct.add(nodeState(n).id);
    }
    this.evalCount = evals;
    this.lastEval = { key: `${model.rev}:${mode}`, criteria: c, direct };
    return { direct, leafOnly, evals };
  }

  /** Builds the match, context and inherited state of every node. */
  protected buildFilterState(
    direct: Set<string>,
    model: TreeModel,
    mode: string,
    leafOnly: boolean,
    all: TreeNode[],
  ) {
    const state = new Map<string, TreeRowFilterState>();
    const sub = new Map<string, number>();
    for (const id of direct) state.set(id, 'match');
    const up = (node: TreeNode) => {
      for (let p = node.parent; p; p = p.parent) {
        const id = nodeState(p).id;
        if (!state.has(id)) state.set(id, 'context');
      }
    };
    for (const id of direct) {
      const node = model.getNode(id)!;
      up(node);
      for (let p = node.parent; p; p = p.parent) {
        const pid = nodeState(p).id;
        sub.set(pid, (sub.get(pid) ?? 0) + 1);
      }
      if (mode === 'descendants')
        model.walkSubtree(node, (d) => {
          const did = nodeState(d).id;
          if (did !== id && !state.has(did)) state.set(did, 'inherited');
        });
    }
    if (leafOnly && this.g.pruneEmptyParents === false)
      for (const n of all)
        if (!this.isLeaf(n) && !state.has(nodeState(n).id))
          state.set(nodeState(n).id, 'context');
    let matches = 0;
    let context = 0;
    let inherited = 0;
    for (const s of state.values()) {
      if (s === 'match') matches++;
      else if (s === 'context') context++;
      else inherited++;
    }
    return { state, sub, matches, context, inherited };
  }
}
