import type { Item } from './stepper-types.js';
import type { WarStepperStatus, WarStepperContext } from './stepper-model.js';
import { getStepperHost } from './stepper-host.js';
import { WarStepperBaseState } from './stepper-base-state.js';

/** Collecting steps, statuses and step panels of the stepper. */
export abstract class WarStepperBaseItems extends WarStepperBaseState {
  // ------------------------------------------------------------ model

  private collect(): void {
    const host = getStepperHost(this);
    let source: Item[];
    if (this.steps.length) {
      const steps = this.adapt(this.steps, this.steps);
      source = steps.map((step, i) => ({
        ...step,
        id: step.id ?? `step-${i + 1}`,
        element: null,
      }));
    } else {
      source = Array.from(this.children)
        .filter(
          (child): child is HTMLElement =>
            child instanceof HTMLElement &&
            (!child.slot || child.slot.startsWith('panel-')),
        )
        .map((element, i) => {
          const d = element.dataset;
          const id = d.id ?? (element.id || `step-${i + 1}`);
          const slot = `panel-${id}`;
          if (element.slot !== slot) element.slot = slot;
          return {
            id,
            element,
            label: d.label,
            sublabel: d.sublabel,
            description: d.description,
            icon: d.icon,
            optional: d.optional !== undefined,
            disabled: d.disabled !== undefined,
            hidden: Boolean(element.hidden),
          };
        });
    }
    host.items = source
      .map((step) => ({ ...step, ...host.patches.get(step.id) }))
      .filter((step) => !step.hidden && (!step.when || step.when(host.data)));
  }
  private get current(): Item | undefined {
    const host = getStepperHost(this);
    return host.items[this.activeStep];
  }
  private indexOf(target: number | string): number {
    const host = getStepperHost(this);
    if (typeof target === 'number') return target;
    return host.items.findIndex(
      (item) => item.id === target || item.slug === target,
    );
  }
  /** The status shown for a step. */
  statusOf(target: number | string): WarStepperStatus {
    const host = getStepperHost(this);
    const index = this.indexOf(target);
    const item = host.items[index];
    if (!item) return 'pending';
    if (item.loading || (host.busy && index === this.activeStep))
      return 'loading';
    const result = host.results.get(item.id);
    if (item.error || (result && !result.ok)) return 'error';
    if (item.status) return item.status;
    if (item.disabled) return 'disabled';
    if (index === this.activeStep && !host.done) return 'active';
    if (item.warning || result?.warnings.length) return 'warning';
    if (item.completed || host.completedIds.has(item.id)) return 'completed';
    if (host.skippedIds.has(item.id)) return 'skipped';
    return 'pending';
  }
  /** Whether a header can be chosen now. */
  canGoTo(target: number | string): boolean {
    const host = getStepperHost(this);
    const index = this.indexOf(target);
    const item = host.items[index];
    if (!item || item.disabled) return false;
    if (!this.linear || index <= this.activeStep) return true;
    return host.items
      .slice(0, index)
      .every(
        (step) =>
          step.optional ||
          step.disabled ||
          step.completed ||
          host.completedIds.has(step.id),
      );
  }
  private context(index: number): WarStepperContext {
    const host = getStepperHost(this);
    const step = host.items[index]!;
    return {
      index,
      step,
      status: this.statusOf(index),
      values: host.data,
      active: index === this.activeStep,
      count: host.items.length,
      next: () => void host.next(),
      back: () => void host.back(),
      goTo: (target) => void host.goTo(target),
    };
  }
  // ------------------------------------------------------- validation

  private panelElement(id: string): HTMLElement | null {
    const host = getStepperHost(this);
    const item = host.items.find((step) => step.id === id);
    return (
      item?.element ??
      this.renderRoot.querySelector<HTMLElement>(`[data-panel="${id}"]`)
    );
  }
}
