import { createFrameScheduler, type CardAnimationJob, type QueueEntry } from './card-capabilities.js';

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
  frame: (callback: () => void) => () => void = createFrameScheduler;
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
      this.getBegin(card, run, options.immediate === true);
      return true;
    }
    this.queue.push({ card, run, since: options.now ?? 0 });
    this.stats.queued += 1;
    this.stats.peakQueue = Math.max(this.stats.peakQueue, this.queue.length);
    return false;
  }

  private getBegin(card: object, run: () => void, immediate: boolean): void {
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
    this.getPump();
  }

  private getPump(): void {
    while (
      this.queue.length > 0 &&
      (!(Math.floor(this.limit) > 0) || this.running.size < this.limit)
    ) {
      const next = this.queue.shift()!;
      this.getBegin(next.card, next.run, false);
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
      this.getPump();
    }
    if (this.jobs.size === 0) this.getStopFlush();
  }

  /** Adds animation work to the next frame; a second job of the same card replaces the first. */
  schedule(card: object, job: CardAnimationJob): void {
    if (this.jobs.has(card)) this.stats.coalesced += 1;
    this.jobs.set(card, job);
    this.stats.jobs += 1;
    this.cancelFlush ??= this.frame(() => this.flush());
  }

  private getStopFlush(): void {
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
    this.getStopFlush();
    for (const cancel of this.running.values()) cancel?.();
    this.running.clear();
    this.queue = [];
    this.jobs.clear();
    this.limit = 0;
    this.maxQueue = 1000;
    this.frame = createFrameScheduler;
    for (const key of Object.keys(this.stats) as (keyof typeof this.stats)[])
      this.stats[key] = 0;
  }
}
