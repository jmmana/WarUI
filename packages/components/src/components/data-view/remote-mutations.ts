import type { WarDataViewItem, WarDataViewDataProvider, WarDataViewKey, WarDataViewSubscribable, WarDataViewEmission, WarDataViewObserver } from './types.js';
import { normalizeError } from './errors.js';
import type { H } from './remote-request.js';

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
      const previous = keys[index];
      if (previous !== undefined && next !== previous) replaced.push([previous, next]);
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
    this.settle('add', keys, 'rollback', normalizeError(cause));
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
    saved.forEach((item, index) => {
      const key = keys[index];
      if (key !== undefined) this.baseline.set(key, item);
    });
    this.localUpdate(
      saved.filter((_, index) => (this.pending.get(keys[index] as WarDataViewKey) ?? 0) <= 1),
      true,
    );
    this.settle('update', keys, 'commit');
  } catch (cause) {
    this.settle('update', keys, 'rollback', normalizeError(cause));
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
    this.settle('remove', keys, 'rollback', normalizeError(cause));
  }
}


type StreamState = { ended: boolean };

/** Builds the observer that queues emissions and reports errors/completion. */
function makeStreamObserver(host: H, generation: number, state: StreamState): WarDataViewObserver {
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
          if (generation === host.generation) host.flushStream();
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
      host.flushStream();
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

export function bindStream(
this: H,
  source: WarDataViewSubscribable | AsyncIterable<WarDataViewEmission>,
): void {
  this.detachSource();
  const generation = this.generation;
  const state: StreamState = { ended: false };
  this.streamDone = false;
  this.setLoadState('loading', 'stream');
  const observer = makeStreamObserver(this, generation, state);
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
  this.fail(error);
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
