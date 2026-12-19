/** Loads a rarely used feature on first need; a placeholder is shown meanwhile and a failure falls back. */
export async function loadLazyFeature<T>(
  loader: () => Promise<T>,
  hooks: { placeholder?(): void; fallback?(error: unknown): void } = {},
): Promise<T | undefined> {
  hooks.placeholder?.();
  try {
    return await loader();
  } catch (error) {
    hooks.fallback?.(error);
    return undefined;
  }
}

/** Runs risky code (renderers, adapters, handlers) so the last good result survives an error and retry works. */
export function createErrorBoundary<T>(
  run: () => T,
  report: (error: unknown) => void = () => undefined,
): {
  value(): T | undefined;
  error(): unknown;
  retry(): T | undefined;
  errorState(): boolean;
} {
  let good: T | undefined;
  let failure: unknown;
  const attempt = (): T | undefined => {
    try {
      good = run();
      failure = undefined;
    } catch (error) {
      failure = error;
      report(error);
    }
    return good;
  };
  attempt();
  return {
    value: () => good,
    error: () => failure,
    retry: attempt,
    errorState: () => failure !== undefined,
  };
}

/** Kind of data the backdrop content is in. */
export type BackdropDataState =
  'ready' | 'empty' | 'loading' | 'partial' | 'invalid';

/** Classifies data without ever throwing and returns the next step for the user. */
export function getClassifyBackdropData(
  input: unknown,
  loading = false,
): { state: BackdropDataState; hint: string } {
  if (loading)
    return { state: 'loading', hint: 'Wait a moment while data loads.' };
  if (input === null || input === undefined)
    return { state: 'empty', hint: 'Add data to see it here.' };
  if (!Array.isArray(input))
    return { state: 'invalid', hint: 'Provide a list of values.' };
  if (input.length === 0)
    return { state: 'empty', hint: 'Add data to see it here.' };
  const bad = input.filter(
    (v) => typeof v !== 'number' || !Number.isFinite(v) || v < 0,
  ).length;
  if (bad === input.length)
    return { state: 'invalid', hint: 'Use non-negative numbers.' };
  if (bad > 0)
    return { state: 'partial', hint: 'Some values were skipped; fix them.' };
  return { state: 'ready', hint: '' };
}

/** A manual clock for tests: timers run only when the clock advances. */
export function createBackdropFakeClock(start = 0): {
  now(): number;
  setTimeout(run: () => void, ms: number): number;
  advance(ms: number): void;
} {
  let time = start;
  let id = 0;
  const timers = new Map<number, { at: number; run: () => void }>();
  return {
    now: () => time,
    setTimeout(run, ms) {
      id += 1;
      timers.set(id, { at: time + ms, run });
      return id;
    },
    advance(ms) {
      const end = time + ms;
      for (;;) {
        const next = [...timers.entries()]
          .filter(([, t]) => t.at <= end)
          .sort((a, b) => a[1].at - b[1].at)[0];
        if (!next) break;
        timers.delete(next[0]);
        time = next[1].at;
        next[1].run();
      }
      time = end;
    },
  };
}

/** Formats a number with a fixed locale so output is the same everywhere. */
export const formatFixed = (value: number, fixedLocale = 'en-US'): string =>
  new Intl.NumberFormat(fixedLocale, { maximumFractionDigits: 2 }).format(
    value,
  );

/** Named reference states for screenshot and accessibility checks. */
export const BACKDROP_REFERENCE_STATES: readonly {
  name: string;
  attributes: Record<string, string | boolean>;
}[] = [
  { name: 'hidden', attributes: {} },
  { name: 'open', attributes: { open: true } },
  { name: 'modal', attributes: { open: true, modal: true } },
  { name: 'loading', attributes: { open: true, loading: true } },
  { name: 'blur', attributes: { open: true, 'blur-radius': '8' } },
  { name: 'failed', attributes: { open: true, failed: true } },
];

/** Local diagnostics: timings and warnings kept in memory only, off unless enabled and never in production. */
export function createDiagnostics(
  enabled: boolean,
  production = false,
): {
  active: boolean;
  timing(label: string, ms: number): void;
  warn(message: string): void;
  report(): { timings: [string, number][]; warnings: string[] };
  seed: number;
  replay(seed: number): () => number;
} {
  const active = enabled && !production;
  const timings: [string, number][] = [];
  const warnings: string[] = [];
  return {
    active,
    seed: 1,
    timing(label, ms) {
      if (active) timings.push([label, ms]);
    },
    warn(message) {
      if (active) warnings.push(message);
    },
    report: () => ({ timings: [...timings], warnings: [...warnings] }),
    replay(seed) {
      let s = seed >>> 0 || 1;
      return () => {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        return s / 4294967296;
      };
    },
  };
}
