import { TreeClipboard } from './tree-clipboard.js';
import { type TreeDropPosition, TreeDnd } from './tree-dnd.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { TreeGridSelectionApi } from './tree-grid-selection-api.js';

/** Public API for batches, history, clipboard, moves and paging. */
export abstract class TreeGridEditingApi extends TreeGridSelectionApi {
  getPendingChanges() {
    return this.edit.getPendingChanges();
  }

  saveBatch(): boolean {
    return this.editUi.saveBatch();
  }

  discardBatch(): boolean {
    return this.editUi.discardBatch();
  }

  get hasPendingChanges(): boolean {
    return this.edit.hasPendingChanges();
  }

  getValidationErrors() {
    return this.edit.getValidationErrors();
  }

  revalidateNode(id: string) {
    return this.edit.revalidateNode(id);
  }

  isDirty(): boolean {
    return this.edit.isDirty();
  }

  getDirtyNodes(): string[] {
    return this.edit.getDirtyNodes();
  }

  getChangeSet() {
    return this.edit.getChangeSet();
  }

  markClean(): void {
    this.edit.markClean();
  }

  undo(): boolean {
    return this.edit.undo();
  }

  redo(): boolean {
    return this.edit.redo();
  }

  canUndo(): boolean {
    return this.edit.canUndo();
  }

  canRedo(): boolean {
    return this.edit.canRedo();
  }

  beginTransaction(): void {
    this.edit.beginTransaction();
  }

  endTransaction(): void {
    this.edit.endTransaction();
  }

  clearHistory(): void {
    this.edit.clearHistory();
  }

  addChild(parentId: string, data?: Record<string, unknown>) {
    return this.edit.addChild(parentId, data);
  }

  addSibling(
    refId: string,
    position: 'before' | 'after' = 'after',
    data?: Record<string, unknown>,
  ) {
    return this.edit.addSibling(refId, position, data);
  }

  deleteNode(id: string): boolean | Promise<boolean> {
    return this.edit.deleteNode(id);
  }

  deleteNodes(ids: readonly string[]): boolean | Promise<boolean> {
    return this.edit.deleteNodes(ids);
  }

  retrySave(opId?: number): number {
    return this.edit.retrySave(opId);
  }

  rollbackNode(id: string): number {
    return this.edit.rollbackNode(id);
  }

  copySelection(options?: Parameters<TreeClipboard['copySelection']>[0]) {
    return this.clip.copySelection(options);
  }

  pasteNodes(
    payload: string,
    targetId: string | null,
    options?: Parameters<TreeClipboard['pasteNodes']>[2],
  ) {
    return this.clip.pasteNodes(payload, targetId, options);
  }

  pasteCells(
    text: string,
    startId: string,
    startColumn: string,
    options?: Parameters<TreeClipboard['pasteCells']>[3],
  ) {
    return this.clip.pasteCells(text, startId, startColumn, options);
  }

  // ----------------------------------------------------------- drag and drop API
  moveNodes(
    ids: readonly string[],
    targetId: string,
    position: TreeDropPosition,
    options?: Parameters<TreeDnd['moveNodes']>[3],
  ) {
    return this.dnd.moveNodes(ids, targetId, position, options);
  }

  canMoveNodes(
    ids: readonly string[],
    targetId: string,
    position: TreeDropPosition,
  ) {
    return this.dnd.canMoveNodes(ids, targetId, position);
  }

  undoMove(): boolean {
    return this.dnd.undoMove();
  }

  redoMove(): boolean {
    return this.dnd.redoMove();
  }

  batchMoves(fn: () => void | Promise<void>) {
    return this.dnd.batchMoves(fn);
  }

  getDropPosition(targetId: string, fraction: number) {
    return this.dnd.getDropPosition(targetId, fraction);
  }

  getNodeIndex(id: string): number {
    return this.dnd.getNodeIndex(id);
  }

  getNodeLevel(id: string): number {
    return this.dnd.getNodeLevel(id);
  }

  isDescendantOf(id: string, ancestorId: string): boolean {
    return this.dnd.isDescendantOf(id, ancestorId);
  }

  getDraggedNodes() {
    return this.dnd.getDraggedNodes();
  }

  cancelDrag(reason?: Parameters<TreeDnd['cancelDrag']>[0]): boolean {
    return this.dnd.cancelDrag(reason);
  }

  enterMoveMode(id: string): boolean {
    return this.dnd.enterMoveMode(id);
  }

  exitMoveMode(commit = false): boolean {
    return this.dnd.exitMoveMode(commit);
  }

  transferNodes(
    ids: readonly string[],
    other: WarTreeGrid,
    targetId: string,
    position: TreeDropPosition,
    options?: { effect?: 'move' | 'copy' },
  ) {
    return this.dnd.transferNodes(ids, other, targetId, position, options);
  }

  get pendingMoveCount(): number {
    return this.dnd.pendingMoves;
  }

  goToPage(page: number): void {
    this.page = Math.max(0, page);
    this.emit('page-changed', {
      page: this.page,
      pageSize: this.pageSize ?? 25,
    });
  }
}
