import { TimeFormatterCache } from './time-perf-caches.js';

// ---- F10: disabled-range index -----------------------------------------------

export class TimeDisabledIndex {
  private readonly merged: [number, number][];
  checks = 0;
  constructor(ranges: readonly (readonly [number, number])[]) {
    const sorted = ranges
      .map(([a, b]) => [Math.min(a, b), Math.max(a, b)] as [number, number])
      .sort((x, y) => x[0] - y[0]);
    this.merged = [];
    for (const r of sorted) {
      const last = this.merged[this.merged.length - 1];
      if (last && r[0] <= last[1] + 1) last[1] = Math.max(last[1], r[1]);
      else this.merged.push([...r]);
    }
  }
  get rangeCount(): number {
    return this.merged.length;
  }
  /** O(log n) test; minutes after midnight. */
  isDisabled(minute: number): boolean {
    this.checks += 1;
    let lo = 0;
    let hi = this.merged.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const [a, b] = this.merged[mid]!;
      if (minute < a) hi = mid - 1;
      else if (minute > b) lo = mid + 1;
      else return true;
    }
    return false;
  }
}


// ---- F11: render counter ------------------------------------------------------

export class TimeRenderCounter {
  private readonly counts = new Map<string, number>();
  constructor(public enabled = true) {}
  hit(id: string): void {
    if (this.enabled) this.counts.set(id, (this.counts.get(id) ?? 0) + 1);
  }
  get(id: string): number {
    return this.counts.get(id) ?? 0;
  }
  snapshot(): Record<string, number> {
    return Object.fromEntries(this.counts);
  }
  reset(): void {
    this.counts.clear();
  }
}


// ---- F12: memoized slot generation -------------------------------------------

export interface TimeSlotKey {
  step: number;
  minTime?: string;
  maxTime?: string;
  locale?: string;
  disabledRanges?: readonly (readonly [number, number])[];
}

export class TimeSlotMemo {
  generations = 0;
  private key = '';
  private slots: readonly number[] = [];
  get(k: TimeSlotKey): readonly number[] {
    const key = JSON.stringify([
      k.step,
      k.minTime,
      k.maxTime,
      k.locale,
      k.disabledRanges,
    ]);
    if (key === this.key) return this.slots;
    const toMin = (t: string | undefined, d: number) => {
      const m = /^(\d{2}):(\d{2})$/.exec(t ?? '');
      return m ? Number(m[1]) * 60 + Number(m[2]) : d;
    };
    const index = new TimeDisabledIndex(k.disabledRanges ?? []);
    const out: number[] = [];
    for (
      let m = toMin(k.minTime, 0);
      m <= toMin(k.maxTime, 1439);
      m += Math.max(1, k.step)
    )
      if (!index.isDisabled(m)) out.push(m);
    this.key = key;
    this.slots = out;
    this.generations += 1;
    return out;
  }
}


// ---- F13: input scheduler -----------------------------------------------------

export class TimeInputScheduler {
  parseCalls = 0;
  updates = 0;
  private pending: string | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  constructor(
    private readonly mode: 'frame' | 'debounce' | 'blur',
    private readonly debounceMs: number,
    private readonly parse: (text: string) => unknown,
    private readonly raf: (cb: () => void) => void = (cb) =>
      void setTimeout(cb, 16),
  ) {}
  type(text: string): void {
    if (this.mode === 'blur') {
      this.pending = text;
      return;
    }
    if (this.mode === 'debounce') {
      this.pending = text;
      if (this.timer) clearTimeout(this.timer);
      this.timer = setTimeout(() => this.flush(), this.debounceMs);
      return;
    }
    const scheduled = this.pending !== undefined;
    this.pending = text;
    if (!scheduled) this.raf(() => this.flush());
  }
  blur(): void {
    this.flush();
  }
  flush(): void {
    if (this.pending === undefined) return;
    const text = this.pending;
    this.pending = undefined;
    this.parseCalls += 1;
    this.parse(text);
    this.updates += 1;
  }
}


// ---- F14: layout batching -----------------------------------------------------

export class TimeLayoutBatcher {
  reflows = 0;
  private reads: (() => void)[] = [];
  private writes: (() => void)[] = [];
  measure(fn: () => void): void {
    this.reads.push(fn);
  }
  mutate(fn: () => void): void {
    this.writes.push(fn);
  }
  /** Runs every read before any write, so the whole batch costs at most one layout. */
  flush(): void {
    if (this.reads.length > 0) this.reflows += 1;
    this.reads.splice(0).forEach((f) => f());
    this.writes.splice(0).forEach((f) => f());
  }
}


// ---- F15: reserved width ------------------------------------------------------

/** Returns the widest rendered width in characters of a time in a locale. */
export function getTimeReservedWidth(
  locale: string,
  hourCycle: 'h11' | 'h12' | 'h23' | 'h24' = 'h23',
  seconds = false,
): number {
  const cache = new TimeFormatterCache();
  let widest = 0;
  for (const m of [0, 9 * 60 + 8, 12 * 60 + 38, 23 * 60 + 59])
    widest = Math.max(
      widest,
      cache
        .get(locale, {
          hour: '2-digit',
          minute: '2-digit',
          ...(seconds ? { second: '2-digit' } : {}),
          hourCycle,
        })
        .format(Date.UTC(2024, 0, 1, 0, m)).length,
    );
  return widest + 2;
}
