import { paginationRange } from './pagination-items.js';
import type { WarPaginationController } from './pagination-controller.js';

// ---- Subscribable store for framework adapters (A11-F08..F12) ----
export interface WarPaginationStore<S> {
  subscribe(listener: () => void): () => void;
  getSnapshot(): S;
}

/** useSyncExternalStore / Svelte-store / Solid-signal friendly view of a controller. */
export function warPaginationStore(
  controller: WarPaginationController,
): WarPaginationStore<ReturnType<WarPaginationController['getState']>> & {
  /** Svelte store contract: calls back immediately with the value. */
  svelte(
    run: (value: ReturnType<WarPaginationController['getState']>) => void,
  ): () => void;
  listenerCount(): number;
} {
  let count = 0;
  return {
    subscribe(listener) {
      count++;
      const stop = controller.subscribe(() => listener());
      let done = false;
      return () => {
        if (done) return;
        done = true;
        count--;
        stop();
      };
    },
    getSnapshot: () => controller.getState(),
    svelte(run) {
      run(controller.getState());
      return this.subscribe(() => run(controller.getState()));
    },
    listenerCount: () => count,
  };
}

// ---- SSR / hydration (A11-F15) ----
export function warPaginationSerializeState(state: {
  page: number;
  pageSize: number;
  totalItems: number;
  idPrefix: string;
}): string {
  return JSON.stringify(state).replace(/</g, '\\u003c');
}

export function warPaginationHydrate(text: string): {
  page: number;
  pageSize: number;
  totalItems: number;
  idPrefix: string;
} {
  const v = JSON.parse(text) as Record<string, unknown>;
  const n = (x: unknown, d: number) => (Number.isFinite(x) ? Number(x) : d);
  return {
    page: Math.max(1, n(v['page'], 1)),
    pageSize: Math.max(1, n(v['pageSize'], 10)),
    totalItems: Math.max(0, n(v['totalItems'], 0)),
    idPrefix:
      typeof v['idPrefix'] === 'string' ? v['idPrefix'] : 'war-pagination',
  };
}

// ---- Form value (A11-F17) ----
export function warPaginationFormValue(
  name: string,
  page: number,
  disabled = false,
): [string, string] | undefined {
  return disabled || !name ? undefined : [name, String(page)];
}

// ---- Typed pagination (A11-F20) ----
export interface WarPaginationSlice<T> {
  items: readonly T[];
  page: number;
  pageCount: number;
}

export function warPaginationSlice<T>(
  all: readonly T[],
  page: number,
  pageSize: number,
): WarPaginationSlice<T> {
  const pageCount = Math.max(1, Math.ceil(all.length / pageSize));
  const p = Math.min(Math.max(1, page), pageCount);
  return {
    items: all.slice((p - 1) * pageSize, p * pageSize),
    page: p,
    pageCount,
  };
}

// ---- Size budgets (A11-F21, A12-F19, A13-F22) ----
export function warPaginationBudgetReport(
  sizes: Record<string, number>,
  budgets: Record<string, number>,
): { name: string; size: number; budget: number; ok: boolean }[] {
  return Object.entries(sizes).map(([name, size]) => {
    const budget = budgets[name] ?? 0;
    return { name, size, budget, ok: size <= budget };
  });
}

/** Names of forbidden modules found in an entry's import list. */
export function warPaginationForbiddenImports(
  imports: readonly string[],
  forbidden: readonly RegExp[],
): string[] {
  return imports.filter((i) => forbidden.some((f) => f.test(i)));
}

export function warPaginationNodeCount(pageCount: number): number {
  return paginationRange(1, pageCount, 1, 1).length + 4;
}

// ---- Memoisation and latest callback (A12-F08) ----
export function warPaginationMemoCount() {
  let key = '';
  let value = 0;
  let computed = 0;
  return {
    get(total: number, size: number): number {
      const next = `${total}:${size}`;
      if (next !== key) {
        key = next;
        value = Math.max(1, Math.ceil(total / size));
        computed++;
      }
      return value;
    },
    computations: () => computed,
  };
}

export function warPaginationLatest<A extends unknown[], R>(
  initial: (...args: A) => R,
) {
  let current = initial;
  return {
    set: (fn: (...args: A) => R) => (current = fn),
    call: (...args: A) => current(...args),
  };
}
