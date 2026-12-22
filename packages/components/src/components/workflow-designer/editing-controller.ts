/** The commands of the designer: each one asks the application and is kept for undo. */
import { DiagramHistory } from '@warlockcode/warui-core/diagram/history';
import * as model from '@warlockcode/warui-core/workflow-designer/model';
import type {
  WorkflowChangeReason,
  WorkflowStep,
  WorkflowValue,
} from '@warlockcode/warui-core/workflow-designer/types';
import type { ReactiveController } from 'lit';
import { LiveRegionController } from '../../controllers/live-region.js';
import { createDesignerListeners } from './designer-events.js';
import { getStepName } from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

export class EditingController implements ReactiveController {
  history = new DiagramHistory({ limit: 100 });
  clipboard: WorkflowValue | undefined;
  readonly live: LiveRegionController;
  #applied: unknown;
  #unbind: (() => void) | undefined;

  constructor(private readonly host: WarWorkflowDesigner) {
    this.live = new LiveRegionController(host);
  }

  hostConnected(): void {
    this.#unbind ??= createDesignerListeners(this.host, this);
  }

  hostDisconnected(): void {
    this.#unbind?.();
    this.#unbind = undefined;
  }

  /** A flow the application replaced has no history. */
  willUpdate(): void {
    if (this.#applied === undefined || this.host.value === this.#applied)
      return;
    if (JSON.stringify(this.host.value) === JSON.stringify(this.#applied))
      return;
    this.history = new DiagramHistory({ limit: 100 });
    this.#applied = undefined;
  }

  /** Applies a change and records it; false when the application cancels it. */
  change(next: WorkflowValue, reason: WorkflowChangeReason): boolean {
    const previous = this.host.flow;
    if (!this.host.apply(next, reason)) return false;
    this.#applied = next;
    let isFirst = true;
    this.history.execute({
      label: reason,
      execute: () => {
        // The first run has been applied already; a redo asks again.
        if (!isFirst) this.#applyRestore(next, 'redo');
        isFirst = false;
      },
      undo: () => this.#applyRestore(previous, 'undo'),
    });
    return true;
  }

  /** Goes to an earlier or later flow; throws when canceled, so history stays. */
  #applyRestore(value: WorkflowValue, reason: WorkflowChangeReason): void {
    if (!this.host.apply(value, reason)) throw new Error('canceled');
    this.#applied = value;
  }

  say(key: string, values?: Record<string, string | number>): void {
    this.live.announce(this.host.getText(key, values));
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

  remove(ids: readonly string[]): void {
    if (
      !ids.length ||
      !this.change(model.removeSteps(this.host.flow, ids), 'remove')
    )
      return;
    this.host.select(this.host.selectedIds.filter((id) => !ids.includes(id)));
    this.say('workflowRemoved');
  }

  removeSelection(): void {
    const connection = this.host.ui.selectedConnection;
    if (!connection) return this.remove(this.host.selectedIds);
    this.disconnect(connection);
    this.host.select([]);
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

  undo(): void {
    if (this.history.canUndo) this.history.undo();
    this.host.requestUpdate();
  }

  redo(): void {
    if (this.history.canRedo) this.history.redo();
    this.host.requestUpdate();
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
