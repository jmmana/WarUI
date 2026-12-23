import type { WarPivotGridRecord } from './pivot-schema.js';
import type { WarPivotGridChanges } from './pivot-engine.js';

// ------------------------------------------------------------------ stream

export type WarPivotGridStreamMessage =
  | { type: 'upsert'; record: WarPivotGridRecord }
  | { type: 'remove'; key: unknown };


export interface PivotStreamOptions {
  flushInterval?: number;
  maxBatchSize?: number;
  /** Buffer limit. Default 10000. */
  maxBuffer?: number;
  overflowPolicy?: 'drop-oldest' | 'drop-newest' | 'coalesce';
  recordKey: string;
  /** Receives one batch. */
  apply(messages: WarPivotGridStreamMessage[]): void;
  onStatus?(status: WarPivotGridStreamStatus): void;
}


export interface WarPivotGridStreamStatus {
  buffered: number;
  dropped: number;
  /** Milliseconds the oldest buffered message has waited. */
  lag: number;
  paused: boolean;
}


/** Buffers stream messages and flushes them in batches. */
export class PivotStream {
  private buffer: WarPivotGridStreamMessage[] = [];
  private coalesced = new Map<unknown, WarPivotGridStreamMessage>();
  private timer: ReturnType<typeof setTimeout> | undefined;
  private dropped = 0;
  private oldest = 0;
  private paused = false;
  private readonly opts: Required<Omit<PivotStreamOptions, 'onStatus'>> &
    Pick<PivotStreamOptions, 'onStatus'>;

  constructor(options: PivotStreamOptions) {
    this.opts = {
      flushInterval: 100,
      maxBatchSize: 500,
      maxBuffer: 10000,
      overflowPolicy: 'coalesce',
      ...options,
    };
  }

  private keyOf(m: WarPivotGridStreamMessage): unknown {
    return m.type === 'upsert' ? m.record[this.opts.recordKey] : m.key;
  }

  private get size(): number {
    return this.opts.overflowPolicy === 'coalesce'
      ? this.coalesced.size
      : this.buffer.length;
  }

  push(message: WarPivotGridStreamMessage): void {
    if (!this.size) this.oldest = Date.now();
    if (this.opts.overflowPolicy === 'coalesce') {
      const k = this.keyOf(message);
      this.coalesced.delete(k);
      this.coalesced.set(k, message);
    } else if (this.buffer.length >= this.opts.maxBuffer) {
      this.dropped += 1;
      if (this.opts.overflowPolicy === 'drop-oldest') {
        this.buffer.shift();
        this.buffer.push(message);
      }
    } else this.buffer.push(message);
    this.schedule();
  }

  private schedule(): void {
    if (this.timer !== undefined || this.paused) return;
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.flush();
    }, this.opts.flushInterval);
  }

  /** Sends up to `maxBatchSize` buffered messages. */
  flush(): void {
    if (this.paused || !this.size) return;
    const source =
      this.opts.overflowPolicy === 'coalesce'
        ? [...this.coalesced.values()]
        : this.buffer;
    const batch = source.slice(0, this.opts.maxBatchSize);
    if (this.opts.overflowPolicy === 'coalesce')
      for (const m of batch) this.coalesced.delete(this.keyOf(m));
    else this.buffer = this.buffer.slice(batch.length);
    this.opts.apply(batch);
    this.status();
    if (this.size) {
      this.oldest = Date.now();
      this.schedule();
    }
  }

  status(): WarPivotGridStreamStatus {
    const s = {
      buffered: this.size,
      dropped: this.dropped,
      lag: this.size ? Date.now() - this.oldest : 0,
      paused: this.paused,
    };
    this.opts.onStatus?.(s);
    return s;
  }

  pause(): void {
    this.paused = true;
    clearTimeout(this.timer);
    this.timer = undefined;
    this.status();
  }

  resume(): void {
    this.paused = false;
    this.status();
    if (this.size) this.schedule();
  }

  dispose(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
    this.buffer = [];
    this.coalesced.clear();
  }
}


/** Turns messages into one change set, deciding add or update by key. */
export function streamToChanges(
  messages: readonly WarPivotGridStreamMessage[],
  recordKey: string,
  exists: (key: unknown) => boolean,
): WarPivotGridChanges {
  const add: WarPivotGridRecord[] = [];
  const update: WarPivotGridRecord[] = [];
  const remove: unknown[] = [];
  const pending = new Set<unknown>();
  for (const m of messages) {
    if (m.type === 'remove') {
      if (exists(m.key) && !remove.includes(m.key)) remove.push(m.key);
      continue;
    }
    const k = m.record[recordKey];
    if (exists(k) || pending.has(k)) {
      const i = add.findIndex((r) => r[recordKey] === k);
      if (i >= 0) add[i] = m.record;
      else update.push(m.record);
    } else {
      add.push(m.record);
      pending.add(k);
    }
  }
  return { add, update, remove };
}
