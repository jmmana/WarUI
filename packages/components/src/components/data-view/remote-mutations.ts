import type { WarDataViewItem, WarDataViewDataProvider, WarDataViewKey, WarDataViewSubscribable, WarDataViewEmission, WarDataViewObserver } from './types.js';
import { normalizeError } from './errors.js';
import type { H } from './remote-request.js';
import { getDataViewHost } from './data-view-host.js';
import { settle, handleFail, detachSource } from './data-view-remote-mutations.js';
import { getLocalAdd, getLocalRemove } from './data-view-local-mutations.js';
import { applyStream } from './data-view-stream-control.js';
import { setLoadState } from './data-view-masonry-strip-index.js';

/** Adds items through the provider insert call, optimistically when enabled. */
export async function getRemoteAdd(
this: H,
  items: WarDataViewItem | WarDataViewItem[],
  insert: NonNullable<WarDataViewDataProvider['insert']>,
): Promise<void> {
  const incoming = Array.isArray(items) ? items : [items];
  const keys = incoming.map((item, index) =>
    this.key(item, this.rows.length + index),
  );
  settle(this, 'add', keys, 'pending', undefined, { items: incoming });
  if (this.optimistic) getLocalAdd(this, incoming);
  try {
    const saved = await Promise.all(incoming.map((item) => insert(item)));
    const replaced: [WarDataViewKey, WarDataViewKey][] = [];
    saved.forEach((item, index) => {
      const next = this.key(item, index);
      const previous = keys[index];
      if (previous !== undefined && next !== previous) replaced.push([previous, next]);
    });
    if (this.optimistic) {
      for (const [from, to] of replaced)
        this.swapKey(from, saved[keys.indexOf(from)]!, to);
      this.localUpdate(
        saved.filter((item, i) => keys[i] === this.key(item, i)),
      );
    } else getLocalAdd(this, saved);
    settle(this, 'add', keys, 'commit', undefined, { replaced });
  } catch (cause) {
    if (this.optimistic) getLocalRemove(this, keys);
    settle(this, 'add', keys, 'rollback', normalizeError(cause));
  }
}


/** Updates items through the provider update call, optimistically when enabled. */
export async function getRemoteUpdate(
this: H,
  items: WarDataViewItem | WarDataViewItem[],
  replace: boolean,
  update: NonNullable<WarDataViewDataProvider['update']>,
): Promise<void> {
  const incoming = Array.isArray(items) ? items : [items];
  const keys = incoming.map((item, index) => this.key(item, index));
  settle(this, 'update', keys, 'pending', undefined, { items: incoming });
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
    saved.forEach((item, index) => {
      const key = keys[index];
      if (key !== undefined) this.baseline.set(key, item);
    });
    this.localUpdate(
      saved.filter((_, index) => (this.pending.get(keys[index] as WarDataViewKey) ?? 0) <= 1),
      true,
    );
    settle(this, 'update', keys, 'commit');
  } catch (cause) {
    settle(this, 'update', keys, 'rollback', normalizeError(cause));
    if (this.optimistic)
      for (const key of keys) {
        const before = this.baseline.get(key);
        if (!this.pending.has(key) && before && this.keyed.has(key))
          this.localUpdate(before, true);
      }
  }
}


/** Removes items through the provider remove call, optimistically when enabled. */
export async function getRemoteRemove(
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
  settle(this, 'remove', keys, 'pending', undefined, { items: prior });
  if (this.optimistic) getLocalRemove(this, keys);
  try {
    await Promise.all(keys.map((key) => remove(key)));
    if (!this.optimistic) getLocalRemove(this, keys);
    settle(this, 'remove', keys, 'commit');
  } catch (cause) {
    if (this.optimistic) getLocalAdd(this, prior);
    settle(this, 'remove', keys, 'rollback', normalizeError(cause));
  }
}


type StreamState = { ended: boolean };

/** Builds the observer that queues emissions and reports errors/completion. */
function createStreamObserver(host: H, generation: number, state: StreamState): WarDataViewObserver {
  const active = () =>
    generation === host.generation && host.isConnected && !state.ended;
  return {
    next: (value) => {
      if (!active()) return;
      if (host.streamMode === 'snapshot') host.emissions = [value];
      else host.emissions.push(value);
      if (host.frame === undefined)
        host.frame = requestAnimationFrame(() => {
          host.frame = undefined;
          if (generation === host.generation) applyStream(host);
        });
    },
    error: (cause) => {
      if (!active()) return;
      state.ended = true;
      computeError.call(host, cause);
    },
    complete: () => {
      if (!active()) return;
      state.ended = true;
      host.streamDone = true;
      applyStream(host);
      host.onStreamComplete?.();
    },
  };
}

/** Subscribes to a subscribable source and stores its stop function. */
function subscribeSource(host: H, source: WarDataViewSubscribable, observer: WarDataViewObserver, generation: number, state: StreamState): void {
  const subscription = source.subscribe(observer);
  let disposed = false;
  const stop = () => {
    if (disposed) return;
    disposed = true;
    state.ended = true;
    if (typeof subscription === 'function') subscription();
    else subscription.unsubscribe();
  };
  if (generation !== host.generation || !host.isConnected) stop();
  else host.stopStream = stop;
}

/** Binds a streaming source and applies its emissions to the rows. */
export function handleBindStream(
this: H,
  source: WarDataViewSubscribable | AsyncIterable<WarDataViewEmission>,
): void {
  detachSource(this);
  const generation = this.generation;
  const state: StreamState = { ended: false };
  this.streamDone = false;
  setLoadState(this, 'loading', 'stream');
  const observer = createStreamObserver(this, generation, state);
  const active = () =>
    generation === this.generation && this.isConnected && !state.ended;
  try {
    if ('subscribe' in source) {
      subscribeSource(this, source, observer, generation, state);
    } else {
      const iterator = source[Symbol.asyncIterator]();
      this.stopStream = () => {
        state.ended = true;
        void iterator.return?.().catch(() => undefined);
      };
      applyBindStream(active, iterator, observer);
    }
  } catch (cause) {
    observer.error(cause);
  }
}

/** Computes error for bindStream. */
function computeError(this: H, cause: unknown) {
  this.emissions = [];
  const error = normalizeError(cause);
  this.onStreamError?.(error);
  this.onError?.(error);
  handleFail(this, error);
}

/** Applies bind stream for bindStream. */
function applyBindStream(active: () => boolean, iterator: AsyncIterator<WarDataViewEmission>, observer: WarDataViewObserver) {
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
