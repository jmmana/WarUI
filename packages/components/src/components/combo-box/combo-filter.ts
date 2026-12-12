/** Matching modes the fast filter understands. */
export type FastMode = 'contains' | 'startsWith' | 'wordStart' | 'fuzzy';

export interface FoldOptions {
  caseSensitive?: boolean;
  ignoreDiacritics?: boolean;
}

/** Normalizes text once so the hot loop can compare plain strings. */
export function foldText(text: string, options: FoldOptions = {}): string {
  let out = text.normalize('NFKC');
  if (options.ignoreDiacritics)
    out = out.normalize('NFD').replace(/\p{M}/gu, '');
  return options.caseSensitive ? out : out.toLowerCase();
}

/** Whether a folded label matches a folded query. */
export function matchFolded(
  label: string,
  query: string,
  mode: FastMode,
): boolean {
  if (query === '') return true;
  switch (mode) {
    case 'startsWith':
      return label.startsWith(query);
    case 'wordStart':
      return (
        label.startsWith(query) ||
        label.includes(` ${query}`) ||
        label.includes(`-${query}`)
      );
    case 'fuzzy': {
      let at = 0;
      for (const ch of query) {
        at = label.indexOf(ch, at);
        if (at < 0) return false;
        at += 1;
      }
      return true;
    }
    default:
      return label.includes(query);
  }
}

/** Indices of the labels that match, searching only `among` when it is given. */
export function filterLabels(
  labels: readonly string[],
  query: string,
  mode: FastMode,
  among?: readonly number[],
): number[] {
  const out: number[] = [];
  if (among) {
    for (const i of among)
      if (matchFolded(labels[i] ?? '', query, mode)) out.push(i);
    return out;
  }
  for (let i = 0; i < labels.length; i += 1)
    if (matchFolded(labels[i]!, query, mode)) out.push(i);
  return out;
}

export interface FilterOutcome {
  indices: readonly number[];
  /** The answer was already in the cache. */
  cached: boolean;
  /** The query it was narrowed from, when an earlier result was reused. */
  narrowedFrom: string | undefined;
  /** How many labels were examined. */
  examined: number;
  ms: number;
}

/**
 * Remembers results per query. Extending the query only searches the previous
 * result, because every mode here is monotone: a longer query matches a subset.
 */
export class FilterCache {
  private readonly entries = new Map<string, readonly number[]>();

  constructor(private limit = 50) {}

  get size(): number {
    return this.entries.size;
  }

  setLimit(limit: number): void {
    this.limit = Math.max(1, Math.floor(limit) || 1);
    this.trim();
  }

  clear(): void {
    this.entries.clear();
  }

  private trim(): void {
    while (this.entries.size > this.limit) {
      const oldest = this.entries.keys().next();
      if (oldest.done) return;
      this.entries.delete(oldest.value);
    }
  }

  search(
    labels: readonly string[],
    query: string,
    mode: FastMode,
    memoize = true,
  ): FilterOutcome {
    const started = performance.now();
    const key = `${mode}\u0000${query}`;
    const hit = memoize ? this.entries.get(key) : undefined;
    if (hit) {
      this.entries.delete(key);
      this.entries.set(key, hit);
      return {
        indices: hit,
        cached: true,
        narrowedFrom: undefined,
        examined: 0,
        ms: performance.now() - started,
      };
    }
    let base: readonly number[] | undefined;
    let from: string | undefined;
    if (memoize)
      for (let n = query.length - 1; n > 0; n -= 1) {
        const prefix = this.entries.get(`${mode}\u0000${query.slice(0, n)}`);
        if (prefix) {
          base = prefix;
          from = query.slice(0, n);
          break;
        }
      }
    const indices = filterLabels(labels, query, mode, base);
    if (memoize) {
      this.entries.set(key, indices);
      this.trim();
    }
    return {
      indices,
      cached: false,
      narrowedFrom: from,
      examined: base ? base.length : labels.length,
      ms: performance.now() - started,
    };
  }
}

/** Yields to the browser so input and paint can run between chunks. */
export function yieldToMain(): Promise<void> {
  const sched = (globalThis as { scheduler?: { yield?: () => Promise<void> } })
    .scheduler;
  if (sched?.yield) return sched.yield();
  return new Promise((resolve) => setTimeout(resolve, 0));
}

export interface IndexOptions extends FoldOptions {
  chunkSize?: number;
  frameBudgetMs?: number;
  onProgress?: (done: number, total: number) => void;
  yieldNow?: () => Promise<void>;
  now?: () => number;
}

/**
 * Builds the folded search keys in slices that fit a frame budget. Until it
 * finishes, `labels` holds the part that is ready, so a search over it is
 * already useful.
 */
export class IncrementalIndex {
  readonly labels: string[] = [];
  private token = 0;
  ready = false;
  longestSliceMs = 0;
  slices = 0;

