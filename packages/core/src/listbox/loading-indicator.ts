export interface LoadingIndicatorOptions {
  /** Wait before the spinner shows, to avoid flicker on fast responses. Default 150. Invalid values mean `0`. */
  spinnerDelayMs?: number;
  /** Once shown, the spinner stays visible at least this long. Default 400. Invalid values mean `0`. */
  spinnerMinDurationMs?: number;
  /** Explicit loading state. When defined it overrides the state fed by the source. */
  loading?: boolean;
  /** Reports `prefers-reduced-motion: reduce`. Defaults to `matchMedia` when available. */
  reducedMotion?: () => boolean;
  /** Text for the polite live region once the spinner shows. Default `Loading results`. */
  message?: string;
  /** Receives the announcement for a shared live region. */
  onAnnounce?: (text: string) => void;
  /** Fires when `busy` or `spinnerVisible` changes. */
  onChange?: (state: { busy: boolean; spinnerVisible: boolean }) => void;
}

/** The part of `AsyncSource` the indicator needs. */
export interface LoadingSourceLike {
  readonly loading: boolean;
  subscribe(listener: () => void): () => void;
}

const DEFAULT_DELAY_MS = 150;
const DEFAULT_MIN_DURATION_MS = 400;

function toMs(value: number | undefined, fallback: number): number {
  if (value === undefined) return fallback;
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

function prefersReducedMotion(): boolean {
  const media = (
    globalThis as {
      matchMedia?: (query: string) => { matches: boolean };
    }
  ).matchMedia;
  return media?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/**
 * Decides when the search input shows its spinner. Loading shorter than `spinnerDelayMs` never
 * shows it; once shown it stays for at least `spinnerMinDurationMs`. An explicit `loading` value
 * overrides the state fed by the source. `busy` (for `aria-busy`) follows the real state at once.
 */
export class LoadingIndicator {
  private options: LoadingIndicatorOptions;
  private sourceLoading = false;
  private forced: boolean | undefined;
  private visible = false;
  private shownAt = 0;
  private showTimer: ReturnType<typeof setTimeout> | undefined;
  private hideTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly listeners = new Set<() => void>();

  constructor(options: LoadingIndicatorOptions = {}) {
    this.options = options;
    this.forced = options.loading;
    this.sync();
  }

  /** The effective loading state: the explicit value when set, otherwise the source state. */
  get busy(): boolean {
    return this.forced ?? this.sourceLoading;
  }

  /** `aria-busy` value for the listbox. */
  get ariaBusy(): 'true' | 'false' {
    return this.busy ? 'true' : 'false';
  }

  /** The spinner should be drawn. */
  get spinnerVisible(): boolean {
    return this.visible;
  }

  /** `static` replaces the animation when the user prefers reduced motion. */
  get spinnerKind(): 'animated' | 'static' {
    return (this.options.reducedMotion ?? prefersReducedMotion)()
      ? 'static'
      : 'animated';
  }

  /** The text for the polite live region while the spinner is visible. */
  get announcement(): string {
    return this.visible ? (this.options.message ?? 'Loading results') : '';
  }

  /** Changes the timing options. Takes effect for the next loading period. */
  configure(
    options: Pick<
      LoadingIndicatorOptions,
      'spinnerDelayMs' | 'spinnerMinDurationMs'
    >,
  ): void {
    this.options = { ...this.options, ...options };
  }

  /** Feeds the internal loading state, for example from `AsyncSource.onLoadingChange`. */
  setSourceLoading(loading: boolean): void {
    this.apply(() => {
      this.sourceLoading = loading;
    });
  }

  /** Sets the explicit `loading` override. `undefined` returns control to the source. */
  setLoading(loading: boolean | undefined): void {
    this.apply(() => {
      this.forced = loading;
    });
  }

  /** Follows an `AsyncSource`. Returns the unsubscribe function. */
  connect(source: LoadingSourceLike): () => void {
    this.setSourceLoading(source.loading);
    return source.subscribe(() => this.setSourceLoading(source.loading));
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  dispose(): void {
    this.clearShow();
    this.clearHide();
    this.listeners.clear();
  }

  private apply(change: () => void): void {
    const wasBusy = this.busy;
    change();
    this.sync();
    if (wasBusy !== this.busy) this.notify();
  }

  private sync(): void {
    if (this.busy) {
      this.clearHide();
      if (this.visible || this.showTimer !== undefined) return;
      const delay = toMs(this.options.spinnerDelayMs, DEFAULT_DELAY_MS);
      if (delay === 0) {
        this.show();
        return;
      }
      this.showTimer = setTimeout(() => {
        this.showTimer = undefined;
        if (this.busy) this.show();
      }, delay);
      return;
    }
    this.clearShow();
    if (!this.visible || this.hideTimer !== undefined) return;
    const minimum = toMs(
      this.options.spinnerMinDurationMs,
      DEFAULT_MIN_DURATION_MS,
    );
    const remaining = this.shownAt + minimum - Date.now();
    if (remaining <= 0) {
      this.hide();
      return;
    }
    this.hideTimer = setTimeout(() => {
      this.hideTimer = undefined;
      if (!this.busy) this.hide();
    }, remaining);
  }

  private show(): void {
    this.visible = true;
    this.shownAt = Date.now();
    this.options.onAnnounce?.(this.options.message ?? 'Loading results');
    this.notify();
  }

  private hide(): void {
    this.visible = false;
    this.notify();
  }

  private clearShow(): void {
    if (this.showTimer !== undefined) clearTimeout(this.showTimer);
    this.showTimer = undefined;
  }

  private clearHide(): void {
    if (this.hideTimer !== undefined) clearTimeout(this.hideTimer);
    this.hideTimer = undefined;
  }

  private notify(): void {
    this.options.onChange?.({
      busy: this.busy,
      spinnerVisible: this.visible,
    });
    for (const listener of this.listeners) listener();
  }
}