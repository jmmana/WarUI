export type WarDateTimePickerValidator = (
  date: string | null,
) => string | undefined;

export type WarDateTimePickerAsyncValidator = (
  date: string,
  signal: AbortSignal,
) => Promise<string | undefined>;

export type WarDateTimePickerShowValidation = 'immediate' | 'blur' | 'submit';

/** Runs an async validator for the latest date only; older runs are aborted and ignored. */
export class AsyncCheck {
  message: string | undefined;
  pending = false;
  private key: string | undefined;
  private abort: AbortController | undefined;

  constructor(private readonly changed: () => void) {}

  run(
    date: string | null,
    validator: WarDateTimePickerAsyncValidator | undefined,
  ): void {
    const key = validator && date ? date : undefined;
    if (key === this.key) return;
    this.key = key;
    this.abort?.abort();
    this.message = undefined;
    this.pending = key !== undefined;
    if (key === undefined || !validator) return;
    const abort = (this.abort = new AbortController());
    void Promise.resolve()
      .then(() => validator(key, abort.signal))
      .catch(() => 'Could not check this date.')
      .then((message) => {
        if (abort.signal.aborted) return;
        this.message = message;
        this.pending = false;
        this.changed();
      });
  }
}
