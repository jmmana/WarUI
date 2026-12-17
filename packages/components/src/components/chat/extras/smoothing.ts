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

interface SmootherState {
  rate: number;
  maxLag: number;
  flushWithin: number;
  received: string;
  shown: number;
  credit: number;
  ended: boolean;
  enabled: boolean;
  clock: number;
  endDue: number;
  /** Each received chunk must be fully shown by its due time (receive time plus maxLag). */
  deadlines: { upTo: number; due: number }[];
}

/** Creates the mutable state of one smoother from its options. */
function createSmootherState(options: StreamSmootherOptions): SmootherState {
  return {
    rate: options.rate ?? 60,
    maxLag: options.maxLag ?? 1000,
    flushWithin: options.flushWithin ?? 250,
    received: '',
    shown: 0,
    credit: 0,
    ended: false,
    enabled: true,
    clock: 0,
    endDue: Number.POSITIVE_INFINITY,
    deadlines: [],
  };
}

/** Adds received text and records its display deadline. */
function pushSmoother(state: SmootherState, text: string): void {
  state.received += text;
  if (text)
    state.deadlines.push({
      upTo: state.received.length,
      due: state.clock + state.maxLag,
    });
  if (!state.enabled) state.shown = state.received.length;
}

/** Shows everything received at once and returns it. */
function flushSmoother(state: SmootherState): string {
  state.shown = state.received.length;
  state.credit = 0;
  return state.received;
}

/** Advances the clock by `dtMs` and returns the visible text. */
function advanceSmoother(state: SmootherState, dtMs: number): string {
  if (!state.enabled) return flushSmoother(state);
  state.clock += dtMs;
  const backlog = state.received.length - state.shown;
  if (backlog <= 0) return state.received.slice(0, state.shown);
  // Never slower than needed to meet every chunk deadline (maxLag) and the flush after the end.
  let speed = state.rate / 1000;
  const need = (upTo: number, due: number) =>
    (upTo - state.shown) / Math.max(1, due - (state.clock - dtMs));
  while (state.deadlines.length && state.deadlines[0]!.upTo <= state.shown)
    state.deadlines.shift();
  for (const d of state.deadlines) speed = Math.max(speed, need(d.upTo, d.due));
  if (state.ended)
    speed = Math.max(speed, need(state.received.length, state.endDue));
  state.credit += speed * dtMs;
  const take = Math.min(backlog, Math.floor(state.credit));
  state.credit -= take;
  state.shown = keepPairs(state.received, state.shown + take);
  if (state.shown >= state.received.length) state.credit = 0;
  return state.received.slice(0, state.shown);
}

export function createStreamSmoother(options: StreamSmootherOptions = {}) {
  const state = createSmootherState(options);
  return {
    /** Adds received text. */
    push(text: string): void {
      pushSmoother(state, text);
    },
    /** Marks the stream as finished; the buffer is flushed within `flushWithin`. */
    end(): void {
      state.ended = true;
      state.endDue = state.clock + state.flushWithin;
    },
    /** Shows everything received at once (used by Stop); nothing is discarded. */
    flushNow(): string {
      return flushSmoother(state);
    },
    /** Turns smoothing on or off, also mid-stream. Off shows all received text. */
    setEnabled(value: boolean): void {
      state.enabled = value;
      if (!value) state.shown = state.received.length;
    },
    setRate(value: number): void {
      state.rate = Math.max(1, value);
    },
    setMaxLag(value: number): void {
      state.maxLag = Math.max(16, value);
    },
    /** Advances by `dtMs` and returns the visible text. */
    tick(dtMs: number): string {
      return advanceSmoother(state, dtMs);
    },
    get visible(): string {
      return state.received.slice(0, state.shown);
    },
    get received(): string {
      return state.received;
    },
    get backlog(): number {
      return state.received.length - state.shown;
    },
    get done(): boolean {
      return state.ended && state.shown >= state.received.length;
    },
  };
}
