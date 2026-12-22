import type {
  TreeBindResult,
  BindContext,
  TreeKey,
} from './tree-model-types.js';
import { TreeNode, nodeState } from './tree-node.js';
import { TreeModelState } from './tree-model-state.js';
import { loadRunner } from './tree-model-runner.js';

/** Binding of new data: node reuse, expansion and bound events. */
export abstract class TreeModelBind extends TreeModelState {
  /** Binds a data set. Throws (keeping the old data) when a policy says so. */
  bind(data: readonly unknown[] | null | undefined): TreeBindResult {
    // Fetched ahead of the first expand; a failure shows as that load's error.
    if (this.opt.loadChildren) void loadRunner().catch(() => undefined);
    this.rev++;
    const rows = Array.isArray(data) ? (data as unknown[]) : [];
    this.identityOpen = new Set(
      [...this.expanded]
        .map((id) => this.nodes.get(id)?.row)
        .filter((r): r is object => r !== null && typeof r === 'object'),
    );
    this.fallbackIds = new Set();
    const mode = this.mode();
    const bc: BindContext = {
      old: new Map(this.nodes),
      fresh: new Map<TreeKey, TreeNode>(),
      changed: [],
      issues: {
        orphans: [] as string[],
        cycles: [] as string[][],
        duplicates: [] as string[],
      },
    };
    const { fresh, issues } = bc;
    this.childrenCalls = new Map();
    const make = (id: string, row: unknown, parent: TreeNode | undefined) =>
      this.makeNode(bc, id, row, parent);
    let freshRoots: TreeNode[];
    if (mode === 'nested') freshRoots = this.buildNested(rows, make);
    else if (mode === 'flat')
      freshRoots = this.buildFlat(rows, make, fresh, issues);
    else freshRoots = this.buildPath(rows, make, issues);

    this.nodes.clear();
    for (const [k, v] of fresh) this.nodes.set(k, v);
    this.roots = freshRoots;
    this.source = rows;
    this.settleBind(this.reconcileExpansion(), bc);
    return this.emitBound(issues);
  }

  /** Emits expansion and row change events after the new data is in place. */
  protected settleBind(removedExpanded: string[], bc: BindContext): void {
    const first = !this.bound;
    if (!first && removedExpanded.length)
      this.host.emit('expansion-state-change', {
        reason: 'data',
        expanded: [],
        collapsed: [],
        removed: removedExpanded,
      });
    this.bound = true;
    this.applyDefaultExpansion(first);
    for (const { node, previous } of bc.changed) {
      this.markDirty(node);
      this.host.emit('row-data-changed', {
        id: node.id,
        row: node.row,
        previous,
      });
    }
    this.recalcCount++;
  }

  /** Creates or reuses the node for a row id, renaming duplicate ids. */
  protected makeNode(
    bc: BindContext,
    id: string,
    row: unknown,
    parent: TreeNode | undefined,
  ): TreeNode {
    const { fresh, old, issues, changed } = bc;
    let key = id;
    if (fresh.has(key)) {
      issues.duplicates.push(id);
      const first = fresh.get(id)!;
      this.host.emit('duplicate-row-id', { id, rows: [first.row, row] });
      this.host.warn(`duplicate row id "${id}"; the second row gets a suffix.`);
      let n = 2;
      while (fresh.has(`${id}~${n}`)) n++;
      key = `${id}~${n}`;
    }
    let node = old.get(key);
    if (node) {
      const s = nodeState(node);
      if (s.row !== row && !s.synthetic) {
        changed.push({ node, previous: s.row });
        s.version++;
      }
      s.row = row;
      s.children = [];
      s.filler = false;
      s.hasArray = false;
      s.leafHint = undefined;
      if (s.loadState !== 'loading' && !s.loader) s.loadState = 'idle';
    } else node = new TreeNode(key, row);
    nodeState(node).parent = parent;
    fresh.set(key, node);
    return node;
  }

  /** Drops expanded ids that vanished and re-opens rows matched by identity. */
  protected reconcileExpansion(): string[] {
    const removedExpanded: string[] = [];
    for (const id of [...this.expanded])
      if (!this.nodes.has(id)) {
        this.expanded.delete(id);
        removedExpanded.push(id);
      }
    // Rows without a usable id are matched by object identity instead.
    if (this.fallbackIds.size && this.identityOpen.size)
      for (const node of this.nodes.values())
        if (
          this.fallbackIds.has(node.id) &&
          this.identityOpen.has(nodeState(node).row as object)
        )
          this.expanded.add(node.id);
    return removedExpanded;
  }

  /** Emits the data-bound events and returns the bind result. */
  protected emitBound(issues: BindContext['issues']): TreeBindResult {
    let maxDepth = 0;
    for (const n of this.nodes.values()) maxDepth = Math.max(maxDepth, n.level);
    const result = {
      count: this.nodes.size,
      maxDepth: this.nodes.size ? maxDepth + 1 : 0,
    };
    this.host.emit('data-integrity-report', issues);
    this.host.emit('data-bound', result);
    if (!this.roots.length) this.host.emit('data-empty', {});
    this.touch();
    return result;
  }
}
