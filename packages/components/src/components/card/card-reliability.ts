import { devWarn } from '../../base/dev-warn.js';
import { safeMediaUrl } from './card-layout.js';

// ---- clock (CARD-A11-F09, F11) ----

/**
 * Time source of the card. Metrics and the double-activate window read it, so a
 * test can freeze it (`freeze(0)`) and get identical numbers on every run.
 */
export const cardClock = {
  /** Fixed value while frozen, otherwise `undefined`. */
  frozen: undefined as number | undefined,
  /** How many times the real clock was read; stays 0 while metrics are off. */
  reads: 0,
  now(): number {
    this.reads += 1;
    if (this.frozen !== undefined) return this.frozen;
    return typeof performance === 'object' && performance
      ? performance.now()
      : Date.now();
  },
  /** The fixed value of a deterministic card: the frozen time, or 0. */
  fixed(): number {
    return this.frozen ?? 0;
  },
  freeze(value = 0): void {
    this.frozen = value;
  },
  thaw(): void {
    this.frozen = undefined;
  },
  reset(): void {
    this.frozen = undefined;
    this.reads = 0;
  },
};

// ---- feature detection (CARD-A11-F12) ----

export type CardApi =
  | 'resizeObserver'
  | 'intersectionObserver'
  | 'mutationObserver'
  | 'animate'
  | 'matchMedia';

const missing = new Map<CardApi, string>();
const logged = new Set<CardApi>();

/** APIs found missing, unusable or throwing since the last reset. */
export function missingApis(): CardApi[] {
  return [...missing.keys()];
}

/** Why an API is considered missing (`absent`, `partial` or `throws`). */
export function missingReason(api: CardApi): string | undefined {
  return missing.get(api);
}

/** Records a missing API and logs it once (in development mode only). */
export function noteMissing(api: CardApi, reason: string, loud: boolean): void {
  missing.set(api, reason);
  if (!loud || logged.has(api)) return;
  logged.add(api);
  devWarn(
    'war-card',
    `${api} is ${reason}; the card keeps working with reduced features.`,
    true,
  );
}

/** Forgets what was detected, so the next check starts fresh (a feature may have appeared). */
export function resetCapabilities(): void {
  missing.clear();
  logged.clear();
}

/**
 * Creates an observer without ever throwing. Returns `undefined` when the API
 * is absent, lacks the listed methods or throws from its constructor.
 */
export function tryObserver<T extends object>(
  api: CardApi,
  available: boolean,
  create: () => T,
  methods: readonly string[],
  loud: boolean,
): T | undefined {
  if (!available) {
    noteMissing(api, 'absent', loud);
    return undefined;
  }
  try {
    const observer = create();
    if (
      !observer ||
      methods.some(
        (name) =>
          typeof (observer as Record<string, unknown>)[name] !== 'function',
      )
    ) {
      noteMissing(api, 'partial', loud);
      return undefined;
    }
    missing.delete(api);
    return observer;
  } catch {
    noteMissing(api, 'throws', loud);
    return undefined;
  }
}

/** Starts watching without throwing; returns whether the observer accepted the target. */
export function tryObserve(
  api: CardApi,
  observer: { observe(...args: never[]): void; disconnect(): void },
  observe: () => void,
  loud: boolean,
): boolean {
  try {
    observe();
    return true;
  } catch {
    try {
      observer.disconnect();
    } catch {
      /* already unusable */
    }
    noteMissing(api, 'throws', loud);
    return false;
  }
}

// ---- scheduling (CARD-A11-F02, F10) ----

/** Reads and writes of one animated expand or collapse, kept apart so a batch never thrashes layout. */
export interface CardAnimationJob {
  read(): unknown;
  write(measured: unknown): void;
  fail?(error: unknown): void;
}

interface QueueEntry {
  card: object;
  run: () => void;
  since: number;
}

function defaultFrame(callback: () => void): () => void {
  if (typeof requestAnimationFrame === 'function') {
    const handle = requestAnimationFrame(callback);
    return () => {
      if (typeof cancelAnimationFrame === 'function')
        cancelAnimationFrame(handle);
    };
  }
  const handle = setTimeout(callback, 16);
  return () => clearTimeout(handle);
}

/**
 * Batches the animation work of cards into one frame (reads, then writes) and
 * limits how many cards may be expanding at once; the others wait in a queue.
 */
