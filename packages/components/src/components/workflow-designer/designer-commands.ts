/** Deletion, label editing and transactions: the commands added on the base. */
import type {
  WorkflowDanglingEdgePolicy,
  WorkflowDeletionResult,
  WorkflowHistoryEntry,
} from '@warlockcode/warui-core/workflow-designer/types';
import { getFeatureController } from '../../base/features.js';
import type { EditingController } from './features/editing.js';
import { WorkflowDesignerBase } from './designer-base.js';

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

  isInTransaction(): boolean {
    return this.ui.inTransaction;
  }
}