  constructor(private readonly source: readonly string[]) {}

  get total(): number {
    return this.source.length;
  }

  cancel(): void {
    this.token += 1;
  }

  async build(options: IndexOptions = {}): Promise<void> {
    const mine = ++this.token;
    const now = options.now ?? (() => performance.now());
    const chunk = Math.max(1, Math.floor(options.chunkSize ?? 5000));
    const budget = Math.max(1, options.frameBudgetMs ?? 8);
    const pause = options.yieldNow ?? yieldToMain;
    this.labels.length = 0;
    this.ready = false;
    let started = now();
    for (let i = 0; i < this.source.length; i += 1) {
      this.labels.push(foldText(this.source[i]!, options));
      const full = (i + 1) % chunk === 0;
      if (full || i === this.source.length - 1) {
        const spent = now() - started;
        this.longestSliceMs = Math.max(this.longestSliceMs, spent);
        this.slices += 1;
        options.onProgress?.(i + 1, this.source.length);
        if (spent >= budget || full) {
          await pause();
          if (mine !== this.token) return;
          started = now();
        }
      }
    }
    if (mine === this.token) this.ready = true;
  }
}

/** Packs labels into one transferable buffer: no per-string cloning. */
export function packLabels(labels: readonly string[]): ArrayBuffer {
  return new TextEncoder().encode(labels.join('\u0000')).buffer;
}

export function unpackLabels(buffer: ArrayBuffer): string[] {
  return new TextDecoder().decode(buffer).split('\u0000');
}

/** What the worker is sent. */
export type WorkerRequest =
  | { type: 'load'; labels: ArrayBuffer }
  | { type: 'filter'; id: number; query: string; mode: FastMode };

/** What the worker answers. */
export type WorkerResponse =
  | { type: 'ready'; count: number }
  | { type: 'result'; id: number; indices: number[]; ms: number };

/** The minimal worker surface; a real `Worker` and test doubles both fit. */
export interface WorkerLike {
  postMessage(message: unknown, transfer?: Transferable[]): void;
  addEventListener(type: 'message', listener: (e: MessageEvent) => void): void;
  addEventListener(type: 'error', listener: (e: Event) => void): void;
  terminate(): void;
}

/** The worker-side behaviour, shared with the tests and the in-page fallback. */
export function workerBrain(post: (message: WorkerResponse) => void) {
  let labels: string[] = [];
  return (request: WorkerRequest): void => {
    if (request.type === 'load') {
      labels = unpackLabels(request.labels);
      post({ type: 'ready', count: labels.length });
      return;
    }
    const started = performance.now();
    const indices = filterLabels(labels, request.query, request.mode);
    post({
      type: 'result',
      id: request.id,
      indices,
      ms: performance.now() - started,
    });
  };
}

/**
 * Talks to a filter worker. Requests carry ids and an answer for an older request
 * is dropped, so a slow worker can never overwrite a newer result.
 */
export class FilterWorkerClient {
  private worker: WorkerLike | undefined;
  private latest = 0;
  private waiting = new Map<number, (r: WorkerResponse | undefined) => void>();
  dropped = 0;
  roundTripMs = 0;

  constructor(
    private readonly create: () => WorkerLike,
    private readonly onError: (reason: unknown) => void,
  ) {}

  get alive(): boolean {
    return this.worker !== undefined;
  }

  load(labels: readonly string[]): void {
    this.terminate();
    try {
      this.worker = this.create();
    } catch (error) {
      this.onError(error);
      return;
    }
    this.worker.addEventListener('message', (event) => {
      const data = event.data as WorkerResponse;
      if (data.type !== 'result') return;
      if (data.id !== this.latest) {
        this.dropped += 1;
        return;
      }
      this.waiting.get(data.id)?.(data);
      this.waiting.delete(data.id);
    });
    this.worker.addEventListener('error', (event) => this.onError(event));
    const buffer = packLabels(labels);
    this.worker.postMessage({ type: 'load', labels: buffer }, [buffer]);
  }

  /** Resolves with the matching indices, or `undefined` when the request became stale. */
  filter(query: string, mode: FastMode): Promise<number[] | undefined> {
    const worker = this.worker;
    if (!worker) return Promise.resolve(undefined);
    for (const stale of this.waiting.values()) stale(undefined);
    this.waiting.clear();
    const id = ++this.latest;
    const sent = performance.now();
    return new Promise((resolve) => {
      this.waiting.set(id, (r) => {
        if (r?.type !== 'result') return resolve(undefined);
        this.roundTripMs = performance.now() - sent;
        resolve(r.indices);
      });
      worker.postMessage({ type: 'filter', id, query, mode });
    });
  }

  terminate(): void {
    this.worker?.terminate();
    this.worker = undefined;
    for (const stale of this.waiting.values()) stale(undefined);
    this.waiting.clear();
  }
}
