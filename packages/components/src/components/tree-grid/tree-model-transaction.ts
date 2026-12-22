import type {
  TreeTransactionResult,
  TreeTransaction,
} from './tree-model-types.js';
import { nodeState, TreeNode } from './tree-node.js';
import { read, treeStr } from './tree-model-support.js';
import { TreeModelReading } from './tree-model-reading.js';

/** Transactions that add, update and remove rows, sync and async. */
export abstract class TreeModelTransaction extends TreeModelReading {
  protected abstract pathOf(row: unknown): string[];
  protected abstract writeBackAdd(
    node: TreeNode,
    parent: TreeNode | undefined,
  ): void;
  protected abstract removeNode(
    node: TreeNode,
    result: TreeTransactionResult,
  ): void;
  protected abstract moveNode(
    m: { id: string; newParentId?: string | null; index?: number },
    result: TreeTransactionResult,
  ): void;
  protected abstract finishTransaction(result: TreeTransactionResult): void;

  // ------------------------------------------------------------ transactions

  /** Replaces the row of an existing node, or records it as not found. */
  protected updateRow(
    row: unknown,
    id: string,
    result: TreeTransactionResult,
  ): void {
    const node = this.nodes.get(id);
    if (!node) {
      result.notFound.push(id);
      return;
    }
    const s = nodeState(node);
    const previous = s.row;
    s.row = row;
    s.version++;
    this.markDirty(node);
    result.updated.push(node);
    this.host.emit('row-data-changed', { id, row, previous });
  }

  /** Parent node an added row belongs to, from the transaction or its data. */
  protected parentForAdd(
    tx: TreeTransaction,
    row: unknown,
  ): TreeNode | undefined {
    const o = this.opt;
    const mode = this.mode();
    let parent: TreeNode | undefined;
    if (tx.parentId !== undefined && tx.parentId !== null)
      parent = this.nodes.get(String(tx.parentId));
    else if (mode === 'flat') {
      const p = read(row, o.parentIdField ?? 'parentId');
      if (p !== null && p !== undefined) parent = this.nodes.get(treeStr(p));
    } else if (mode === 'path') {
      const segs = this.pathOf(row);
      for (let k = segs.length - 1; k > 0 && !parent; k--)
        parent = this.nodes.get(
          `path:${segs.slice(0, k).join(o.pathSeparator ?? '/')}`,
        );
    }
    return parent;
  }

  /** Adds one row of a transaction under its parent at the requested index. */
  protected addRow(
    tx: TreeTransaction,
    row: unknown,
    i: number,
    result: TreeTransactionResult,
  ): void {
    const parent = this.parentForAdd(tx, row);
    const base = this.keyOf(row, parent, `row:${this.nodes.size + i}`);
    const id = this.nodes.has(base) ? `${base}~2` : base;
    if (this.nodes.has(base)) {
      this.host.emit('duplicate-row-id', {
        id: base,
        rows: [this.nodes.get(base)!.row, row],
      });
      this.host.warn(`duplicate row id "${base}".`);
    }
    const node = new TreeNode(id, row);
    this.nodes.set(id, node);
    const siblings = parent ? nodeState(parent).children : this.roots;
    nodeState(node).parent = parent;
    const at =
      tx.addIndex === undefined
        ? siblings.length
        : Math.min(tx.addIndex + i, siblings.length);
    siblings.splice(at, 0, node);
    this.writeBackAdd(node, parent);
    this.markDirty(node);
    result.added.push(node);
  }

  applyTransaction(tx: TreeTransaction): TreeTransactionResult {
    const result: TreeTransactionResult = {
      added: [],
      updated: [],
      removed: [],
      moved: [],
      notFound: [],
      rejected: [],
    };
    const idOf = (row: unknown): string =>
      typeof row === 'string' || typeof row === 'number'
        ? String(row)
        : this.keyOf(row, undefined, '');
    for (const entry of tx.remove ?? []) {
      const id = idOf(entry);
      const node = this.nodes.get(id);
      if (!node) {
        result.notFound.push(id);
        continue;
      }
      this.removeNode(node, result);
    }
    for (const row of tx.update ?? []) this.updateRow(row, idOf(row), result);
    (tx.add ?? []).forEach((row, i) => this.addRow(tx, row, i, result));
    for (const m of tx.move ?? []) this.moveNode(m, result);
    this.finishTransaction(result);
    return result;
  }

  applyTransactionAsync(tx: TreeTransaction): Promise<TreeTransactionResult> {
    return new Promise((resolve, reject) => {
      this.asyncQueue.push({ tx, resolve, reject });
      if (this.asyncTimer === undefined)
        this.asyncTimer = setTimeout(
          () => this.flushAsyncTransactions(),
          this.waitMs(),
        );
    });
  }

  protected waitMs(): number {
    const alias = (this.opt as { asyncTransactionWaitMs?: number | 'frame' })
      .asyncTransactionWaitMs;
    if (alias === 'frame') return 16;
    return (
      this.opt.asyncTransactionWaitMillis ??
      (typeof alias === 'number' ? alias : 50)
    );
  }

  flushAsyncTransactions(): void {
    clearTimeout(this.asyncTimer);
    this.asyncTimer = undefined;
    const queue = this.asyncQueue.splice(0);
    if (!queue.length) return;
    // Updates to one id inside a batch merge: the last write wins.
    const last = new Map<string, unknown>();
    for (const { tx } of queue)
      for (const row of tx.update ?? [])
        last.set(this.keyOf(row, undefined, ''), row);
    const seen = new Set<string>();
    const before = this.recalcCount;
    const results: TreeTransactionResult[] = [];
    const saved = this.host.changed.bind(this.host);
    for (const { tx } of queue) {
      const update = (tx.update ?? []).filter((row) => {
        const id = this.keyOf(row, undefined, '');
        if (last.get(id) !== row || seen.has(id)) return false;
        seen.add(id);
        return true;
      });
      results.push(this.applyTransaction({ ...tx, update }));
    }
    this.recalcCount = before + 1;
    void saved;
    queue.forEach((q, i) => q.resolve(results[i]!));
    this.host.emit('async-transactions-flushed', { count: queue.length });
  }
}
