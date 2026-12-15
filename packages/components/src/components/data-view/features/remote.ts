/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-argument */
// Remote data: provider requests with retry and cache, optimistic writes, streams.
// Moved verbatim from the core; `this` is the data view (private members included).
import type {
  WarDataViewDataProvider,
  WarDataViewEmission,
  WarDataViewError,
  WarDataViewItem,
  WarDataViewKey,
  WarDataViewLoadState,
  WarDataViewObserver,
  WarDataViewProvider,
  WarDataViewQuery,
  WarDataViewSubscribable,
} from '../types.js';

type H = any;
interface RequestRun {
  controller: AbortController;
  previous: WarDataViewLoadState;
}
const stableKey = (query: WarDataViewQuery): string => {
  try {
    return JSON.stringify(query, Object.keys(query).sort());
  } catch {
    return String(Object.keys(query));
  }
};
const normalize = (cause: unknown): WarDataViewError => {
  const value =
    cause && typeof cause === 'object'
      ? (cause as Record<string, unknown>)
      : {};
  const status = typeof value.status === 'number' ? value.status : undefined;
  return {
    message: typeof value.message === 'string' ? value.message : String(cause),
    ...(status === undefined ? {} : { status }),
    ...(typeof value.code === 'string' ? { code: value.code } : {}),
    cause,
    retryable:
      status === undefined || status === 408 || status === 429 || status >= 500,
  };
};

export async function request(
this: H,
  source: Promise<WarDataViewItem[]> | WarDataViewProvider,
  refresh: boolean,
  query: WarDataViewQuery,
  revalidate = false,
): Promise<void> {
  const cacheKey = this.cache
    ? stableKey({ ...query, ...this.remoteQuery() })
    : undefined;
  const store = this.cache?.store ?? this.localCache;
  if (
    cacheKey !== undefined &&
    !refresh &&
    !revalidate &&
    typeof source === 'function'
  ) {
    const hit = store.get(cacheKey);
    if (hit) {
      const ttl = this.cache?.ttl ?? Infinity;
      const fresh = Date.now() - hit.at < ttl;
      if (fresh || this.cache?.staleWhileRevalidate) {
        this.cancel();
        this.accept(hit.items, 'cache');
        this.onCacheHit?.({ key: cacheKey, stale: !fresh });
        this.emit('cache-hit', { key: cacheKey, stale: !fresh });
        if (fresh) return;
        await this.updateComplete;
        return this.request(source, true, query, true);
      }
      store.delete(cacheKey);
    }
  }
  const run: RequestRun = {
    controller: new AbortController(),
    previous:
      this.state === 'loaded' || this.state === 'refreshing'
        ? 'loaded'
        : this.state === 'empty'
          ? 'empty'
          : 'idle',
  };
  const signal = run.controller.signal;
  this.runs.add(run);
  this.currentSignal = signal;
  this.lastQuery = query;
  this.failure = undefined;
  this.announcement = '';
  const scrollTop = this.scrollTop;
  const scrollLeft = this.scrollLeft;
  this.setLoadState(refresh ? 'refreshing' : 'loading', 'request');
  const max = Math.max(1, Math.floor(this.retryPolicy.maxAttempts) || 1);
  try {
    for (let attempt = 1; attempt <= max; attempt++) {
      try {
        const rows = await (typeof source === 'function'
          ? source({ signal, query })
          : source);
        if (signal.aborted || !this.isConnected) return;
        this.accept(rows, 'resolved');
        if (cacheKey !== undefined) {
          store.set(cacheKey, { items: rows, at: Date.now() });
          if (!this.cacheKeys.includes(cacheKey))
            this.cacheKeys.push(cacheKey);
        }
        await this.updateComplete;
        if (refresh && this.preserveScroll) {
          this.scrollTop = scrollTop;
          this.scrollLeft = scrollLeft;
        }
        return;
      } catch (cause) {
        if (signal.aborted || !this.isConnected) return;
        const error = normalize(cause);
        this.onError?.(error);
        this.emit('error', error);
        const retryable =
          this.retryPolicy.shouldRetry?.(error) ?? error.retryable;
        if (attempt === max || !retryable || typeof source !== 'function') {
          this.fail(error);
          return;
        }
        const delay = retryDelay.call(this, attempt, cause);
        this.attempt = attempt + 1;
        const detail = { attempt: this.attempt, delay, error };
        this.onRetry?.(detail);
        this.emit('retry', detail);
        this.requestUpdate();
        await new Promise<void>((resolve) => {
          const finish = () => {
            clearTimeout(timer);
            signal.removeEventListener('abort', finish);
            resolve();
          };
          const timer = setTimeout(finish, delay);
          signal.addEventListener('abort', finish, { once: true });
          if (signal.aborted) finish();
        });
        if (signal.aborted) return;
      }
    }
  } finally {
    this.runs.delete(run);
    this.schedulePoll();
  }
}

export function retryDelay(this: H, attempt: number, cause: unknown): number {
  const policy = this.retryPolicy;
  const base = Math.max(0, policy.baseDelay ?? 1000);
  let delay =
    policy.backoff === 'none'
      ? 0
      : base * (policy.backoff === 'exponential' ? 2 ** (attempt - 1) : 1);
  const jitter =
    policy.jitter === true
      ? 0.2
      : Math.min(1, Math.max(0, policy.jitter || 0));
  delay *= 1 + (Math.random() * 2 - 1) * jitter;
  if (
    cause &&
    typeof cause === 'object' &&
    'headers' in cause &&
    cause.headers instanceof Headers
  ) {
    const after = cause.headers.get('Retry-After');
    if (after) {
      const ms = Number.isFinite(Number(after))
        ? Number(after) * 1000
        : Date.parse(after) - Date.now();
      if (Number.isFinite(ms)) delay = Math.max(delay, ms);
    }
  }
  return Math.round(delay);
}

