/** Several changes kept as one entry of the history. */
import type { WorkflowValue } from '@warlockcode/warui-core/workflow-designer/types';
import { getSelected } from './selection-state.js';
import type { EditingController } from './editing-controller.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

export class Transactions {
  #depth = 0;
  #label = '';
  #start: WorkflowValue | undefined;
  #selection: readonly string[] = [];

  constructor(
    private readonly host: WarWorkflowDesigner,
    private readonly editing: EditingController,
  ) {}

  get isOpen(): boolean {
    return this.#depth > 0;
  }

  /** Nested calls join the outermost transaction, which names the entry. */
  begin(label: string): void {
    if (!this.#depth) {
      this.#label = label;
      this.#start = this.host.flow;
      this.#selection = getSelected(this.host);
      this.host.ui.inTransaction = true;
    }
    this.#depth += 1;
  }

  /** Runs `run` inside a transaction. */
  async wrap<T>(label: string, run: () => T | Promise<T>): Promise<T> {
    this.begin(label);
    try {
      const result = await run();
      this.commit();
      return result;
    } catch (error) {
      if (this.isOpen) this.rollback();
      throw error;
    }
  }

  commit(): void {
    if (!this.#depth)
      throw new Error('commitTransaction() needs beginTransaction() first');
    this.#depth -= 1;
    if (this.#depth) return;
    const [start, end] = [this.#start!, this.host.flow];
    this.#close();
    if (JSON.stringify(start) === JSON.stringify(end)) return;
    this.editing.record({
      label: this.#label,
      type: 'transaction',
      previous: start,
      next: end,
      selection: this.#selection,
    });
    this.editing.live.announce(this.#label);
    this.host.notify('transaction-commit', { label: this.#label });
  }

  /** Puts the flow back as it was before the outermost transaction. */
  rollback(): void {
    if (!this.#depth)
      throw new Error('rollbackTransaction() needs beginTransaction() first');
    const start = this.#start!;
    this.#depth = 0;
    this.editing.restore(start);
    this.#close();
    this.host.notify('transaction-rollback', { label: this.#label });
  }

  #close(): void {
    this.#start = undefined;
    this.host.ui.inTransaction = false;
  }
}
