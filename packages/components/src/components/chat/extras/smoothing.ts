/** Smoothed streaming cadence (CHAT-A02-F08): releases bursty text at a steady, backlog-adaptive rate. */
export interface StreamSmootherOptions {
  /** Base release rate in characters per second. */
  rate?: number;
  /** Longest the visible text may lag the received text, in milliseconds. */
  maxLag?: number;
  /** Time in which the remaining buffer is shown after the stream ended. */
  flushWithin?: number;
}

const keepPairs = (text: string, end: number): number => {
  const code = text.charCodeAt(end - 1);
  return end < text.length && code >= 0xd800 && code <= 0xdbff ? end + 1 : end;
};

export function createStreamSmoother(options: StreamSmootherOptions = {}) {
  let rate = options.rate ?? 60;
  let maxLag = options.maxLag ?? 1000;
  const flushWithin = options.flushWithin ?? 250;
  let received = '';
  let shown = 0;
  let credit = 0;
  let ended = false;
  let enabled = true;
  let clock = 0;
  let endDue = Number.POSITIVE_INFINITY;
  /** Each received chunk must be fully shown by its due time (receive time plus maxLag). */
  const deadlines: { upTo: number; due: number }[] = [];
  return {
    /** Adds received text. */
    push(text: string): void {
      received += text;
      if (text) deadlines.push({ upTo: received.length, due: clock + maxLag });
      if (!enabled) shown = received.length;
    },
    /** Marks the stream as finished; the buffer is flushed within `flushWithin`. */
    end(): void {
      ended = true;
      endDue = clock + flushWithin;
    },
    /** Shows everything received at once (used by Stop); nothing is discarded. */
    flushNow(): string {
      shown = received.length;
      credit = 0;
      return received;
    },
    /** Turns smoothing on or off, also mid-stream. Off shows all received text. */
    setEnabled(value: boolean): void {
      enabled = value;
      if (!value) shown = received.length;
    },
    setRate(value: number): void {
      rate = Math.max(1, value);
    },
    setMaxLag(value: number): void {
      maxLag = Math.max(16, value);
    },
    /** Advances by `dtMs` and returns the visible text. */
    tick(dtMs: number): string {
      if (!enabled) return this.flushNow();
      clock += dtMs;
      const backlog = received.length - shown;
      if (backlog <= 0) return received.slice(0, shown);
      // Never slower than needed to meet every chunk deadline (maxLag) and the flush after the end.
      let speed = rate / 1000;
      const need = (upTo: number, due: number) => (upTo - shown) / Math.max(1, due - (clock - dtMs));
      while (deadlines.length && deadlines[0]!.upTo <= shown) deadlines.shift();
      for (const d of deadlines) speed = Math.max(speed, need(d.upTo, d.due));
      if (ended) speed = Math.max(speed, need(received.length, endDue));
      credit += speed * dtMs;
      const take = Math.min(backlog, Math.floor(credit));
      credit -= take;
      shown = keepPairs(received, shown + take);
      if (shown >= received.length) credit = 0;
      return received.slice(0, shown);
    },
    get visible(): string {
      return received.slice(0, shown);
    },
    get received(): string {
      return received;
    },
    get backlog(): number {
      return received.length - shown;
    },
    get done(): boolean {
      return ended && shown >= received.length;
    },
  };
}
