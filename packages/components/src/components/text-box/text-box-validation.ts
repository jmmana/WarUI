import type { WarTextBox } from './war-text-box.js';

export interface WarTextBoxRule {
  /** Returns the message when the value breaks the rule. */
  check: (value: string, other: (name: string) => string) => string;
  severity?: 'error' | 'warning' | 'info' | 'success';
}

export interface WarTextBoxMessage {
  severity: 'error' | 'warning' | 'info' | 'success';
  message: string;
}

export type WarTextBoxAsyncValidator = (
  value: string,
  signal: AbortSignal,
) => Promise<string>;

const order = ['error', 'warning', 'info', 'success'] as const;

export function runRules(
  rules: readonly WarTextBoxRule[],
  value: string,
  other: (name: string) => string,
): WarTextBoxMessage[] {
  return rules
    .map((rule) => ({
      severity: rule.severity ?? 'error',
      message: rule.check(value, other),
    }))
    .filter((result) => result.message)
    .sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity));
}

/** Debounced async validation; a newer value aborts the older run. */
export class TextBoxAsyncRun {
  error = '';
  pending = false;
  private value: string | undefined;
  private timer?: ReturnType<typeof setTimeout>;
  private controller?: AbortController;

  constructor(private readonly changed: () => void) {}

  update(
    value: string,
    validator: WarTextBoxAsyncValidator | undefined,
    delay: number,
    eligible: boolean,
  ): void {
    const next = validator && eligible && value ? value : undefined;
    if (next === this.value) return;
    this.cancel();
    this.value = next;
    this.error = '';
    if (next === undefined) return;
    this.pending = true;
    this.timer = setTimeout(
      () => {
        const controller = (this.controller = new AbortController());
        const done = (error: string) => {
          if (controller.signal.aborted) return;
          this.error = error;
          this.pending = false;
          this.changed();
        };
        validator!(next, controller.signal).then(done, () =>
          done('Could not validate.'),
        );
      },
      Math.max(0, delay),
    );
  }

  cancel(): void {
    clearTimeout(this.timer);
    this.controller?.abort();
    this.pending = false;
    this.value = undefined;
  }
}

export interface WarTextBoxSummaryEntry {
  field: HTMLElement;
  label: string;
  message: string;
}

/** Errors of every invalid TextBox under `root`, in document order. */
export function collectTextBoxErrors(
  root: ParentNode,
): WarTextBoxSummaryEntry[] {
  return [...root.querySelectorAll<WarTextBox>('war-text-box')]
    .filter((field) => !field.validity.valid)
    .map((field) => ({
      field,
      label: field.label,
      message: field.validationMessage,
    }));
}
