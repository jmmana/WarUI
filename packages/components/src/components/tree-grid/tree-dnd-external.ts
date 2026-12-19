import type { TreeDropPosition } from './tree-dnd-types.js';
import type { TreeNode } from './tree-model.js';
import { TreeDndKeyboard } from './tree-dnd-keyboard.js';

/** Native drag events and externally dropped rows. */
export abstract class TreeDndExternal extends TreeDndKeyboard {
  // ------------------------------------------------- external and cross grid

  protected types(dt: DataTransfer | null): string[] {
    return dt ? [...(dt.types ?? [])] : [];
  }

  onDragOver(event: DragEvent): void {
    if (!this.g.externalDropEnabled) return;
    const accepted = this.g.acceptedDropTypes ?? [];
    if (!this.types(event.dataTransfer).some((t) => accepted.includes(t)))
      return;
    event.preventDefault();
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    if (!row) return;
    const rect = row.getBoundingClientRect();
    const f = rect.height ? (event.clientY - rect.top) / rect.height : 0.5;
    const pos = this.getDropPosition(row.dataset['key']!, f);
    this.over = { id: row.dataset['key']!, position: pos, valid: true };
    this.bump();
  }

  async onDrop(event: DragEvent): Promise<boolean> {
    if (!this.g.externalDropEnabled || !event.dataTransfer) return false;
    const accepted = this.g.acceptedDropTypes ?? [];
    if (!this.types(event.dataTransfer).some((t) => accepted.includes(t)))
      return false;
    event.preventDefault();
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    const over = this.over;
    this.over = undefined;
    const targetId = row?.dataset['key'] ?? over?.id ?? null;
    const position = over?.position ?? 'inside';
    await this.insertExternal(event.dataTransfer, targetId, position);
    return true;
  }

  async insertExternal(
    data: DataTransfer,
    targetId: string | null,
    position: TreeDropPosition,
  ): Promise<{ status: 'inserted' | 'cancelled' | 'rejected'; ids: string[] }> {
    const conv = this.g.externalDropConverter;
    if (!conv) return { status: 'rejected', ids: [] };
    const { parent, index } = this.externalPlacement(targetId, position);
    const rows = await this.externalRows(
      conv(data, { targetId, position }),
      parent,
      index,
      targetId,
      position,
    );
    if (!rows) return { status: 'rejected', ids: [] };
    const detail = {
      ids: [] as string[],
      targetId,
      position,
      source: 'external' as const,
      rows,
      crossGrid: false,
      setDestination() {},
      waitUntil() {},
    };
    if (!this.fire('before-node-move', detail, true)) {
      this.fire('node-move-cancelled', {
        targetId,
        position,
        source: 'external',
        reason: 'prevented',
      });
      return { status: 'cancelled', ids: [] };
    }
    const tx = this.grid.applyTransaction({
      add: rows,
      parentId: parent?.id ?? null,
      ...(index !== undefined ? { addIndex: index } : {}),
    });
    const ids = tx.added.map((n) => n.id);
    this.fire('external-nodes-inserted', {
      ids,
      targetId,
      position,
      source: 'external',
    });
    return { status: 'inserted', ids };
  }

  /** Parent and index where externally dropped rows are inserted. */
  protected externalPlacement(
    targetId: string | null,
    position: TreeDropPosition,
  ): { parent: TreeNode | undefined; index: number | undefined } {
    const target = targetId ? this.node(targetId) : undefined;
    if (!target) return { parent: undefined, index: undefined };
    if (position === 'inside') return { parent: target, index: undefined };
    return {
      parent: target.parent,
      index:
        this.siblings(target.parent).indexOf(target) +
        (position === 'after' ? 1 : 0),
    };
  }

  /** Resolves converted rows, showing a placeholder row while a promise loads. */
  protected async externalRows(
    out: unknown[] | Promise<unknown[]>,
    parent: TreeNode | undefined,
    index: number | undefined,
    targetId: string | null,
    position: TreeDropPosition,
  ): Promise<unknown[] | undefined> {
    if (!(out instanceof Promise)) return out;
    const idf = this.grid.idField ?? 'id';
    const placeholder = `placeholder-${Date.now()}`;
    this.grid.applyTransaction({
      add: [{ [idf]: placeholder, name: 'Loading…', placeholder: true }],
      parentId: parent?.id ?? null,
      ...(index !== undefined ? { addIndex: index } : {}),
    });
    try {
      const rows = await out;
      this.grid.applyTransaction({ remove: [placeholder] });
      return rows;
    } catch {
      this.grid.applyTransaction({ remove: [placeholder] });
      this.fire('external-insert-failed', { targetId, position });
      return undefined;
    }
  }

  onDragStart(event: DragEvent): void {
    if (!this.g.externalDragEnabled || !event.dataTransfer) return;
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    if (!row) return;
    const nodes = this.dedupe(this.startIds(row.dataset['key']!));
    this.externalNodes = nodes;
    const ser =
      this.g.dragDataSerializer ??
      ((ns: TreeNode[]) => ({
        'application/json': JSON.stringify(ns.map((n) => n.row)),
      }));
    for (const [mime, value] of Object.entries(ser(nodes)))
      event.dataTransfer.setData(mime, value);
    event.dataTransfer.effectAllowed = 'copyMove';
  }

  onDragEnd(event: DragEvent): void {
    if (!this.g.externalDragEnabled) return;
    const effect = (event.dataTransfer?.dropEffect ?? 'none') as string;
    const nodes = this.externalNodes;
    this.externalNodes = [];
    this.completeExternal(effect, nodes);
  }

  completeExternal(effect: string, nodes = this.externalNodes): boolean {
    this.fire('external-drop-completed', {
      effect,
      ids: nodes.map((n) => n.id),
    });
    if (effect !== 'move' || !this.g.removeOnExternalMove || !nodes.length)
      return false;
    if (
      !this.fire(
        'before-external-remove',
        { ids: nodes.map((n) => n.id) },
        true,
      )
    )
      return false;
    this.grid.applyTransaction({ remove: nodes.map((n) => n.id) });
    return true;
  }
}
