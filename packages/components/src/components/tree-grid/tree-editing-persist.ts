import type { TreeSaveOperation, TreeChange, TreeEditingProps } from './tree-editing-types.js';
import { nodeState } from './tree-model.js';
import { write } from './tree-editing-support.js';
import { TreeEditingValidation } from './tree-editing-validation.js';

/** Saving edits through the save callbacks, with retry and rollback. */
export abstract class TreeEditingPersist extends TreeEditingValidation {
  // ---------------------------------------------------------- persistence

  protected persist(
    type: TreeSaveOperation['type'],
    id: string,
    changes: TreeChange[] | undefined,
    rollback: () => void,
    reapply: () => void,
    data?: unknown,
  ): void {
    const fn =
      this.g.saveOperation ??
      (
        this.grid.dataSource as
          { save?: TreeEditingProps['saveOperation'] } | undefined
      )?.save;
    if (!fn || this.g.persistMode !== 'auto') return;
    const op: TreeSaveOperation = {
      opId: ++this.opSeq,
      type,
      id,
      parentId: this.parentId(id),
      ...(changes ? { changes } : {}),
      ...(data !== undefined ? { data } : {}),
    };
    this.ops.set(op.opId, {
      op,
      rollback,
      reapply,
      failed: false,
      rolledBack: false,
    });
    this.submit(op.opId, fn);
  }

  protected submit(
    opId: number,
    fn: NonNullable<TreeEditingProps['saveOperation']>,
  ): void {
    const rec = this.ops.get(opId);
    if (!rec) return;
    rec.failed = false;
    this.fire('save-start', { ...rec.op });
    fn(rec.op).then(
      (result) => {
        this.ops.delete(opId);
        const serverId = (result as { id?: unknown } | undefined)?.id;
        if (
          rec.op.type === 'add' &&
          (typeof serverId === 'string' || typeof serverId === 'number')
        )
          this.remapId(rec.op.id, String(serverId));
        this.fire('save-success', { ...rec.op, result });
      },
      (error: unknown) => {
        rec.failed = true;
        if (this.g.optimisticUpdates !== false && !rec.rolledBack) {
          rec.rollback();
          rec.rolledBack = true;
        }
        this.fire('save-error', { ...rec.op, error });
      },
    );
  }

  retrySave(opId?: number): number {
    const fn = this.g.saveOperation;
    let n = 0;
    for (const [id, rec] of this.ops)
      if (rec.failed && (opId === undefined || opId === id) && fn) {
        if (rec.rolledBack) {
          rec.reapply();
          rec.rolledBack = false;
        }
        this.submit(id, fn);
        n++;
      }
    return n;
  }

  rollbackNode(id: string): number {
    let n = 0;
    for (const [opId, rec] of this.ops)
      if (rec.op.id === id && rec.failed && !rec.rolledBack) {
        rec.rollback();
        this.ops.delete(opId);
        n++;
      }
    return n;
  }

  /** Replaces a temporary node id with the id the server assigned. */
  protected remapId(from: string, to: string): void {
    const node = this.node(from);
    if (!node || from === to) return;
    const model = this.grid.model;
    const idField = this.grid.idField ?? 'id';
    const s = nodeState(node);
    model.nodes.delete(from);
    s.id = to;
    model.nodes.set(to, node);
    if (model.expanded.delete(from)) model.expanded.add(to);
    if (node.row && typeof node.row === 'object') write(node.row, idField, to);
    const parentField = this.grid.parentIdField ?? 'parentId';
    if ((this.grid.dataMode ?? 'nested') === 'flat')
      for (const c of s.children) write(c.row, parentField, to);
    if (this.added.delete(from)) this.added.add(to);
    this.idMap.set(from, to);
    model.rev++;
    this.grid.requestUpdate();
  }
}