export async function remoteAdd(
this: H,
  items: WarDataViewItem | WarDataViewItem[],
  insert: NonNullable<WarDataViewDataProvider['insert']>,
): Promise<void> {
  const incoming = Array.isArray(items) ? items : [items];
  const keys = incoming.map((item, index) =>
    this.key(item, this.rows.length + index),
  );
  this.settle('add', keys, 'pending', undefined, { items: incoming });
  if (this.optimistic) this.localAdd(incoming);
  try {
    const saved = await Promise.all(incoming.map((item) => insert(item)));
    const replaced: [WarDataViewKey, WarDataViewKey][] = [];
    saved.forEach((item, index) => {
      const next = this.key(item, index);
      if (next !== keys[index]) replaced.push([keys[index], next]);
    });
    if (this.optimistic) {
      for (const [from, to] of replaced)
        this.swapKey(from, saved[keys.indexOf(from)]!, to);
      this.localUpdate(
        saved.filter((item, i) => keys[i] === this.key(item, i)),
      );
    } else this.localAdd(saved);
    this.settle('add', keys, 'commit', undefined, { replaced });
  } catch (cause) {
    if (this.optimistic) this.localRemove(keys);
    this.settle('add', keys, 'rollback', normalize(cause));
  }
}

export async function remoteUpdate(
this: H,
  items: WarDataViewItem | WarDataViewItem[],
  replace: boolean,
  update: NonNullable<WarDataViewDataProvider['update']>,
): Promise<void> {
  const incoming = Array.isArray(items) ? items : [items];
  const keys = incoming.map((item, index) => this.key(item, index));
  this.settle('update', keys, 'pending', undefined, { items: incoming });
  if (this.optimistic) this.localUpdate(incoming, replace);
  const run = Promise.all(
    keys.map((key) => this.chains.get(key) ?? Promise.resolve(undefined)),
  ).then(() => Promise.all(incoming.map((item) => update(item))));
  const tail = run.then(
    () => undefined,
    () => undefined,
  );
  for (const key of keys) this.chains.set(key, tail);
  try {
    const saved = await run;
    saved.forEach((item, index) => this.baseline.set(keys[index], item));
    this.localUpdate(
      saved.filter((_, index) => (this.pending.get(keys[index]) ?? 0) <= 1),
      true,
    );
    this.settle('update', keys, 'commit');
  } catch (cause) {
    this.settle('update', keys, 'rollback', normalize(cause));
    if (this.optimistic)
      for (const key of keys) {
        const before = this.baseline.get(key);
        if (!this.pending.has(key) && before && this.keyed.has(key))
          this.localUpdate(before, true);
      }
  }
}

export async function remoteRemove(
this: H,
  input:
    WarDataViewKey | WarDataViewItem | (WarDataViewKey | WarDataViewItem)[],
  remove: NonNullable<WarDataViewDataProvider['remove']>,
): Promise<void> {
  const entries = Array.isArray(input) ? input : [input];
  const keys = entries.map((entry) =>
    typeof entry === 'object'
      ? this.key(entry, this.rows.indexOf(entry))
      : entry,
  );
  const prior = keys
    .map((key) => this.keyed.get(key))
    .filter(Boolean) as WarDataViewItem[];
  this.settle('remove', keys, 'pending', undefined, { items: prior });
  if (this.optimistic) this.localRemove(keys);
  try {
    await Promise.all(keys.map((key) => remove(key)));
    if (!this.optimistic) this.localRemove(keys);
    this.settle('remove', keys, 'commit');
  } catch (cause) {
    if (this.optimistic) this.localAdd(prior);
    this.settle('remove', keys, 'rollback', normalize(cause));
  }
}

export function bindStream(
this: H,
  source: WarDataViewSubscribable | AsyncIterable<WarDataViewEmission>,
): void {
  this.detachSource();
  const generation = this.generation;
  let ended = false;
  this.streamDone = false;
  this.setLoadState('loading', 'stream');
  const active = () =>
    generation === this.generation && this.isConnected && !ended;
  const observer: WarDataViewObserver = {
    next: (value) => {
      if (!active()) return;
      if (this.streamMode === 'snapshot') this.emissions = [value];
      else this.emissions.push(value);
      if (this.frame === undefined)
        this.frame = requestAnimationFrame(() => {
          this.frame = undefined;
          if (generation === this.generation) this.flushStream();
        });
    },
    error: (cause) => {
      if (!active()) return;
      ended = true;
      this.emissions = [];
      const error = normalize(cause);
      this.onStreamError?.(error);
      this.onError?.(error);
      this.fail(error);
    },
    complete: () => {
      if (!active()) return;
      ended = true;
      this.streamDone = true;
      this.flushStream();
      this.onStreamComplete?.();
    },
  };
  try {
    if ('subscribe' in source) {
      const subscription = source.subscribe(observer);
      let disposed = false;
      const stop = () => {
        if (disposed) return;
        disposed = true;
        ended = true;
        if (typeof subscription === 'function') subscription();
        else subscription.unsubscribe();
      };
      if (generation !== this.generation || !this.isConnected) stop();
      else this.stopStream = stop;
    } else {
      const iterator = source[Symbol.asyncIterator]();
      this.stopStream = () => {
        ended = true;
        void iterator.return?.().catch(() => undefined);
      };
      void (async () => {
        try {
          while (active()) {
            const result = await iterator.next();
            if (!active()) return;
            if (result.done) {
              observer.complete();
              return;
            }
            observer.next(result.value);
          }
        } catch (cause) {
          observer.error(cause);
        }
      })();
    }
  } catch (cause) {
    observer.error(cause);
  }
}
