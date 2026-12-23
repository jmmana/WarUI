import { read } from './tree-model-support.js';
import { TreeNode, nodeState } from './tree-node.js';
import type { Rec, TreeTransactionResult } from './tree-model-types.js';
import { TreeModelTransaction } from './tree-model-transaction.js';

/** Moving rows and finishing transactions. */
export abstract class TreeModelMove extends TreeModelTransaction {
  protected pathOf(row: unknown): string[] {
    const o = this.opt;
    const raw = o.getDataPath
      ? o.getDataPath(row)
      : read(row, o.pathField ?? 'path');
    const list = Array.isArray(raw)
      ? (raw as unknown[]).map(String)
      : typeof raw === 'string'
        ? raw.split(o.pathSeparator ?? '/')
        : [];
    return list.filter((s) => s !== '');
  }

  protected writeBackAdd(node: TreeNode, parent: TreeNode | undefined): void {
    const row = node.row;
    if (this.mode() === 'nested' && parent && !this.opt.getChildren) {
      const field = this.opt.childrenField ?? 'children';
      const prow = nodeState(parent).row as Rec;
      if (prow && typeof prow === 'object') {
        const list = prow[field];
        if (Array.isArray(list)) {
          if (!list.includes(row)) list.push(row);
        } else prow[field] = [row];
        nodeState(parent).hasArray = true;
      }
    }
    if (this.mode() === 'flat') this.source.push(row);
  }

  protected removeNode(node: TreeNode, result: TreeTransactionResult): void {
    const s = nodeState(node);
    if (s.loader) this.abortLoad(node, 'removed');
    this.walkSubtree(node, (n) => {
      this.nodes.delete(nodeState(n).id);
      this.expanded.delete(nodeState(n).id);
      if (n !== node) result.removed.push(n);
    });
    result.removed.unshift(node);
    const list = s.parent ? nodeState(s.parent).children : this.roots;
    const at = list.indexOf(node);
    if (at >= 0) list.splice(at, 1);
    if (s.parent) {
      const prow = nodeState(s.parent).row as Rec;
      const field = this.opt.childrenField ?? 'children';
      if (this.mode() === 'nested' && prow && Array.isArray(prow[field]))
        prow[field] = (prow[field] as unknown[]).filter((r) => r !== s.row);
      this.markDirty(s.parent);
      // A filler row whose last child is gone is removed with it.
      if (nodeState(s.parent).filler && !nodeState(s.parent).children.length)
        this.removeNode(s.parent, result);
    }
    const src = this.source.indexOf(s.row);
    if (src >= 0 && this.mode() !== 'nested') this.source.splice(src, 1);
  }

  /** Resolves and validates the new parent of a move; undefined when rejected. */
  protected moveTarget(
    node: TreeNode,
    newParentId: string | null | undefined,
    result: TreeTransactionResult,
  ): { parent: TreeNode | undefined } | undefined {
    const parent =
      newParentId === null || newParentId === undefined
        ? undefined
        : this.nodes.get(String(newParentId));
    let reason: 'cycle' | 'vetoed' | 'notFound' | undefined;
    if (newParentId !== null && newParentId !== undefined && !parent)
      reason = 'notFound';
    else if (this.isAncestorOrSelf(node, parent)) reason = 'cycle';
    else if (this.opt.canMove && !this.opt.canMove(node, parent))
      reason = 'vetoed';
    if (reason) {
      result.rejected.push({ id: node.id, reason });
      return undefined;
    }
    return { parent };
  }

  /** Whether node is the given node or one of its ancestors. */
  protected isAncestorOrSelf(
    node: TreeNode,
    from: TreeNode | undefined,
  ): boolean {
    for (let p = from; p; p = nodeState(p).parent) if (p === node) return true;
    return false;
  }

  protected moveNode(
    m: { id: string; newParentId?: string | null; index?: number },
    result: TreeTransactionResult,
  ): void {
    const node = this.nodes.get(String(m.id));
    if (!node) {
      result.rejected.push({ id: String(m.id), reason: 'notFound' });
      result.notFound.push(String(m.id));
      return;
    }
    const target = this.moveTarget(node, m.newParentId, result);
    if (!target) return;
    const parent = target.parent;
    const s = nodeState(node);
    const oldParent = s.parent;
    const from = s.parent ? nodeState(s.parent).children : this.roots;
    from.splice(from.indexOf(node), 1);
    if (s.parent) this.markDirty(s.parent);
    const to = parent ? nodeState(parent).children : this.roots;
    const at = Math.max(0, Math.min(m.index ?? to.length, to.length));
    to.splice(at, 0, node);
    s.parent = parent;
    this.markDirty(node);
    this.mirrorChildren(from, oldParent);
    this.mirrorChildren(to, parent);
    const row = s.row as Rec;
    if (this.mode() === 'flat' && row && typeof row === 'object')
      row[this.opt.parentIdField ?? 'parentId'] = parent
        ? parent.id
        : (this.opt.rootParentValue ?? null);
    result.moved.push(node);
    this.host.emit('row-moved', {
      id: node.id,
      newParentId: parent?.id ?? null,
      index: at,
    });
  }

  /** Keeps the source arrays in the order of the node lists (nested data). */
  protected mirrorChildren(
    list: TreeNode[],
    parent: TreeNode | undefined,
  ): void {
    if (this.mode() !== 'nested' || this.opt.getChildren) return;
    const rows = list.map((n) => nodeState(n).row);
    if (list === this.roots) {
      this.source.length = 0;
      this.source.push(...rows);
      return;
    }
    const owner = parent;
    const prow = owner ? (nodeState(owner).row as Rec) : undefined;
    if (prow && typeof prow === 'object') {
      prow[this.opt.childrenField ?? 'children'] = rows;
      nodeState(owner!).hasArray = true;
    }
  }

  protected finishTransaction(result: TreeTransactionResult): void {
    this.rev++;
    this.recalcCount++;
    this.host.emit('transaction-applied', {
      added: result.added.map((n) => n.id),
      updated: result.updated.map((n) => n.id),
      removed: result.removed.map((n) => n.id),
      moved: result.moved.map((n) => n.id),
      notFound: result.notFound,
    });
    if (result.added.length || result.removed.length || result.moved.length)
      this.host.emit('data-integrity-report', {
        orphans: [],
        cycles: [],
        duplicates: [],
      });
    this.touch();
  }
}
