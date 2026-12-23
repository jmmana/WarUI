import { type WarStepperResult, toResult, type WarStepperIssue, type WarStepperGuard } from './stepper-model.js';
import { STEPPER_FIELDS } from './stepper-shared.js';
import { getStepperHost } from './stepper-host.js';
import { WarStepperBaseItems } from './stepper-base-items.js';

/** Validation, errors and guards of the stepper. */
export abstract class WarStepperBaseValidation extends WarStepperBaseItems {
  /** Validates one step and records the result. */
  async validate(
    target: number | string = this.activeStep,
  ): Promise<WarStepperResult> {
    const host = getStepperHost(this);
    const index = host.indexOf(target);
    const item = host.items[index];
    if (!item) return toResult(true, '');
    const validator = this.validators?.[item.id] ?? item.validate;
    let result = this.checkNativeFields(item.id) ?? toResult(true, '');
    if (result.ok && validator) {
      try {
        const answer = validator(host.context(index));
        if (answer instanceof Promise) {
          host.busy = true;
          this.requestUpdate();
        }
        result = toResult(await answer, this.text('stepperInvalid'));
      } catch (error) {
        this.fail(error);
        result = toResult(false, this.text('stepperInvalid'));
      } finally {
        host.busy = false;
      }
    }
    host.results.set(item.id, result);
    this.send('validate', { step: item.id, ...result });
    if (!result.ok)
      this.speak(
        `${host.name(index)}: ${result.errors.map((e) => e.message).join(' ')}`,
        'minimal',
      );
    this.requestUpdate();
    return result;
  }
  /** Runs the browser validation of the fields of a step; null when it passes or is off. */
  private checkNativeFields(id: string): WarStepperResult | null {
    if (!this.nativeValidation) return null;
    const host = getStepperHost(this);
    const invalid = Array.from(
      host.panelElement(id)?.querySelectorAll<HTMLInputElement>(
        STEPPER_FIELDS,
      ) ?? [],
    ).filter((field) => !field.checkValidity());
    if (!invalid.length) return null;
    return toResult(
      {
        errors: invalid.map((field) => ({
          field: field.name || field.id,
          message: `${field.getAttribute('aria-label') ?? field.name}: ${field.validationMessage}`,
        })),
      },
      '',
    );
  }
  /** Validates every step; returns the ids that failed. */
  async validateAll(): Promise<string[]> {
    const host = getStepperHost(this);
    const failed: string[] = [];
    for (const [index, item] of host.items.entries())
      if (!(await this.validate(index)).ok) failed.push(item.id);
    return failed;
  }
  /** Shows errors from a server, keyed by step id. */
  setErrors(errors: Record<string, (string | WarStepperIssue)[]>): void {
    const host = getStepperHost(this);
    for (const [id, list] of Object.entries(errors))
      host.results.set(id, toResult({ errors: list }, ''));
    const first = host.items.findIndex((item) => errors[item.id]?.length);
    if (first >= 0) void host.goTo(first, 'api', true);
    this.requestUpdate();
  }
  clearErrors(target?: string): void {
    const host = getStepperHost(this);
    if (target) host.results.delete(target);
    else host.results.clear();
    this.requestUpdate();
  }
  /** Every recorded problem, with the step it belongs to. */
  getErrors(): { step: string; field?: string; message: string }[] {
    const host = getStepperHost(this);
    return host.items.flatMap((item) =>
      (host.results.get(item.id)?.errors ?? []).map((error) => ({
        step: item.id,
        ...error,
      })),
    );
  }
  /** Accepts the warnings of the current step so it can be left. */
  acknowledge(): void {
    const host = getStepperHost(this);
    if (host.current) host.acknowledged.add(host.current.id);
    this.requestUpdate();
  }
  // ------------------------------------------------------- navigation

  private async guard(
    guard: WarStepperGuard | undefined,
    index: number,
    to: number,
  ): Promise<boolean | string> {
    const host = getStepperHost(this);
    if (!guard) return true;
    try {
      const answer = guard({
        ...host.context(index),
        to,
        direction: to >= this.activeStep ? 'forward' : 'back',
      });
      if (answer instanceof Promise) {
        host.busy = true;
        this.requestUpdate();
      }
      const value = await answer;
      return value ?? true;
    } catch (error) {
      this.fail(error);
      return false;
    }
  }
}
