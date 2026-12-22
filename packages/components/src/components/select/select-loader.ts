/** Fetches the options for a query. Honour `signal` to cancel stale requests. */
export type WarSelectLoader = (
  query: string,
  context: { signal: AbortSignal; sort?: string; offset?: number },
) => Promise<readonly unknown[]> | AsyncIterable<readonly unknown[]>;

/** Results and in-flight requests that several selects can share. */
export class WarSelectRequestCache {
  readonly results = new Map<
    string,
    { options: readonly unknown[]; time: number }
  >();
  readonly inflight = new Map<string, Promise<readonly unknown[]>>();

  clear(): void {
    this.results.clear();
    this.inflight.clear();
  }
}

export type WarSelectRequestStage =
  | 'start'
  | 'success'
  | 'error'
  | 'cancel'
  | 'cache-hit'
  | 'retry'
  | 'revalidate';

export interface WarSelectRequestDetail {
  stage: WarSelectRequestStage;
  query: string;
  /** Milliseconds since the request started. */
  duration: number;
  attempt: number;
  sort?: string;
  count?: number;
  error?: unknown;
}

export interface LoadSettings {
  loader: WarSelectLoader;
  retries: number;
  retryDelay: number;
  timeout: number;
  cache: boolean;
  /** Sort id handed to a server that orders the results. */
  sort?: string;
  /** Cache shared with other selects; also shares in-flight requests. */
  shared?: WarSelectRequestCache;
  /** Milliseconds a cached result stays fresh; older ones are refreshed in the background. */
  staleAfter?: number;
  /** The first request asks for offset 0. */
  paged?: boolean;
}

export interface LoadHooks {
  start(query: string): void;
  done(query: string, options: readonly unknown[]): void;
  fail(query: string, error: unknown): void;
  /** A stream yielded another chunk; `options` is everything so far. */
  partial?(query: string, options: readonly unknown[]): void;
  event?(detail: WarSelectRequestDetail): void;
}

const streamed = (value: unknown): value is AsyncIterable<readonly unknown[]> =>
  typeof value === 'object' && value !== null && Symbol.asyncIterator in value;

/** Debounced, cancellable, retrying and cached option requests. */
interface LoadContext {
  query: string;
  settings: LoadSettings;
  key: string;
  background: boolean;
  controller: AbortController;
  finish: (options: readonly unknown[]) => void;
}

export class SelectRequests {
  private readonly cache = new WarSelectRequestCache();
  private controller: AbortController | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private live = false;
  private began = 0;
  private lastQuery = '';

  constructor(private readonly hooks: LoadHooks) {}

  private note(
    stage: WarSelectRequestStage,
    query: string,
    extra: Partial<WarSelectRequestDetail> = {},
  ): void {
    this.hooks.event?.({
      stage,
      query,
      duration: Date.now() - this.began,
      attempt: 0,
      ...extra,
    });
  }

  request(query: string, settings: LoadSettings, wait = 0): void {
    this.cancel();
    this.began = Date.now();
    this.lastQuery = query;
    const store = settings.shared ?? this.cache;
    const key = JSON.stringify([query, settings.sort ?? '']);
    const entry =
      settings.cache || settings.shared ? store.results.get(key) : undefined;
    const stale =
      !!entry &&
      !!settings.staleAfter &&
      this.began - entry.time > settings.staleAfter;
    if (entry) {
      this.note('cache-hit', query, { count: entry.options.length });
      this.hooks.done(query, entry.options);
      if (!stale) return;
    }
    const controller = (this.controller = new AbortController());
    const background = stale;
    this.live = true;
    if (background) this.note('revalidate', query);
    else {
      this.hooks.start(query);
      this.note('start', query);
    }
    const finish = (options: readonly unknown[]): void => {
      this.live = false;
      if (settings.cache || settings.shared)
        store.results.set(key, { options, time: Date.now() });
      this.note('success', query, { count: options.length });
      const changed =
        !entry || JSON.stringify(entry.options) !== JSON.stringify(options);
      if (!background || changed) this.hooks.done(query, options);
    };
    const context: LoadContext = {
      query,
      settings,
      key,
      background,
      controller,
      finish,
    };
    const run = (attempt: number): void =>
      this.runAttempt(context, attempt, run);
    if (wait > 0) this.timer = setTimeout(() => run(0), wait);
    else run(0);
  }


  /** Runs one load attempt and schedules a retry when it fails. */
  private runAttempt(
    context: LoadContext,
    attempt: number,
    retry: (next: number) => void,
  ): void {
    const { query, settings, key, background, controller, finish } = context;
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
      settings.shared?.inflight.delete(key);
      if (attempt < settings.retries) {
        this.note('retry', query, { attempt: attempt + 1, error });
        this.timer = setTimeout(
          () => retry(attempt + 1),
          settings.retryDelay * 2 ** attempt,
        );
      } else {
        this.live = false;
        this.note('error', query, { attempt, error });
        if (!background) this.hooks.fail(query, error);
      }
    };
    if (settings.timeout > 0)
      deadline = setTimeout(() => {
        own.abort();
        failed(new Error('timeout'));
      }, settings.timeout);
    const shared = settings.shared?.inflight.get(key);
      const promise = shared ?? this.createCall(context, own)();
    if (settings.shared && !shared) {
      settings.shared.inflight.set(key, promise);
      const drop = () => settings.shared?.inflight.delete(key);
      promise.then(drop, drop);
    }
    promise.then((options) => {
      if (settle()) finish(options);
    }, failed);
  }

  /** Creates the call that starts the loader and collects streamed chunks. */
  private createCall(
    context: LoadContext,
    own: AbortController,
  ): () => Promise<readonly unknown[]> {
    const { query, settings, background } = context;
    const call = (): Promise<readonly unknown[]> =>
      new Promise<readonly unknown[]>((resolve, reject) => {
        const out = settings.loader(query, {
          signal: own.signal,
          ...(settings.paged ? { offset: 0 } : {}),
          ...(settings.sort === undefined ? {} : { sort: settings.sort }),
        });
        if (!streamed(out)) return resolve(out);
        void (async () => {
          const all: unknown[] = [];
          for await (const chunk of out) {
            if (own.signal.aborted) break;
            all.push(...chunk);
            if (!background) this.hooks.partial?.(query, [...all]);
          }
          return all;
        })().then(resolve, reject);
      });
      return call;
  }
  /** Selector of parts that never drag. */
  cancel(): void {
    clearTimeout(this.timer);
    if (this.live) {
      this.live = false;
      this.note('cancel', this.lastQuery);
    }
    this.controller?.abort();
  }

  clear(): void {
    this.cancel();
    this.cache.clear();
  }
}
