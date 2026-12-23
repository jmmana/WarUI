/** The commands of the designer: each one asks the application and is kept for undo. */
import * as model from '@warlockcode/warui-core/workflow-designer/model';
import type {
  WorkflowChangeReason,
  WorkflowDanglingEdgePolicy,
  WorkflowDeletionResult,
  WorkflowStep,
  WorkflowValue,
} from '@warlockcode/warui-core/workflow-designer/types';
import type { ReactiveController } from 'lit';
import { loadFeature } from '../../base/features.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { handleDeletion } from './deletion-commands.js';
import { createDesignerListeners } from './designer-events.js';
import { WorkflowHistory, type HistoryRecord } from './history.js';
import { Transactions } from './transactions.js';
import { getStepName } from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

export class EditingController implements ReactiveController {
  history: WorkflowHistory;
  clipboard: WorkflowValue | undefined;
  readonly live: LiveRegionController;
  readonly transactions: Transactions;
  #applied: unknown;
  #unbind: (() => void) | undefined;

  constructor(private readonly host: WarWorkflowDesigner) {
    this.live = new LiveRegionController(host);
    this.transactions = new Transactions(host, this);
    this.history = this.#createHistory();
  }

  #createHistory(): WorkflowHistory {
    return new WorkflowHistory(
      (value, reason) => {
        if (!this.host.apply(value, reason)) return false;
        this.#applied = value;
        return true;
      },
      () => {
        this.host.notify('history-change', this.history.depth);
        this.host.requestUpdate();
      },
    );
  }

  hostConnected(): void {
    this.#unbind ??= createDesignerListeners(this.host, this);
  }

  hostDisconnected(): void {
    if (this.transactions.isOpen) this.transactions.rollback();
    this.#unbind?.();
    this.#unbind = undefined;
  }

  /** A flow the application replaced has no history. */
  willUpdate(): void {
    if (this.#applied === undefined || this.host.value === this.#applied)
      return;
    if (JSON.stringify(this.host.value) === JSON.stringify(this.#applied))
      return;
    this.history = this.#createHistory();
    this.#applied = undefined;
  }

  /** Applies a change and records it; false when the application cancels it. */
  change(
    next: WorkflowValue,
    reason: WorkflowChangeReason,
    label = this.host.getText(`workflowEdit_${reason}`),
  ): boolean {
    const previous = this.host.flow;
    if (!this.host.apply(next, reason)) return false;
    this.#applied = next;
    // A transaction records once, when it ends.
    if (!this.transactions.isOpen)
      this.record({ label, type: reason, previous, next });
    return true;
  }

  /** Adds an entry for a change that has been applied. */
  record(record: HistoryRecord): void {
    this.history.push(record);
  }

  /** Puts a flow back without asking: a rollback cannot be refused. */
  restore(value: WorkflowValue): void {
    this.#applied = value;
    this.host.value = value;
    this.host.notify('value-change', { value });
  }

  /** Goes to an earlier or later flow; throws when canceled, so history stays. */
  #applyRestore(value: WorkflowValue, reason: WorkflowChangeReason): void {
    if (!this.host.apply(value, reason)) throw new Error('canceled');
    this.#applied = value;
  }

  say(key: string, values?: Record<string, string | number>): void {
    this.tell(this.host.getText(key, values));
  }

  #getName(id: string): string {
    const step = this.host.flow.steps.find((item) => item.id === id);
    return step ? getStepName(step, this.host.types, this.host.getText) : id;
  }

  add(typeId: string, place?: model.WorkflowPlace): string | undefined {
    const type = this.host.types.get(typeId);
    if (!type) return undefined;
    const value = this.host.flow;
    const step = model.createStep(value, type);
    if (!this.change(model.addStep(value, this.host.types, step, place), 'add'))
      return undefined;
    this.say('workflowAdded', { name: this.#getName(step.id) });
    return step.id;
  }

  /** Adds a step where the selection is, then selects it. */
  addAtSelection(typeId: string): void {
    const { selectedIds } = this.host;
    const { selectedConnection } = this.host.ui;
    const place = selectedConnection
      ? { connection: selectedConnection }
      : { after: selectedIds.at(-1) };
    const id = this.add(typeId, place);
    if (!id) return;
    this.host.select([id]);
    void this.host.reveal(id);
  }

  async startLabelEdit(id: string): Promise<void> {
    if (this.host.isLocked || !(await loadFeature(this.host, 'labels'))) return;
    if (!this.host.flow.steps.some((step) => step.id === id)) return;
    this.host.ui.editing = id;
    this.host.notify('label-edit-start', { id });
  }

  cancelLabelEdit(): void {
    const id = this.host.ui.editing;
    if (id === null) return;
    this.host.ui.editing = null;
    this.host.notify('label-edit-cancel', { id });
  }

  /** Announces a change, unless a transaction speaks for it when it ends. */
  tell(text: string): void {
    if (!this.transactions.isOpen) this.live.announce(text);
  }

  remove(
    ids: readonly string[],
    policy?: WorkflowDanglingEdgePolicy,
  ): Promise<WorkflowDeletionResult> {
    return handleDeletion(this, this.host, ids, policy);
  }

  removeSelection(): Promise<WorkflowDeletionResult> {
    const connection = this.host.ui.selectedConnection;
    return this.remove(connection ? [connection] : this.host.selectedIds);
  }

  /** Copies the selection, then deletes it as one entry. */
  async cut(): Promise<void> {
    const ids = [...this.host.selectedIds];
    if (!ids.length) return;
    this.copy();
    const result = await handleDeletion(this, this.host, ids, undefined, 'cut');
    if (result.nodeIds.length) this.host.notify('cut', { ids: result.nodeIds });
  }

  update(id: string, patch: Partial<Omit<WorkflowStep, 'id' | 'type'>>): void {
    this.change(model.updateStep(this.host.flow, id, patch), 'update');
  }

  setProperty(id: string, key: string, value: unknown): void {
    const step = this.host.flow.steps.find((item) => item.id === id);
    if (step)
      this.update(id, { properties: { ...step.properties, [key]: value } });
  }

  connect(from: string, to: string, output?: string): boolean {
    const value = this.host.flow;
    const source = value.steps.find((step) => step.id === from);
    // Without an output, take the first free one.
    const free = source && model.getFreeOutput(value, this.host.types, source);
    const next = model.connectSteps(
      value,
      this.host.types,
      from,
      to,
      output ?? free,
    );
    if (!next) {
      this.say('workflowNotAllowed');
      return false;
    }
    if (!this.change(next, 'connect')) return false;
    this.say('workflowConnected', { name: this.#getName(to) });
    return true;
  }

  disconnect(connectionId: string): void {
    this.change(model.disconnect(this.host.flow, connectionId), 'disconnect');
  }

  #handleOpenTransaction(name: string): void {
    if (this.transactions.isOpen)
      throw new Error(`${name}() is not possible during a transaction`);
  }

  /** Takes back or repeats an entry, and says which. */
  #applyStep(direction: 'undo' | 'redo'): void {
    this.#handleOpenTransaction(direction);
    const entry = this.history[direction]();
    if (!entry) return;
    const { history } = this.host.options;
    const label =
      this.history.getEntry(entry.id, history?.describe)?.label ?? entry.label;
    this.say(direction === 'undo' ? 'workflowUndid' : 'workflowRedid', {
      name: label,
    });
  }

  undo(): void {
    this.#applyStep('undo');
  }

  redo(): void {
    this.#applyStep('redo');
  }

  copy(): void {
    const copied = model.copySteps(this.host.flow, this.host.selectedIds);
    if (copied.steps.length) this.clipboard = structuredClone(copied);
    this.host.requestUpdate();
  }

  paste(): void {
    if (!this.clipboard) return;
    const { value, ids } = model.pasteSteps(this.host.flow, this.clipboard);
    if (this.change(value, 'paste')) this.host.select(ids);
  }
}
