import { milliseconds } from './tooltip-geometry.js';

/** Keeps a shown placeholder visible across fast completions and overlapping requests. */
export class TooltipLoading {
  #shownAt: number | undefined;
  #timer?: ReturnType<typeof setTimeout>;

  constructor(private readonly onFinish: () => void) {}

  get active(): boolean {
    return this.#shownAt !== undefined;
  }

  sync(enabled: boolean, loading: boolean, minimum: number): void {
    clearTimeout(this.#timer);
    if (!enabled) {
      this.clear();
    } else if (loading) {
      this.#shownAt ??= Date.now();
    } else if (this.#shownAt !== undefined) {
      const remaining =
        milliseconds(minimum, 180) - (Date.now() - this.#shownAt);
      if (remaining > 0) {
        this.#timer = setTimeout(() => {
          this.clear();
          this.onFinish();
        }, remaining);
      } else this.clear();
    }
  }

  clear(): void {
    clearTimeout(this.#timer);
    this.#timer = undefined;
    this.#shownAt = undefined;
  }
}
