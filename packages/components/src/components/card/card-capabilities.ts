import { devWarn } from '../../base/dev-warn.js';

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
export function getMissingApis(): CardApi[] {
  return [...missing.keys()];
}


/** Why an API is considered missing (`absent`, `partial` or `throws`). */
export function getMissingReason(api: CardApi): string | undefined {
  return missing.get(api);
}


/** Records a missing API and logs it once (in development mode only). */
export function getNoteMissing(api: CardApi, reason: string, loud: boolean): void {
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
export function getResetCapabilities(): void {
  missing.clear();
  logged.clear();
}


/**
 * Creates an observer without ever throwing. Returns `undefined` when the API
 * is absent, lacks the listed methods or throws from its constructor.
 */
export function getTryObserver<T extends object>(
  api: CardApi,
  available: boolean,
  create: () => T,
  methods: readonly string[],
  loud: boolean,
): T | undefined {
  if (!available) {
    getNoteMissing(api, 'absent', loud);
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
      getNoteMissing(api, 'partial', loud);
      return undefined;
    }
    missing.delete(api);
    return observer;
  } catch {
    getNoteMissing(api, 'throws', loud);
    return undefined;
  }
}


/** Starts watching without throwing; returns whether the observer accepted the target. */
export function getTryObserve(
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
    getNoteMissing(api, 'throws', loud);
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


export interface QueueEntry {
  card: object;
  run: () => void;
  since: number;
}


/** Gets default frame. */
export function getDefaultFrame(callback: () => void): () => void {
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
