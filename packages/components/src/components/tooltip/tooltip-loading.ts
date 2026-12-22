import { milliseconds } from './tooltip-geometry.js';

/** Keeps a shown placeholder visible across fast completions and overlapping requests. */
export class TooltipLoading {
  #shownAt: number | undefined;
  #timer?: unknown;

  constructor(
    private readonly onFinish: () => void,
    private readonly clock: () => {
      now(): number;
      setTimeout(callback: () => void, delay: number): unknown;
      clearTimeout(handle: unknown): void;
    } = () => ({
      now: () => Date.now(),
      setTimeout: (callback, delay) => setTimeout(callback, delay),
      clearTimeout: (handle) =>
        clearTimeout(handle as ReturnType<typeof setTimeout>),
    }),
  ) {}

  /** Whether the loading indicator is currently shown. */
  get active(): boolean {
    return this.#shownAt !== undefined;
  }

  /** Updates ARIA state on every trigger. Runs automatically after each host update. */
  sync(enabled: boolean, loading: boolean, minimum: number): void {
    this.clock().clearTimeout(this.#timer);
    if (!enabled) {
      this.clear();
    } else if (loading) {
      this.#shownAt ??= this.clock().now();
    } else if (this.#shownAt !== undefined) {
      const remaining =
        milliseconds(minimum, 180) - (this.clock().now() - this.#shownAt);
      if (remaining > 0) {
        this.#timer = this.clock().setTimeout(() => {
          this.clear();
          this.onFinish();
        }, remaining);
      } else this.clear();
    }
  }

  /** Drops queued messages and empties the region. */
  clear(): void {
    this.clock().clearTimeout(this.#timer);
    this.#timer = undefined;
    this.#shownAt = undefined;
  }
}
