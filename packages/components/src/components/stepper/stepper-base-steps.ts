import type { WarStepperStep } from './stepper-model.js';
import { STEPPER_FIELDS } from './stepper-shared.js';
import { getStepperHost } from './stepper-host.js';
import { WarStepperBaseFlow } from './stepper-base-flow.js';

/** Editing steps, values and form fields of the stepper. */
export abstract class WarStepperBaseSteps extends WarStepperBaseFlow {
  // ----------------------------------------------------------- editing

  /** Changes fields of one step, for example `{ loading: true }`. */
  updateStep(id: string, patch: Partial<WarStepperStep>): void {
    const host = getStepperHost(this);
    host.patches.set(id, { ...host.patches.get(id), ...patch });
    this.requestUpdate();
  }
  addStep(step: WarStepperStep, at = this.steps.length): void {
    const steps = [...this.steps];
    steps.splice(at, 0, step);
    this.keepActive();
    this.steps = steps;
  }
  removeStep(id: string): void {
    const host = getStepperHost(this);
    this.keepActive();
    this.steps = this.steps.filter((step) => step.id !== id);
    host.completedIds.delete(id);
    host.results.delete(id);
  }
  moveStep(id: string, to: number): void {
    const steps = [...this.steps];
    const from = steps.findIndex((step) => step.id === id);
    if (from < 0) return;
    const [step] = steps.splice(from, 1);
    steps.splice(to, 0, step!);
    this.keepActive();
    this.steps = steps;
  }
  private keepActive(): void {
    const host = getStepperHost(this);
    host.applied = host.current?.id ?? '';
    this.keep = true;
  }
  private keep = false;
  // ------------------------------------------------------------ values

  /** Data of every step, keyed by step id. */
  get values(): Record<string, unknown> {
    const host = getStepperHost(this);
    return { ...host.data };
  }
  setValue(id: string, value: unknown): void {
    const host = getStepperHost(this);
    host.data = { ...host.data, [id]: value };
    host.dirtyIds.add(id);
    void host.persist();
    if (this.validateOn === 'change') void this.validate(id);
    // Visibility rules may depend on the value.
    this.keepActive();
    this.requestUpdate();
  }
  isDirty(id?: string): boolean {
    const host = getStepperHost(this);
    return id ? host.dirtyIds.has(id) : host.dirtyIds.size > 0;
  }
  /** Marks the data as saved. */
  async save(): Promise<void> {
    const host = getStepperHost(this);
    host.dirtyIds.clear();
    await host.persist();
    this.requestUpdate();
  }
  private onInput(event: Event): void {
    const host = getStepperHost(this);
    host.interactionVersion++;
    const field = event.composedPath()[0] as HTMLInputElement;
    if (!field?.matches?.(STEPPER_FIELDS)) return;
    const id = host.current?.id;
    if (!id) return;
    const name = field.name || field.id || 'value';
    const value = field.type === 'checkbox' ? field.checked : field.value;
    this.setValue(id, {
      ...(host.data[id] as Record<string, unknown> | undefined),
      [name]: value,
    });
  }
  private fillFields(): void {
    const host = getStepperHost(this);
    for (const item of host.items) {
      const values = host.data[item.id] as Record<string, unknown> | undefined;
      if (!values) continue;
      for (const field of host.panelElement(
        item.id,
      )?.querySelectorAll<HTMLInputElement>(STEPPER_FIELDS) ?? []) {
        const value = values[field.name || field.id || 'value'];
        if (value === undefined) continue;
        if (field.type === 'checkbox') field.checked = Boolean(value);
        else if (typeof value === 'string' && field.value !== value)
          field.value = value;
      }
    }
  }
}
