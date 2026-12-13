export interface WizardStep {
  readonly title: string;
  readonly fields: readonly string[];
  /** Conditional steps are skipped when this returns false. */
  readonly when?: (values: Readonly<Record<string, unknown>>) => boolean;
}

export interface WizardOptions {
  readonly steps: readonly WizardStep[];
  readonly stepValidate?: (
    step: WizardStep,
    values: Readonly<Record<string, unknown>>,
  ) => Record<string, string>;
  readonly onStepChange?: (index: number) => void;
  readonly onSave?: (values: Readonly<Record<string, unknown>>) => void;
}

export interface Wizard {
  readonly index: () => number;
  readonly values: () => Readonly<Record<string, unknown>>;
  set(field: string, value: unknown): void;
  next(): { ok: boolean; errors: Record<string, string> };
  previous(): boolean;
  /** Validates every step. The first failing step becomes current. */
  save(): { ok: boolean; step?: number; errors: Record<string, string> };
  cancel(): void;
}

export function createWizard(
  options: WizardOptions,
  initial: Record<string, unknown> = {},
): Wizard {
  let values: Record<string, unknown> = { ...initial };
  let index = 0;
  const active = (i: number) => options.steps[i]?.when?.(values) ?? true;
  const check = (i: number) =>
    options.stepValidate?.(options.steps[i]!, values) ?? {};
  const go = (i: number) => {
    index = i;
    options.onStepChange?.(i);
  };
  return {
    index: () => index,
    values: () => values,
    set(field, value) {
      values = { ...values, [field]: value };
    },
    next() {
      const errors = check(index);
      if (Object.keys(errors).length > 0) return { ok: false, errors };
      let n = index + 1;
      while (n < options.steps.length && !active(n)) n++;
      if (n < options.steps.length) go(n);
      return { ok: true, errors: {} };
    },
    previous() {
      let p = index - 1;
      while (p >= 0 && !active(p)) p--;
      if (p < 0) return false;
      go(p);
      return true;
    },
    save() {
      for (let i = 0; i < options.steps.length; i++) {
        if (!active(i)) continue;
        const errors = check(i);
        if (Object.keys(errors).length > 0) {
          go(i);
          return { ok: false, step: i, errors };
        }
      }
      options.onSave?.(values);
      return { ok: true, errors: {} };
    },
    cancel() {
      values = { ...initial };
      index = 0;
    },
  };
}
