/**
 * Debounced, cancellable, retrying and cached option requests.
 * Loaded when `loader` is set.
 */
import type {
  LoadHooks,
  LoadSettings,
  WarSelectRequestCache,
  WarSelectRequestDetail,
  WarSelectRequestStage,
} from '../select-load-cache.js';

const isStreamed = (value: unknown): value is AsyncIterable<readonly unknown[]> =>
  typeof value === 'object' && value !== null && Symbol.asyncIterator in value;

interface LoadContext {
  query: string;
  settings: LoadSettings;
  key: string;
  background: boolean;
  controller: AbortController;
  finish: (options: readonly unknown[]) => void;
}

export class SelectRequests {
  private controller: AbortController | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private isLive = false;
  private began = 0;
  private lastQuery = '';

  constructor(
    private readonly hooks: LoadHooks,
    private readonly cache: WarSelectRequestCache,
  ) {}

  private emitStage(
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
      this.emitStage('cache-hit', query, { count: entry.options.length });
      this.hooks.done(query, entry.options);
      if (!stale) return;
    }
    const controller = (this.controller = new AbortController());
    const background = stale;
    this.isLive = true;
    if (background) this.emitStage('revalidate', query);
    else {
      this.hooks.start(query);
      this.emitStage('start', query);
    }
    const finish = (options: readonly unknown[]): void => {
      this.isLive = false;
      if (settings.cache || settings.shared)
        store.results.set(key, { options, time: Date.now() });
      this.emitStage('success', query, { count: options.length });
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
      this.handleAttempt(context, attempt, run);
    if (wait > 0) this.timer = setTimeout(() => run(0), wait);
    else run(0);
  }


  /** Runs one load attempt and schedules a retry when it fails. */
  private handleAttempt(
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
    let isSettled = false;
    const settle = (): boolean => {
      clearTimeout(deadline);
      controller.signal.removeEventListener('abort', abort);
      if (isSettled || controller.signal.aborted) return false;
      return (isSettled = true);
    };
    const failed = (error: unknown) => {
      if (!settle()) return;
      settings.shared?.inflight.delete(key);
      if (attempt < settings.retries) {
        this.emitStage('retry', query, { attempt: attempt + 1, error });
        this.timer = setTimeout(
          () => retry(attempt + 1),
          settings.retryDelay * 2 ** attempt,
        );
      } else {
        this.isLive = false;
        this.emitStage('error', query, { attempt, error });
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
        if (!isStreamed(out)) return resolve(out);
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
  cancel(): void {
    clearTimeout(this.timer);
    if (this.isLive) {
      this.isLive = false;
      this.emitStage('cancel', this.lastQuery);
    }
    this.controller?.abort();
  }

  clear(): void {
    this.cancel();
    this.cache.clear();
  }
}
