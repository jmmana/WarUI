import type { FilterAstLiteral, FilterAstNode, ServerRowRequest } from './filter-ast-guard.js';

/** 'binary' compares strings by UTF-16 code unit (matches SQLite BINARY and PostgreSQL "C"). 'locale' uses Intl.Collator and may differ from a database collation: choose it explicitly. */
export type Collation = 'binary' | 'locale';

export interface EvaluateOptions<T> {
  readonly collation?: Collation;
  readonly locale?: string;
  /** Reads a field value. Default: row[field]. */
  readonly getValue?: (row: T, field: string) => unknown;
}

const text = (x: unknown): string => (typeof x === 'string' ? x : (JSON.stringify(x) ?? ''));
const isNil = (v: unknown): v is null | undefined => v === null || v === undefined;

/**
 * Reference semantics shared by every translator (SQL three-valued logic):
 * comparisons against a null column are false, eq/neq with a null literal mean IS [NOT] NULL,
 * contains/startsWith are case-insensitive, ascending sorts put nulls last and descending sorts put nulls first.
 */
export function evaluateQuery<T extends object>(
  rows: readonly T[],
  request: ServerRowRequest,
  options: EvaluateOptions<T> = {},
): T[] {
  const get = options.getValue ?? ((row: T, field: string) => (row as Record<string, unknown>)[field]);
  const collator = options.collation === 'locale' ? new Intl.Collator(options.locale) : null;
  const compare = (a: unknown, b: unknown): number => {
    if (typeof a === 'string' && typeof b === 'string')
      return collator ? collator.compare(a, b) : a < b ? -1 : a > b ? 1 : 0;
    return (a as number) < (b as number) ? -1 : (a as number) > (b as number) ? 1 : 0;
  };
  const test = (row: T, node: FilterAstNode): boolean => {
    if (node.type === 'group') {
      if (!node.children.length) return node.op === 'and';
      return node.op === 'and' ? node.children.every((c) => test(row, c)) : node.children.some((c) => test(row, c));
    }
    const v = get(row, node.field);
    const lit = node.value;
    switch (node.operator) {
      case 'isNull': return isNil(v);
      case 'eq': return isNil(lit) ? isNil(v) : !isNil(v) && compare(v, lit) === 0;
      case 'neq': return isNil(lit) ? !isNil(v) : !isNil(v) && compare(v, lit) !== 0;
      case 'lt': return !isNil(v) && !isNil(lit) && compare(v, lit) < 0;
      case 'lte': return !isNil(v) && !isNil(lit) && compare(v, lit) <= 0;
      case 'gt': return !isNil(v) && !isNil(lit) && compare(v, lit) > 0;
      case 'gte': return !isNil(v) && !isNil(lit) && compare(v, lit) >= 0;
      case 'contains': return !isNil(v) && text(v).toLowerCase().includes(text(lit).toLowerCase());
      case 'startsWith': return !isNil(v) && text(v).toLowerCase().startsWith(text(lit).toLowerCase());
      case 'in': return !isNil(v) && Array.isArray(lit) && (lit as FilterAstLiteral[]).some((x) => compare(v, x) === 0);
    }
  };
  const filtered = request.filterModel ? rows.filter((r) => test(r, request.filterModel as FilterAstNode)) : [...rows];
  const sorted = filtered
    .map((row, index) => ({ row, index }))
    .sort((x, y) => {
      for (const s of request.sortModel) {
        const a = get(x.row, s.field);
        const b = get(y.row, s.field);
        if (isNil(a) !== isNil(b)) return (isNil(a) ? 1 : -1) * (s.direction === 'asc' ? 1 : -1);
        if (isNil(a)) continue;
        const c = compare(a, b);
        if (c !== 0) return s.direction === 'asc' ? c : -c;
      }
      return x.index - y.index;
    })
    .map((x) => x.row);
  return sorted.slice(request.startRow, request.endRow);
}

export type DataMode = 'client' | 'server' | 'infinite';
export type RowExecutor<T> = (request: ServerRowRequest) => Promise<readonly T[]> | readonly T[];

export interface ModeSources<T> {
  readonly clientEvaluator: RowExecutor<T>;
  readonly serverDataSource: RowExecutor<T>;
  readonly infiniteDataSource: RowExecutor<T>;
}

/** Infinite scroll over a page-based executor: fetches blocks of `pageSize` until `request.endRow` is covered. */
export function infiniteDataSource<T>(execute: RowExecutor<T>, pageSize = 10): RowExecutor<T> {
  return async (request) => {
    const out: T[] = [];
    for (let start = request.startRow; start < request.endRow; start += pageSize) {
      const end = Math.min(start + pageSize, request.endRow);
      const page = await execute({ ...request, startRow: start, endRow: end });
      out.push(...page);
      if (page.length < end - start) break;
    }
    return out;
  };
}

export interface ModeSwitch<T> {
  readonly getMode: () => DataMode;
  readonly getRequest: () => ServerRowRequest;
  /** Changes the mode only. Never calls onQueryChange and never touches the request. */
  readonly setMode: (mode: DataMode) => void;
  readonly setRequest: (request: ServerRowRequest) => void;
  readonly fetch: () => Promise<readonly T[]>;
  readonly compare: (idOf: (row: T) => unknown) => Promise<{ consistent: boolean; ids: Record<DataMode, readonly unknown[]> }>;
}

export function createModeSwitch<T>(
  initial: ServerRowRequest,
  sources: ModeSources<T>,
  onQueryChange: (request: ServerRowRequest) => void = () => {},
): ModeSwitch<T> {
  let mode: DataMode = 'client';
  let request = initial;
  const source = (m: DataMode) => (m === 'client' ? sources.clientEvaluator : m === 'server' ? sources.serverDataSource : sources.infiniteDataSource);
  return {
    getMode: () => mode,
    getRequest: () => request,
    setMode(next) { mode = next; },
    setRequest(next) { request = next; onQueryChange(next); },
    fetch: async () => source(mode)(request),
    async compare(idOf) {
      const ids = {} as Record<DataMode, readonly unknown[]>;
      for (const m of ['client', 'server', 'infinite'] as const) ids[m] = (await source(m)(request)).map(idOf);
      const base = JSON.stringify(ids.client);
      return { consistent: JSON.stringify(ids.server) === base && JSON.stringify(ids.infinite) === base, ids };
    },
  };
}
