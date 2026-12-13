import type { MockSourceContext } from './autocomplete-testing.js';

/** Static mock source with `contains` / `startsWith`, case sensitivity and searched fields. */
export function autoCompleteMockSourceFor<T extends Record<string, unknown>>(
  data: readonly T[],
  options: {
    matchMode?: 'contains' | 'startsWith';
    caseSensitive?: boolean;
    fields?: readonly (keyof T & string)[];
  } = {},
): (ctx: MockSourceContext) => Promise<T[]> {
  const fields =
    options.fields ?? (data[0] ? (Object.keys(data[0])) : []);
  const norm = (s: string): string =>
    options.caseSensitive ? s : s.toLowerCase();
  return (ctx) => {
    const q = norm(ctx.query.trim());
    return Promise.resolve(
      data.filter(
        (row) =>
          q === '' ||
          fields.some((f) => {
            const v = norm(String(row[f] ?? ''));
            return options.matchMode === 'startsWith'
              ? v.startsWith(q)
              : v.includes(q);
          }),
      ),
    );
  };
}

export interface AutoCompleteAsyncMockOptions {
  latencyMs?: number;
  /** Per-query latency override (e.g. a slow early query to force a stale response). */
  latencyByQuery?: Record<string, number>;
  /** Queries that always fail. */
  failOnQuery?: readonly string[];
  pageSize?: number;
}

export interface AutoCompleteAsyncPage {
  items: string[];
  total: number;
  hasMore: boolean;
}

/** Deterministic async source: fixed latency per query, forced failures, paging and abort. */
export function autoCompleteAsyncMockSource(
  data: readonly string[],
  options: AutoCompleteAsyncMockOptions = {},
): (ctx: MockSourceContext) => Promise<AutoCompleteAsyncPage> {
  return (ctx) =>
    new Promise((resolve, reject) => {
      const q = ctx.query.trim().toLowerCase();
      const wait =
        options.latencyByQuery?.[ctx.query] ?? options.latencyMs ?? 0;
      const timer = setTimeout(() => {
        if (options.failOnQuery?.includes(ctx.query)) {
          reject(new Error(`mock failure for "${ctx.query}"`));
          return;
        }
        const all = data.filter((s) => q === '' || s.toLowerCase().includes(q));
        const offset = ctx.offset ?? 0;
        const size = ctx.pageSize ?? options.pageSize ?? all.length;
        resolve({
          items: all.slice(offset, offset + size),
          total: all.length,
          hasMore: offset + size < all.length,
        });
      }, wait);
      ctx.signal?.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('aborted', 'AbortError'));
      });
    });
}

export interface AutoCompleteRecordedCall {
  query: string;
  startedAt: number;
  settledAt: number | null;
  status: 'pending' | 'ok' | 'error' | 'aborted';
}

/** Recorder that wraps a source: `calls`, `reset()` and `expectCalls()`. */
export function autoCompleteSourceRecorder<
  S extends (ctx: MockSourceContext) => Promise<unknown>,
>(source: S, now: () => number = () => Date.now()) {
  const calls: AutoCompleteRecordedCall[] = [];
  const wrapped = ((ctx: MockSourceContext) => {
    const call: AutoCompleteRecordedCall = {
      query: ctx.query,
      startedAt: now(),
      settledAt: null,
      status: 'pending',
    };
    calls.push(call);
    return source(ctx).then(
      (v) => {
        call.settledAt = now();
        call.status = 'ok';
        return v;
      },
      (e: unknown) => {
        call.settledAt = now();
        call.status =
          e instanceof DOMException && e.name === 'AbortError'
            ? 'aborted'
            : 'error';
        throw e;
      },
    );
  }) as S;
  return {
    source: wrapped,
    calls,
    reset: (): void => {
      calls.length = 0;
    },
    /** Exact count, or an array of queries (or matchers) that must match call by call. */
    expectCalls(expected: number | readonly (string | RegExp)[]): void {
      if (typeof expected === 'number') {
        if (calls.length !== expected)
          throw new Error(`expected ${expected} calls, got ${calls.length}`);
        return;
      }
      if (calls.length !== expected.length)
        throw new Error(
          `expected ${expected.length} calls, got ${calls.length}`,
        );
      expected.forEach((m, i) => {
        const q = calls[i]!.query;
        if (typeof m === 'string' ? m !== q : !m.test(q))
          throw new Error(`call ${i} was "${q}", expected ${String(m)}`);
      });
    },
  };
}

/** Ordered event assertions over a list of recorded events. */
export function autoCompleteExpectSequence(
  events: readonly { name: string }[],
  expected: readonly string[],
): void {
  const names = events.map((e) => e.name);
  let at = 0;
  for (const n of names) if (n === expected[at]) at++;
  if (at !== expected.length)
    throw new Error(
      `sequence ${expected.join(' > ')} not found in ${names.join(' > ')}`,
    );
}

