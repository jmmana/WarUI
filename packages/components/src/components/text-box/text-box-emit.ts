type Send = (value: string) => void;

/** Debounced and throttled copies of the value, with flush and cancel. */
export class TextBoxEmitter {
  private debounceTimer?: ReturnType<typeof setTimeout>;
  private throttleTimer?: ReturnType<typeof setTimeout>;
  private debounced?: string;
  private throttled?: string;
  private lastDebounced?: string;
  private lastThrottled = 0;

  constructor(
    private readonly sendDebounced: Send,
    private readonly sendThrottled: Send,
  ) {}

  get pending(): boolean {
    return this.debounced !== undefined || this.throttled !== undefined;
  }

  push(
    value: string,
    debounceMs: number,
    throttleMs: number,
    trailing: boolean,
  ): void {
    if (debounceMs > 0) {
      this.debounced = value;
      clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => this.flushDebounced(), debounceMs);
    }
    if (!(throttleMs > 0)) return;
    const wait = this.lastThrottled + throttleMs - Date.now();
    if (wait <= 0 && this.throttleTimer === undefined) {
      this.lastThrottled = Date.now();
      this.sendThrottled(value);
    } else if (trailing) {
      this.throttled = value;
      this.throttleTimer ??= setTimeout(() => this.flushThrottled(), wait);
    }
  }

  private flushDebounced(): void {
    clearTimeout(this.debounceTimer);
    const value = this.debounced;
    this.debounced = undefined;
    if (value === undefined || value === this.lastDebounced) return;
    this.lastDebounced = value;
    this.sendDebounced(value);
  }

  private flushThrottled(): void {
    clearTimeout(this.throttleTimer);
    this.throttleTimer = undefined;
    const value = this.throttled;
    this.throttled = undefined;
    if (value === undefined) return;
    this.lastThrottled = Date.now();
    this.sendThrottled(value);
  }

  flush(): void {
    this.flushDebounced();
    this.flushThrottled();
  }

  cancel(): void {
    clearTimeout(this.debounceTimer);
    clearTimeout(this.throttleTimer);
    this.throttleTimer = undefined;
    this.debounced = undefined;
    this.throttled = undefined;
  }
}
