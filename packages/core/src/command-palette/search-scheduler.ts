export interface SearchSchedulerOptions {
  /** Runs the search (filtering or a remote fetch). */
  onSearch: (query: string) => void;
  /** Wait after the last keystroke. `0` (default) searches on every keystroke. Negative or NaN falls back to `0` with a warning. */
  debounceMs?: number;
  /** Also search on the first keystroke of a burst. Default `false`. */
  leading?: boolean;
  /** Receives development warnings. Defaults to `console.warn`. */
  warn?: (message: string) => void;
}

/**
 * Debounces the search trigger. The input value is not handled here: it should update on every
 * keystroke; only `onSearch` is delayed.
 *
 * Trailing edge: `onSearch` runs `debounceMs` after the last keystroke with the latest text.
 * Leading edge: also runs at once for the first keystroke of a burst; the trailing call then
 * only runs when more input followed. An empty query is never delayed.
 */
export class SearchScheduler {
  private options: SearchSchedulerOptions;
  private delay: number;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private latest = '';
  private trailing = false;

  constructor(options: SearchSchedulerOptions) {
    this.options = options;
    this.delay = this.normalize(options.debounceMs);
  }

  /** A trailing search is waiting for the delay to elapse. */
  get pending(): boolean {
    return this.trailing;
  }

  schedule(query: string): void {
    if (query === '' || this.delay === 0) {
      this.cancel();
      this.options.onSearch(query);
      return;
    }
    this.latest = query;
    const leadingCall = Boolean(this.options.leading) && this.timer === undefined;
    this.trailing = !leadingCall;
    this.arm();
    if (leadingCall) this.options.onSearch(query);
  }

  /** Runs the pending search now (for example on Enter). Returns `false` when none is pending. */
  flushSearch(): boolean {
    if (!this.trailing) return false;
    this.cancel();
    this.options.onSearch(this.latest);
    return true;
  }

  /** Drops the pending search (for example when the palette closes). */
  cancel(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    this.trailing = false;
  }

  /**
   * Changes the options. A pending search is rescheduled with the new delay, counted from now;
   * a new delay of `0` runs it immediately.
   */
  update(patch: Partial<Omit<SearchSchedulerOptions, 'onSearch'>>): void {
    this.options = { ...this.options, ...patch };
    if ('debounceMs' in patch) this.delay = this.normalize(patch.debounceMs);
    if (this.timer === undefined) return;
    if (this.trailing && this.delay === 0) this.flushSearch();
    else this.arm();
  }

  private arm(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = undefined;
      if (!this.trailing) return;
      this.trailing = false;
      this.options.onSearch(this.latest);
    }, this.delay);
  }

  private normalize(value: number | undefined): number {
    if (value === undefined) return 0;
    if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
      return value;
    }
    const message = `Invalid debounceMs (${String(value)}); using 0.`;
    if (this.options.warn) this.options.warn(message);
    // eslint-disable-next-line no-console
    else console.warn(message);
    return 0;
  }
}