export class CardScheduler {
  /** Cards allowed to expand at the same time; 0 disables the limit. */
  limit = 0;
  /** Waiting cards beyond this number expand at once instead of queueing. */
  maxQueue = 1000;
  /** Requests the next frame and returns a canceller; replace it in tests. */
  frame: (callback: () => void) => () => void = defaultFrame;
  readonly stats = {
    flushes: 0,
    jobs: 0,
    coalesced: 0,
    reads: 0,
    writes: 0,
    started: 0,
    queued: 0,
    peakQueue: 0,
    overflow: 0,
  };
  private readonly jobs = new Map<object, CardAnimationJob>();
  private cancelFlush: (() => void) | undefined;
  private queue: QueueEntry[] = [];
  private readonly running = new Map<object, (() => void) | undefined>();

  /** Cards waiting for an expand slot, in order. */
  get waiting(): readonly object[] {
    return this.queue.map((entry) => entry.card);
  }

  /** Cards that hold an expand slot now. */
  get active(): number {
    return this.running.size;
  }

  /** Milliseconds a waiting card has been queued (0 when it is not queued). */
  waited(card: object, now: number): number {
    const entry = this.queue.find((item) => item.card === card);
    return entry ? Math.max(0, now - entry.since) : 0;
  }

  /** Whether the card is queued or holds a slot. */
  has(card: object): boolean {
    return (
      this.jobs.has(card) ||
      this.running.has(card) ||
      this.queue.some((entry) => entry.card === card)
    );
  }

  isQueued(card: object): boolean {
    return this.queue.some((entry) => entry.card === card);
  }

  /**
   * Runs `run` when a slot is free; otherwise queues it. Returns `true` when it
   * ran now. A card already waiting stays where it is.
   */
  request(
    card: object,
    run: () => void,
    options: { immediate?: boolean; now?: number } = {},
  ): boolean {
    if (this.isQueued(card)) return false;
    const limit = Math.floor(this.limit);
    const free = !(limit > 0) || this.running.size < limit;
    if (options.immediate || free || this.queue.length >= this.maxQueue) {
      if (!options.immediate && !free) this.stats.overflow += 1;
      this.begin(card, run, options.immediate === true);
      return true;
    }
    this.queue.push({ card, run, since: options.now ?? 0 });
    this.stats.queued += 1;
    this.stats.peakQueue = Math.max(this.stats.peakQueue, this.queue.length);
    return false;
  }

  private begin(card: object, run: () => void, immediate: boolean): void {
    this.stats.started += 1;
    // Immediate expands do not hold a slot, so they never starve the queue.
    // The slot is held until the card reports the end of its expand (`settle` / `settleLater`),
    // which includes the animation; a throwing `run` releases it at once.
    if (!immediate) this.running.set(card, undefined);
    try {
      run();
    } catch (error) {
      if (!immediate) this.settle(card);
      throw error;
    }
  }

  /** Whether animation work of the card waits for the next frame. */
  hasJob(card: object): boolean {
    return this.jobs.has(card);
  }

  /** The card finished expanding: its slot is released on the next frame and the queue advances. */
  settleLater(card: object): void {
    if (!this.running.has(card)) return;
    this.running.get(card)?.();
    this.running.set(
      card,
      this.frame(() => this.settle(card)),
    );
  }

  /** Frees the slot of `card` at once and starts the next waiting cards. */
  settle(card: object): void {
    if (!this.running.has(card)) return;
    this.running.get(card)?.();
    this.running.delete(card);
    this.pump();
  }

  private pump(): void {
    while (
      this.queue.length > 0 &&
      (!(Math.floor(this.limit) > 0) || this.running.size < this.limit)
    ) {
      const next = this.queue.shift()!;
      this.begin(next.card, next.run, false);
    }
  }

  /** Removes a card from the queue; returns whether it was waiting. */
  dequeue(card: object): boolean {
    const before = this.queue.length;
    this.queue = this.queue.filter((entry) => entry.card !== card);
    return this.queue.length !== before;
  }

  /** Drops everything the scheduler holds for a card (disconnect). */
  forget(card: object): void {
    this.dequeue(card);
    this.jobs.delete(card);
    if (this.running.has(card)) {
      this.running.get(card)?.();
      this.running.delete(card);
      this.pump();
    }
    if (this.jobs.size === 0) this.stopFlush();
  }

  /** Adds animation work to the next frame; a second job of the same card replaces the first. */
  schedule(card: object, job: CardAnimationJob): void {
    if (this.jobs.has(card)) this.stats.coalesced += 1;
    this.jobs.set(card, job);
    this.stats.jobs += 1;
    this.cancelFlush ??= this.frame(() => this.flush());
  }

  private stopFlush(): void {
    this.cancelFlush?.();
    this.cancelFlush = undefined;
  }