/** Drops responses that arrive after a newer request; reports each drop. */
export function autoCompleteStaleGuard<T>(
  source: (ctx: MockSourceContext) => Promise<T>,
  onStaleResponseDropped?: (query: string) => void,
): (ctx: MockSourceContext) => Promise<T | null> {
  let latest = 0;
  return async (ctx) => {
    const id = ++latest;
    const out = await source(ctx);
    if (id !== latest) {
      onStaleResponseDropped?.(ctx.query);
      return null;
    }
    return out;
  };
}

export interface AutoCompleteBenchmark {
  runs: number;
  medianMs: number;
  maxMs: number;
  withinBudget: boolean;
}

/** Times `fn` over several runs and compares the median with a budget. */
export async function autoCompleteRunPerfBenchmark(
  fn: () => unknown,
  options: { runs?: number; budgetMs: number; now?: () => number },
): Promise<AutoCompleteBenchmark> {
  const now = options.now ?? (() => performance.now());
  const runs = options.runs ?? 5;
  const times: number[] = [];
  for (let i = 0; i < runs; i++) {
    const t = now();
    await fn();
    times.push(now() - t);
  }
  times.sort((a, b) => a - b);
  const medianMs = times[Math.floor(times.length / 2)]!;
  return {
    runs,
    medianMs,
    maxMs: times.at(-1)!,
    withinBudget: medianMs <= options.budgetMs,
  };
}

/** Test ids used more than once in a root, with how many times. */
export function autoCompleteTestIdCollisions(
  root: ParentNode,
): Record<string, number> {
  const seen: Record<string, number> = {};
  for (const el of root.querySelectorAll('[data-testid]'))
    seen[el.getAttribute('data-testid')!] =
      (seen[el.getAttribute('data-testid')!] ?? 0) + 1;
  return Object.fromEntries(Object.entries(seen).filter(([, n]) => n > 1));
}

/** The visual states a regression gallery should cover. */
export const autoCompleteVisualStates = [
  'idle',
  'focused',
  'open',
  'loading',
  'empty',
  'error',
  'disabled',
  'selected',
] as const;

/** Snapshot variants: theme x density x direction x zoom. */
export function autoCompleteVisualVariants(
  axes: {
    theme?: readonly string[];
    density?: readonly string[];
    dir?: readonly ('ltr' | 'rtl')[];
    zoom?: readonly number[];
  } = {},
): { theme: string; density: string; dir: string; zoom: number }[] {
  const out: { theme: string; density: string; dir: string; zoom: number }[] =
    [];
  for (const theme of axes.theme ?? ['light', 'dark'])
    for (const density of axes.density ?? ['compact', 'comfortable'])
      for (const dir of axes.dir ?? ['ltr', 'rtl'])
        for (const zoom of axes.zoom ?? [1, 2])
          out.push({ theme, density, dir, zoom });
  return out;
}

/** Browsers and engines the local smoke test reports on. */
export const autoCompleteSupportMatrix = {
  chromium: { minVersion: 111, notes: 'Full support' },
  firefox: { minVersion: 115, notes: 'Full support' },
  webkit: { minVersion: 16.4, notes: 'Full support' },
} as const;

/** Feature probe: which platform APIs the component relies on are present here. */
export function autoCompleteRunLocalSmokeTest(
  env: {
    CSS?: unknown;
    ResizeObserver?: unknown;
    Intl?: unknown;
    customElements?: unknown;
  } = globalThis,
): Record<string, boolean> {
  return {
    customElements:
      typeof env.customElements === 'object' && env.customElements !== null,
    resizeObserver: typeof env.ResizeObserver === 'function',
    intl: typeof env.Intl === 'object',
    css: typeof env.CSS === 'object' && env.CSS !== null,
  };
}

/** Deterministic rendering switches for snapshots. */
export function autoCompleteSnapshotMode(
  el: HTMLElement,
  options: {
    freezeCaret?: boolean;
    fixedNow?: number;
    fontStrategy?: 'system' | 'none';
  } = {},
): () => void {
  const style = el.ownerDocument.createElement('style');
  style.textContent = `*{animation:none!important;transition:none!important;${
    options.freezeCaret === false ? '' : 'caret-color:transparent!important;'
  }${options.fontStrategy === 'none' ? '' : 'font-family:system-ui,sans-serif!important;'}}`;
  el.shadowRoot?.append(style);
  const realNow = Date.now;
  if (options.fixedNow !== undefined) Date.now = () => options.fixedNow!;
  return () => {
    style.remove();
    Date.now = realNow;
  };
}
