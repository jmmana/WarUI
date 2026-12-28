/** The commands of the designer: each one asks the application and is kept for undo. */
import { getSelected } from './selection-state.js';
import * as model from '@warlockcode/warui-core/workflow-designer/model';
import type {
  WorkflowAlignment,
  WorkflowChangeReason,
  WorkflowDanglingEdgePolicy,
  WorkflowDeletionResult,
  WorkflowDirection,
  WorkflowPoint,
  WorkflowStep,
  WorkflowValue,
  WorkflowZOrder,
} from '@warlockcode/warui-core/workflow-designer/types';
import type { ReactiveController } from 'lit';
import { LiveRegionController } from '../../controllers/live-region.js';
import { applyAlign, applyDistribute } from './arrange-commands.js';
import {
  applyNewWaypoint,
  applyRemovedWaypoint,
  applyShift,
  getNudge,
} from './edge-commands.js';
import { renderDrawnHandles } from './edge-handles.js';
import { handleCopy, handlePaste } from './clipboard-commands.js';
import { applyHistoryStep } from './history-commands.js';
import { applyConnect } from './connect-commands.js';
import { handleLabelCancel, handleLabelOpen } from './label-commands.js';
import { applyLock } from './lock-commands.js';
import { applyOrder } from './order-commands.js';
import { applyNudge, applyOffset, applyPlaces } from './move-commands.js';
import { handleCancel, isGestureStale } from './gesture.js';
import { handleDeletion } from './deletion-commands.js';
import { createDesignerListeners } from './designer-events.js';
import { WorkflowHistory, type HistoryRecord } from './history.js';
import { Transactions } from './transactions.js';
import { getStepName } from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

export class EditingController implements ReactiveController {
  history: WorkflowHistory;
  clipboard: WorkflowValue | undefined;
  /** How many times the clipboard has been pasted. */
  pasteCount = 0;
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

  hostUpdated(): void {
    void renderDrawnHandles(this.host);
  }

  hostDisconnected(): void {
    if (this.transactions.isOpen) this.transactions.rollback();
    this.#unbind?.();
    this.#unbind = undefined;
  }

  /** A flow the application replaced has no history. */
  willUpdate(): void {
    if (isGestureStale(this.host) && handleCancel(this.host, 'external')) {
      this.host.ui.notice = this.host.getText('workflowCancelledExternal');
      this.live.announce(this.host.ui.notice);
    }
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
    mergeKey?: string,
  ): boolean {
    const previous = this.host.flow;
    const selection = getSelected(this.host);
    if (!this.host.apply(next, reason)) return false;
    this.#applied = next;
    // A transaction records once, when it ends.
    if (this.isRecording && !this.transactions.isOpen)
      this.record({
        label,
        type: reason,
        previous,
        next,
        mergeKey,
        selection,
      });
    // Edits that are not recorded make the earlier entries meaningless.
    if (!this.isRecording) this.history = this.#createHistory();
    return true;
  }

  get isRecording(): boolean {
    return this.host.options.history?.enabled !== false;
  }

  get canUndo(): boolean {
    return this.isRecording && this.history.canUndo;
  }

  get canRedo(): boolean {
    return this.isRecording && this.history.canRedo;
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
    this.host.choose([id]);
    void this.host.reveal(id);
  }

  startLabelEdit(id: string): Promise<void> {
    return handleLabelOpen(this.host, id);
  }

  cancelLabelEdit(): void {
    handleLabelCancel(this.host);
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
    return this.remove(getSelected(this.host));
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
    return applyConnect(this, this.host, from, to, output);
  }

  disconnect(connectionId: string): void {
    this.change(model.disconnect(this.host.flow, connectionId), 'disconnect');
  }

  undo(): void {
    applyHistoryStep(this, this.host, 'undo');
  }

  redo(): void {
    applyHistoryStep(this, this.host, 'redo');
  }

  move(id: string, position: WorkflowPoint): void {
    applyPlaces(this, this.host, new Map([[id, position]]));
  }

  moveSelection(by: WorkflowPoint): void {
    if (!this.host.selectedIds.length) applyShift(this, this.host, by);
    else applyOffset(this, this.host, this.host.selectedIds, by);
  }

  nudge(direction: WorkflowDirection, large?: boolean): void {
    if (this.host.selectedIds.length)
      applyNudge(this, this.host, direction, large);
    else applyShift(this, this.host, getNudge(this.host, direction, large));
  }

  align(to: WorkflowAlignment): void {
    applyAlign(this, this.host, to);
  }

  distribute(
    direction: 'horizontal' | 'vertical',
    by?: 'center' | 'gap',
  ): void {
    applyDistribute(this, this.host, direction, by);
  }

  order(command: WorkflowZOrder, ids?: readonly string[]): void {
    applyOrder(this, this.host, command, ids);
  }

  addWaypoint(id: string, point: WorkflowPoint, index?: number): boolean {
    return applyNewWaypoint(this, this.host, id, point, index);
  }

  removeWaypoint(id: string, index: number): boolean {
    return applyRemovedWaypoint(this, this.host, id, index);
  }

  cancelManipulation(): boolean {
    return handleCancel(this.host, 'api');
  }

  lock(isLocked: boolean, ids?: readonly string[]): void {
    applyLock(this, this.host, isLocked, ids);
  }

  copy(): void {
    handleCopy(this, this.host);
  }

  paste(): void {
    handlePaste(this, this.host);
  }
}
