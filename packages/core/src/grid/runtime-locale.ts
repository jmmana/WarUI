export interface WarGridLocaleState {
  readonly locale: string;
  readonly direction: 'ltr' | 'rtl';
  readonly timeZone: string;
}

export interface WarGridLocaleChange {
  readonly previous: WarGridLocaleState;
  readonly next: WarGridLocaleState;
  /** Call to veto the change from a beforeLocaleChange listener. */
  cancel(): void;
}

export interface WarGridRuntimeLocale {
  get(): WarGridLocaleState;
  setLocale(tag: string): boolean;
  setDirection(dir: 'ltr' | 'rtl'): boolean;
  setTimeZone(zone: string): boolean;
  /** Registers derived state recomputed once per accepted change, not per property. */
  onRecompute(fn: (s: WarGridLocaleState) => void): () => void;
  beforeLocaleChange(fn: (c: WarGridLocaleChange) => void): () => void;
  localeChanged(fn: (s: WarGridLocaleState) => void): () => void;
  /** Runs several changes as one batch with a single recompute. */
  batch(fn: (l: WarGridRuntimeLocale) => void): void;
}

export function createRuntimeLocale(
  initial: WarGridLocaleState,
): WarGridRuntimeLocale {
  let state = initial;
  let depth = 0;
  let pending: WarGridLocaleState | undefined;
  const recompute = new Set<(s: WarGridLocaleState) => void>();
  const before = new Set<(c: WarGridLocaleChange) => void>();
  const after = new Set<(s: WarGridLocaleState) => void>();

  const flush = () => {
    if (!pending) return;
    pending = undefined;
    recompute.forEach((f) => f(state));
    after.forEach((f) => f(state));
  };

  const apply = (patch: Partial<WarGridLocaleState>): boolean => {
    const next = { ...state, ...patch };
    if (
      next.locale === state.locale &&
      next.direction === state.direction &&
      next.timeZone === state.timeZone
    )
      return false;
    let cancelled = false;
    before.forEach((f) =>
      f({ previous: state, next, cancel: () => (cancelled = true) }),
    );
    if (cancelled) return false;
    state = next;
    pending = state;
    if (depth === 0) flush();
    return true;
  };

  const api: WarGridRuntimeLocale = {
    get: () => state,
    setLocale: (locale) => apply({ locale }),
    setDirection: (direction) => apply({ direction }),
    setTimeZone: (timeZone) => apply({ timeZone }),
    onRecompute: (f) => (recompute.add(f), () => recompute.delete(f)),
    beforeLocaleChange: (f) => (before.add(f), () => before.delete(f)),
    localeChanged: (f) => (after.add(f), () => after.delete(f)),
    batch(fn) {
      depth += 1;
      try {
        fn(api);
      } finally {
        depth -= 1;
        if (depth === 0) flush();
      }
    },
  };
  return api;
}