  /** Runs every pending job: all reads first, then all writes. */
  flush(): void {
    this.cancelFlush = undefined;
    const batch = [...this.jobs];
    this.jobs.clear();
    if (batch.length === 0) return;
    this.stats.flushes += 1;
    const measured = new Map<object, unknown>();
    const failed = new Set<object>();
    for (const [card, job] of batch) {
      try {
        measured.set(card, job.read());
        this.stats.reads += 1;
      } catch (error) {
        failed.add(card);
        job.fail?.(error);
      }
    }
    for (const [card, job] of batch) {
      if (failed.has(card)) continue;
      try {
        job.write(measured.get(card));
        this.stats.writes += 1;
      } catch (error) {
        job.fail?.(error);
      }
    }
  }

  /** Back to the defaults: no limit, empty queue, real frames, zeroed statistics. */
  reset(): void {
    this.stopFlush();
    for (const cancel of this.running.values()) cancel?.();
    this.running.clear();
    this.queue = [];
    this.jobs.clear();
    this.limit = 0;
    this.maxQueue = 1000;
    this.frame = defaultFrame;
    for (const key of Object.keys(this.stats) as (keyof typeof this.stats)[])
      this.stats[key] = 0;
  }
}

/** The scheduler shared by every card of the page. */
export const cardScheduler = new CardScheduler();

// ---- deterministic ids (CARD-A11-F11) ----

let deterministicCounter = 0;

/** Next id of a deterministic card; `resetCardIds()` restarts the sequence. */
export function nextDeterministicId(): string {
  return `war-card-t${++deterministicCounter}`;
}

export function resetCardIds(): void {
  deterministicCounter = 0;
}

// ---- test helpers (CARD-A11-F06) ----

export const CARD_TEST_PARTS = [
  'toggle',
  'header',
  'body',
  'footer',
  'actions',
  'media',
  'fallback',
  'retry',
] as const;

export type CardTestPart = (typeof CARD_TEST_PARTS)[number];

/** Every element whose `data-testid` is `id`, in document order, including those in open shadow roots. */
export function findByTestId(root: ParentNode, id: string): HTMLElement[] {
  const found: HTMLElement[] = [];
  const visit = (scope: ParentNode): void => {
    for (const element of scope.querySelectorAll<HTMLElement>('*')) {
      if (element.getAttribute('data-testid') === id) found.push(element);
      if (element.shadowRoot) visit(element.shadowRoot);
    }
  };
  visit(root);
  return found;
}

// ---- lazy content (CARD-A11-F05) ----

const LAZY_SELECTOR = '[data-lazy-src],[data-lazy-srcset]';

/** Heavy light-DOM media that waits for `data-lazy-src` / `data-lazy-srcset` to be applied. */
export function lazyTargets(host: Element): HTMLElement[] {
  return [...host.querySelectorAll<HTMLElement>(LAZY_SELECTOR)];
}

/** Applies (`true`) or removes (`false`) the deferred `src` and `srcset`; unsafe URLs are never applied. */
export function swapLazy(host: Element, realise: boolean): number {
  let touched = 0;
  for (const element of lazyTargets(host)) {
    for (const [data, attr] of [
      ['lazySrc', 'src'],
      ['lazySrcset', 'srcset'],
    ] as const) {
      const value = element.dataset[data];
      if (value === undefined) continue;
      if (realise) {
        const safe =
          attr === 'src'
            ? safeMediaUrl(value)
            : value
                  .split(',')
                  .every((part) => safeMediaUrl(part.trim().split(/\s+/)[0]))
              ? value
              : undefined;
        if (safe === undefined) continue;
        element.setAttribute(attr, safe);
        element.removeAttribute('data-lazy-state');
        element.setAttribute('data-lazy-state', 'loading');
      } else {
        element.removeAttribute(attr);
        element.removeAttribute('data-lazy-state');
      }
      touched += 1;
    }
  }
  return touched;
}

// ---- metrics (CARD-A11-F09) ----

export interface CardMetrics {
  type: 'expand' | 'collapse';
  /** Time from the request to the finished render. */
  renderMs: number;
  /** Duration of the body animation (0 without one). */
  animationMs: number;
  /** Time spent waiting in the expand queue. */
  queuedMs: number;
  /** Request to end of work. */
  totalMs: number;
  /** Scroll height of the body in pixels (0 when it is not measured). */
  contentHeight: number;
  animated: boolean;
  reducedMotion: boolean;
}

export interface CardPerf {
  /** Template evaluations since the card was created. */
  renders: number;
  /** Update cycles (`update()` runs) since the card was created. */
  updates: number;
  /** Times a size or position was read from the layout. */
  layoutReads: number;
  /** Raw size notifications received. */
  resizeEvents: number;
  /** Size notifications that were acted on (the rest were coalesced or unchanged). */
  resizeHandled: number;
}

export interface CardResourceReport {
  timers: number;
  observers: number;
  listeners: number;
  scheduled: number;
  cached: number;
}
