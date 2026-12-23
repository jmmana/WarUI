import type { WarStepperProblem, WarStepperState } from './stepper-types.js';
import type { WarStepperStatus } from './stepper-model.js';
import { getStepperHost } from './stepper-host.js';
import { WarStepperBaseHydration } from './stepper-base-hydration.js';

/** Audit, state, events, text and summary of the stepper. */
export abstract class WarStepperBaseReporting extends WarStepperBaseHydration {
  /** Mistakes in the steps, as data. */
  audit(): WarStepperProblem[] {
    const host = getStepperHost(this);
    const problems: WarStepperProblem[] = [];
    if (!host.items.length)
      problems.push({ type: 'empty', message: 'There are no steps.' });
    if (!this.label)
      problems.push({
        type: 'missing-name',
        message: 'Set label so the stepper has a name.',
      });
    const seen = new Set<string>();
    for (const item of host.items) {
      if (seen.has(item.id))
        problems.push({
          type: 'duplicate-id',
          message: `Two steps use the id ${item.id}.`,
        });
      seen.add(item.id);
      if (!item.label)
        problems.push({
          type: 'missing-label',
          message: `Step ${item.id} has no label.`,
        });
    }
    return problems;
  }
  getState(): WarStepperState {
    const host = getStepperHost(this);
    return {
      active: this.activeStep,
      id: host.current?.id ?? '',
      count: host.items.length,
      statuses: host.items.map((_, i) => this.statusOf(i)),
      completed: [...host.completedIds],
      skipped: [...host.skippedIds],
      visited: [...host.visitedIds],
      pending: host.busy,
      finished: host.done,
    };
  }
  /** `on('step-change', fn)`; returns the function that stops it. */
  on(
    type: string,
    listener: (event: CustomEvent) => void,
    options?: AddEventListenerOptions,
  ): () => void {
    const handler = listener as EventListener;
    this.addEventListener(`war-${type}`, handler, options);
    return () => this.removeEventListener(`war-${type}`, handler);
  }
  once(type: string, listener: (event: CustomEvent) => void): () => void {
    return this.on(type, listener, { once: true });
  }
  private name(index: number): string {
    const host = getStepperHost(this);
    return (
      host.items[index]?.label ??
      this.text('stepperStep', { index: this.format(index + 1) })
    );
  }
  private statusText(status: WarStepperStatus): string {
    return (
      this.statuses?.[status]?.label ??
      this.text(`stepper${status.charAt(0).toUpperCase()}${status.slice(1)}`)
    );
  }
  asText(): string[] {
    const host = getStepperHost(this);
    return host.items.map(
      (_, i) =>
        `${this.format(i + 1)}. ${this.name(i)}: ${this.statusText(this.statusOf(i))}`,
    );
  }
  /** How many steps are in each status. */
  getSummary(): string {
    const host = getStepperHost(this);
    return this.text('stepperSummary', {
      done: this.format(
        host.items.filter((item) => host.completedIds.has(item.id)).length,
      ),
      count: this.format(host.items.length),
      errors: this.format(
        host.items.filter((_, i) => this.statusOf(i) === 'error').length,
      ),
    });
  }
}
