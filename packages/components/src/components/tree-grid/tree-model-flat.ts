import type { MakeNode, TreeKey } from './tree-model-types.js';
import { TreeNode, nodeState } from './tree-node.js';
import { treeStr, read, ORPHAN_GROUP } from './tree-model-support.js';
import { TreeModelNested } from './tree-model-nested.js';

/** Building nodes from flat rows with parent ids. */
export abstract class TreeModelFlat extends TreeModelNested {
  protected buildFlat(
    rows: unknown[],
    make: MakeNode,
    fresh: Map<TreeKey, TreeNode>,
    issues: { orphans: string[]; cycles: string[][]; duplicates: string[] },
  ): TreeNode[] {
    const o = this.opt;
    const { nodes, byRaw, parentOf } = this.indexFlat(rows, make);
    const rootValue =
      o.rootParentValue === undefined || o.rootParentValue === null
        ? undefined
        : this.normId(o.rootParentValue);
    const isRoot = (p: unknown) =>
      rootValue === undefined ? p === null || p === undefined : p === rootValue;
    // Orphans and cycles are looked for once the whole set is indexed.
    const parentNode = new Map<TreeNode, TreeNode | undefined>();
    const orphans: TreeNode[] = [];
    for (const node of nodes) {
      const p = parentOf.get(node);
      const target = isRoot(p) ? undefined : byRaw.get(p);
      if (!isRoot(p) && !target) orphans.push(node);
      parentNode.set(node, target);
    }
    const dropped = this.breakCycles(nodes, parentNode, issues);
    if (orphans.length)
      this.handleOrphans(orphans, { nodes, parentNode, dropped, issues }, make);
    for (const n of dropped) fresh.delete(n.id);
    return this.linkFlat(nodes, parentNode, dropped);
  }

  /** Normalizes an id value according to idNormalization. */
  protected normId(v: unknown): unknown {
    return (this.opt.idNormalization ?? 'string') === 'string' &&
      v !== null &&
      v !== undefined
      ? treeStr(v)
      : v;
  }

  /** Creates a node for each flat row and indexes ids and parent references. */
  protected indexFlat(rows: unknown[], make: MakeNode) {
    const o = this.opt;
    const idField = o.idField ?? 'id';
    const parentField = o.parentIdField ?? 'parentId';
    const nodes: TreeNode[] = [];
    const byRaw = new Map<unknown, TreeNode>();
    const parentOf = new Map<TreeNode, unknown>();
    rows.forEach((row, i) => {
      const raw = read(row, idField);
      const node = make(this.keyOf(row, undefined, String(i)), row, undefined);
      nodes.push(node);
      const k = this.normId(raw ?? node.id);
      if (!byRaw.has(k)) byRaw.set(k, node);
      parentOf.set(node, this.normId(read(row, parentField)));
    });
    return { nodes, byRaw, parentOf };
  }

  /** Finds cycles in parent pointers (linear three-colour walk) and applies cyclePolicy. */
  protected breakCycles(
    nodes: TreeNode[],
    parentNode: Map<TreeNode, TreeNode | undefined>,
    issues: { cycles: string[][] },
  ): Set<TreeNode> {
    const o = this.opt;
    const colour = new Map<TreeNode, 0 | 1 | 2>();
    const dropped = new Set<TreeNode>();
    for (const start of nodes) {
      if (colour.get(start)) continue;
      const chain: TreeNode[] = [];
      let cur: TreeNode | undefined = start;
      while (cur && !colour.get(cur)) {
        colour.set(cur, 1);
        chain.push(cur);
        cur = parentNode.get(cur);
      }
      if (cur && colour.get(cur) === 1) {
        const cycle = chain.slice(chain.indexOf(cur));
        issues.cycles.push(cycle.map((n) => n.id));
        if (o.cyclePolicy === 'throw')
          throw Object.assign(
            new Error(`cycle: ${cycle.map((n) => n.id).join(' > ')}`),
            {
              name: 'TreeCycleError',
              cycle: cycle.map((n) => n.id),
            },
          );
        if (o.cyclePolicy === 'drop') cycle.forEach((n) => dropped.add(n));
        else parentNode.set(cycle[0]!, undefined);
      }
      for (const n of chain) colour.set(n, 2);
    }
    return dropped;
  }

  /** Applies orphanPolicy: throw, drop or gather orphans in a group row. */
  protected handleOrphans(
    orphans: TreeNode[],
    flat: {
      nodes: TreeNode[];
      parentNode: Map<TreeNode, TreeNode | undefined>;
      dropped: Set<TreeNode>;
      issues: { orphans: string[] };
    },
    make: MakeNode,
  ): void {
    const o = this.opt;
    const { nodes, parentNode, dropped, issues } = flat;
    for (const n of orphans) issues.orphans.push(n.id);
    if (o.orphanPolicy === 'throw')
      throw Object.assign(new Error(`orphans: ${issues.orphans.join(', ')}`), {
        name: 'TreeOrphanError',
        orphans: issues.orphans,
      });
    if (o.orphanPolicy === 'drop') orphans.forEach((n) => dropped.add(n));
    else if (o.orphanPolicy === 'group') {
      const group = make(
        ORPHAN_GROUP,
        { name: o.orphanGroupLabel ?? 'Orphans' },
        undefined,
      );
      nodeState(group).synthetic = true;
      for (const n of orphans) parentNode.set(n, group);
      nodes.unshift(group);
      // Roots keep source order: the group is placed last.
      nodes.push(nodes.shift()!);
    }
  }

  /** Links children to parents, returns the roots, and applies siblingOrder. */
  protected linkFlat(
    nodes: TreeNode[],
    parentNode: Map<TreeNode, TreeNode | undefined>,
    dropped: Set<TreeNode>,
  ): TreeNode[] {
    const out: TreeNode[] = [];
    for (const node of nodes) {
      if (dropped.has(node)) continue;
      const p = parentNode.get(node);
      if (p && !dropped.has(p)) {
        nodeState(node).parent = p;
        nodeState(p).children.push(node);
      } else {
        nodeState(node).parent = undefined;
        out.push(node);
      }
    }
    if (this.opt.siblingOrder === 'idAscending') {
      const cmp = (a: TreeNode, b: TreeNode) =>
        a.id.localeCompare(b.id, undefined, { numeric: true });
      out.sort(cmp);
      for (const n of nodes) nodeState(n).children.sort(cmp);
    }
    return out;
  }
}
