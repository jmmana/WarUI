import { type TreeNode, nodeState } from './tree-model.js';
import { TreeEditingPersist } from './tree-editing-persist.js';

/** Adding rows, children and siblings. */
export abstract class TreeEditingAdd extends TreeEditingPersist {
  protected makeData(
    parent: TreeNode | undefined,
    data?: Record<string, unknown>,
  ) {
    const base = this.g.newNodeFactory
      ? this.g.newNodeFactory(parent)
      : {
          [this.idField()]: `new-${++this.counter}-${this.grid.model.nodes.size}`,
        };
    const row: Record<string, unknown> = { ...base, ...(data ?? {}) };
    if (row[this.idField()] === undefined)
      row[this.idField()] =
        `new-${++this.counter}-${this.grid.model.nodes.size}`;
    if ((this.grid.dataMode ?? 'nested') === 'flat')
      row[this.grid.parentIdField ?? 'parentId'] = parent?.id ?? null;
    return row;
  }

  /** Inserts a row under `parentId` at `index`; returns the new id. */
  insertRow(
    row: Record<string, unknown>,
    parentId: string | null,
    index: number | undefined,
  ): string | undefined {
    const tx = this.grid.applyTransaction({
      add: [row],
      parentId,
      ...(index !== undefined ? { addIndex: index } : {}),
    });
    return tx.added[0]?.id;
  }

  addNode(
    parent: TreeNode | undefined,
    index: number | undefined,
    data: Record<string, unknown> | undefined,
    action: 'addChild' | 'addSibling',
  ): TreeNode | undefined {
    const row = this.makeData(parent, data);
    const detail = {
      parentId: parent?.id ?? null,
      index,
      data: row,
      action,
    };
    if (!this.fire('before-node-add', detail, true)) return undefined;
    const pid = parent?.id ?? null;
    const id = this.insertRow(detail.data, pid, index);
    if (id === undefined) return undefined;
    const node = this.node(id)!;
    this.added.add(id);
    const at = this.siblings(pid).findIndex((n) => n.id === id);
    const snap = detail.data;
    this.recordAddHistory(id, snap, pid, at);
    this.persistAddedNode(id, snap, pid, at);
    this.notifyDirty();
    this.fire('node-add', {
      id,
      parentId: pid,
      index: at,
      data: snap,
      path: this.pathOf(id),
    });
    if (
      parent &&
      this.g.autoExpandOnAdd !== false &&
      !this.grid.isExpanded(parent.id)
    )
      void this.grid.toggleRow(parent.id);
    if (this.g.editOnAdd) void this.editNew(id);
    return node;
  }

  /** Records the undo and redo steps of an added node. */
  protected recordAddHistory(
    id: string,
    snap: Record<string, unknown>,
    pid: string | null,
    at: number,
  ) {
    this.push({
      undo: () => {
        this.grid.applyTransaction({ remove: [id] });
        this.added.delete(id);
        this.notifyDirty();
      },
      redo: () => {
        this.grid.applyTransaction({
          add: [snap],
          parentId: pid,
          addIndex: at,
        });
        this.added.add(id);
        this.notifyDirty();
      },
    });
  }


  /** Persists the added node and its rollback and retry steps. */
  protected persistAddedNode(
    id: string,
    snap: Record<string, unknown>,
    pid: string | null,
    at: number,
  ) {
    this.persist(
      'add',
      id,
      undefined,
      () => {
        this.grid.applyTransaction({ remove: [this.idMap.get(id) ?? id] });
        this.added.delete(id);
        this.notifyDirty();
      },
      () => {
        this.grid.applyTransaction({
          add: [snap],
          parentId: pid,
          addIndex: at,
        });
        this.added.add(id);
        this.notifyDirty();
      },
      snap,
    );
  }


  protected async editNew(id: string): Promise<void> {
    await this.grid.updateComplete;
    const col = this.firstEditable(id);
    if (col) this.ui?.startCell(id, col);
  }

  firstEditable(id: string): string | undefined {
    return this.grid.colsUi.cols
      .leaves()
      .map((l) => l.id)
      .find((c) => this.editable(id, c));
  }

  addChild(
    parentId: string,
    data?: Record<string, unknown>,
  ): TreeNode | undefined {
    const parent = this.node(parentId);
    if (!parent) return undefined;
    if (
      this.nodeReadOnly(parent) ||
      (this.g.canAddChild && !this.g.canAddChild(parent))
    ) {
      this.denied('addChild', parentId, 'canAddChild');
      return undefined;
    }
    const count = nodeState(parent).children.length;
    const first = this.g.childInsertPosition === 'first';
    return this.addNode(parent, first ? 0 : count, data, 'addChild');
  }

  addSibling(
    refId: string,
    position: 'before' | 'after' = 'after',
    data?: Record<string, unknown>,
  ): TreeNode | undefined {
    const ref = this.node(refId);
    if (!ref) return undefined;
    if (!ref.parent && this.g.allowRootInsert === false) {
      this.denied('addSibling', refId, 'allowRootInsert');
      return undefined;
    }
    if (this.g.canAddSibling && !this.g.canAddSibling(ref)) {
      this.denied('addSibling', refId, 'canAddSibling');
      return undefined;
    }
    const list = this.siblings(ref.parent?.id ?? null);
    const at = list.findIndex((n) => n.id === refId);
    return this.addNode(
      ref.parent,
      position === 'before' ? at : at + 1,
      data,
      'addSibling',
    );
  }
}
