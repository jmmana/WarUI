/** Fetches the options for a query. Honour `signal` to cancel stale requests. */
export type WarSelectLoader = (
  query: string,
  context: { signal: AbortSignal; sort?: string },
) => Promise<readonly unknown[]>;

export interface LoadSettings {
  loader: WarSelectLoader;
  retries: number;
  retryDelay: number;
  timeout: number;
  cache: boolean;
  /** Sort id handed to a server that orders the results. */
  sort?: string;
}

export interface LoadHooks {
  start(query: string): void;
  done(query: string, options: readonly unknown[]): void;
  fail(query: string, error: unknown): void;
}

/** Debounced, cancellable, retrying and cached option requests. */
export class SelectRequests {
  private readonly cache = new Map<string, readonly unknown[]>();
  private controller: AbortController | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly hooks: LoadHooks) {}

  request(query: string, settings: LoadSettings, wait = 0): void {
    this.cancel();
    const key = JSON.stringify([query, settings.sort ?? '']);
    const cached = settings.cache ? this.cache.get(key) : undefined;
    if (cached) {
      this.hooks.done(query, cached);
      return;
    }
    const controller = (this.controller = new AbortController());
    this.hooks.start(query);
    const run = (attempt: number): void => {
      // Each attempt gets its own signal so a timeout does not end retries.
      const own = new AbortController();
      const abort = () => own.abort();
      controller.signal.addEventListener('abort', abort, { once: true });
      let deadline: ReturnType<typeof setTimeout> | undefined;
      let settled = false;
      const settle = (): boolean => {
        clearTimeout(deadline);
        controller.signal.removeEventListener('abort', abort);
        if (settled || controller.signal.aborted) return false;
        return (settled = true);
      };
      const failed = (error: unknown) => {
        if (!settle()) return;
        if (attempt < settings.retries)
          this.timer = setTimeout(
            () => run(attempt + 1),
            settings.retryDelay * 2 ** attempt,
          );
        else this.hooks.fail(query, error);
      };
      if (settings.timeout > 0)
        deadline = setTimeout(() => {
          own.abort();
          failed(new Error('timeout'));
        }, settings.timeout);
      new Promise<readonly unknown[]>((resolve) =>
        resolve(
          settings.loader(query, {
            signal: own.signal,
            ...(settings.sort === undefined ? {} : { sort: settings.sort }),
          }),
        ),
      ).then((options) => {
        if (!settle()) return;
        if (settings.cache) this.cache.set(key, options);
        this.hooks.done(query, options);
      }, failed);
    };
    if (wait > 0) this.timer = setTimeout(() => run(0), wait);
    else run(0);
  }

  cancel(): void {
    clearTimeout(this.timer);
    this.controller?.abort();
  }

  clear(): void {
    this.cancel();
    this.cache.clear();
  }
}
