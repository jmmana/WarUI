/** Deletion, label editing and transactions: the commands added on the base. */
import type {
  WorkflowAlignment,
  WorkflowDanglingEdgePolicy,
  WorkflowDirection,
  WorkflowDeletionResult,
  WorkflowHistoryEntry,
  WorkflowPoint,
} from '@warlockcode/warui-core/workflow-designer/types';
import { getFeatureController } from '../../base/features.js';
import type { EditingController } from './features/editing.js';
import { WorkflowDesignerBase } from './designer-base.js';
import { getSelected } from './selection-state.js';
import type { SelectOptions } from './selection-controller.js';

export class WorkflowDesignerCommands extends WorkflowDesignerBase {
  /** Deletes steps and connections; `policy` replaces the configured one. */
  async deleteElements(
    ids: readonly string[],
    { policy }: { policy?: WorkflowDanglingEdgePolicy } = {},
  ): Promise<WorkflowDeletionResult | undefined> {
    return (await this.getEditing())?.remove(ids, policy);
  }

  /** Deletes the selected steps or connection. */
  async deleteSelection(): Promise<WorkflowDeletionResult | undefined> {
    return (await this.getEditing())?.removeSelection();
  }

  /** Copies the selected steps, then deletes them. */
  async cut(): Promise<void> {
    await (await this.getEditing())?.cut();
  }

  /** Opens the label editor of a step. */
  async startLabelEdit(id: string): Promise<void> {
    await (await this.getEditing())?.startLabelEdit(id);
  }

  /** Closes the label editor and discards its text. */
  cancelLabelEdit(): void {
    void this.getEditing().then((editing) => editing?.cancelLabelEdit());
  }

  /** Starts a set of changes that become one history entry. */
  async beginTransaction(label: string): Promise<void> {
    (await this.getEditing())?.transactions.begin(label);
  }

  /** Records the open transaction. */
  async commitTransaction(): Promise<void> {
    (await this.getEditing())?.transactions.commit();
  }

  /** Puts the flow back as it was when the transaction began. */
  async rollbackTransaction(): Promise<void> {
    (await this.getEditing())?.transactions.rollback();
  }

  /** Runs `run` as one history entry; a throw undoes all of it. */
  async transaction<T>(label: string, run: () => T | Promise<T>): Promise<T> {
    const editing = await this.getEditing();
    return editing ? editing.transactions.wrap(label, run) : run();
  }

  /** The undo entries, oldest first, then the redo entries. */
  getHistory(): readonly WorkflowHistoryEntry[] {
    const editing = getFeatureController<EditingController>(this, 'editing');
    return editing?.history.getEntries(this.options.history?.describe) ?? [];
  }

  getHistoryEntry(id: string): WorkflowHistoryEntry | undefined {
    const editing = getFeatureController<EditingController>(this, 'editing');
    return editing?.history.getEntry(id, this.options.history?.describe);
  }

  /** The selected steps, then the selected connections. */
  getSelection(): string[] {
    return getSelected(this);
  }

  isSelected(id: string): boolean {
    return getSelected(this).includes(id);
  }

  /** Selects steps and connections by id, in place of the selection or added to it. */
  async select(
    ids: string | readonly string[],
    options?: SelectOptions,
  ): Promise<void> {
    await (await this.getSelector())?.select([ids].flat(), options);
  }

  async deselect(ids: string | readonly string[]): Promise<void> {
    (await this.getSelector())?.deselect([ids].flat());
  }

  async addToSelection(ids: string | readonly string[]): Promise<void> {
    (await this.getSelector())?.add([ids].flat());
  }

  async toggleSelection(ids: string | readonly string[]): Promise<void> {
    (await this.getSelector())?.toggle([ids].flat());
  }

  async clearSelection(): Promise<void> {
    await this.updateComplete;
    this.choose([], 'api');
  }

  /** Selects everything in `options.selectAllScope` that may be selected. */
  async selectAll(): Promise<void> {
    (await this.getSelector())?.selectAll();
  }

  async invertSelection(): Promise<void> {
    (await this.getSelector())?.invert();
  }

  async scrollToSelection(): Promise<void> {
    const [first] = this.selectedIds;
    if (first !== undefined) await this.reveal(first);
  }

  canUndo(): boolean {
    const editing = getFeatureController<EditingController>(this, 'editing');
    return editing?.canUndo ?? false;
  }

  canRedo(): boolean {
    const editing = getFeatureController<EditingController>(this, 'editing');
    return editing?.canRedo ?? false;
  }

  /** Puts a step somewhere else on the canvas. */
  async moveStep(id: string, position: WorkflowPoint): Promise<void> {
    (await this.getEditing())?.move(id, position);
  }

  /** Moves the selected steps by a distance, as one edit. */
  async moveSelection(by: WorkflowPoint): Promise<void> {
    (await this.getEditing())?.moveSelection(by);
  }

  /** Moves the selected steps a small step, or a large one. */
  async nudge(
    direction: WorkflowDirection,
    { large }: { large?: boolean } = {},
  ): Promise<void> {
    (await this.getEditing())?.nudge(direction, large);
  }

  /** Aligns the selected steps to `options.alignReference`. */
  async align(to: WorkflowAlignment): Promise<void> {
    (await this.getEditing())?.align(to);
  }

  /** Spreads three or more selected steps, by their middles or their gaps. */
  async distribute(
    direction: 'horizontal' | 'vertical',
    { by }: { by?: 'center' | 'gap' } = {},
  ): Promise<void> {
    (await this.getEditing())?.distribute(direction, by);
  }

  /** Locks steps, the selected ones by default. */
  async lock(ids?: string | readonly string[]): Promise<void> {
    (await this.getEditing())?.lock(
      true,
      ids === undefined ? undefined : [ids].flat(),
    );
  }

  async unlock(ids?: string | readonly string[]): Promise<void> {
    (await this.getEditing())?.lock(
      false,
      ids === undefined ? undefined : [ids].flat(),
    );
  }

  async bringToFront(ids?: readonly string[]): Promise<void> {
    (await this.getEditing())?.order('front', ids);
  }

  async sendToBack(ids?: readonly string[]): Promise<void> {
    (await this.getEditing())?.order('back', ids);
  }

  /** Goes over the next step that overlaps. */
  async bringForward(ids?: readonly string[]): Promise<void> {
    (await this.getEditing())?.order('forward', ids);
  }

  async sendBackward(ids?: readonly string[]): Promise<void> {
    (await this.getEditing())?.order('backward', ids);
  }

  /** Adds a bend point to a connection, at `index` or as the last one. */
  async addWaypoint(
    connectionId: string,
    point: WorkflowPoint,
    index?: number,
  ): Promise<void> {
    (await this.getEditing())?.addWaypoint(connectionId, point, index);
  }

  async removeWaypoint(connectionId: string, index: number): Promise<void> {
    (await this.getEditing())?.removeWaypoint(connectionId, index);
  }

  /** Drops the drag or resize in progress; false when there is none. */
  async cancelManipulation(): Promise<boolean> {
    return (await this.getEditing())?.cancelManipulation() ?? false;
  }

  isInTransaction(): boolean {
    return this.ui.inTransaction;
  }
}
