import type { WarSelectValidator } from './select-types.js';

/** A validator that may answer later and can be cancelled through its signal. */
export type WarSelectAsyncValidator = (
  value: unknown,
  signal: AbortSignal,
) => string | null | undefined | Promise<string | null | undefined>;

export type { WarSelectValidator };

/**
 * Runs async validators with a debounce, aborts the previous run when the
 * value changes and reports pending and result states.
 */
export class AsyncValidation {
  pending = false;
  message = '';
  private timer: ReturnType<typeof setTimeout> | undefined;
  private controller: AbortController | undefined;
  private run = 0;

  constructor(private readonly changed: () => void) {}

  /** Schedules a validation of `value`; the previous run is aborted. */
  schedule(
    value: unknown,
    validators: readonly WarSelectAsyncValidator[],
    debounce: number,
  ): void {
    this.cancel();
    if (!validators.length) return;
    const id = ++this.run;
    this.pending = true;
    this.timer = setTimeout(
      () => void this.execute(id, value, validators),
      debounce,
    );
    this.changed();
  }

  private async execute(
    id: number,
    value: unknown,
    validators: readonly WarSelectAsyncValidator[],
  ): Promise<void> {
    const controller = new AbortController();
    this.controller = controller;
    let message = '';
    try {
      for (const validator of validators) {
        message = (await validator(value, controller.signal)) ?? '';
        if (message) break;
      }
    } catch {
      if (controller.signal.aborted) return;
      message = 'Validation failed';
    }
    if (id !== this.run) return;
    this.pending = false;
    this.message = message;
    this.changed();
  }

  /** Aborts the running validation and clears the pending state. */
  cancel(): void {
    clearTimeout(this.timer);
    this.controller?.abort();
    this.run++;
    if (this.pending) this.pending = false;
  }

  reset(): void {
    this.cancel();
    this.message = '';
  }
}
