import type { GridPipelineDescriptor } from './pipeline.js';
import { groupRows, sortRows } from './pipeline.js';
import type { GridSort } from './state.js';

export const QUERY_VERSION = 1;

/** A plain, JSON-serialisable description of sort, filter, grouping and paging. */
export interface QueryDescriptor {
  readonly version: 1;
  readonly sort: readonly GridSort[];
  readonly filter?: { readonly columnId: string; readonly text: string };
  readonly groupBy?: string;
  readonly page?: { readonly index: number; readonly size: number };
}

/**
 * Shallow patch. A present key replaces the whole section. `null` clears
 * `filter`, `groupBy` and `page`, and resets `sort` to an empty list.
 */
export interface QueryPatch {
  readonly version?: number;
  readonly sort?: readonly GridSort[] | null;
  readonly filter?: { readonly columnId: string; readonly text: string } | null;
  readonly groupBy?: string | null;
  readonly page?: { readonly index: number; readonly size: number } | null;
}

/** @internal */
export type QueryFail = (path: string, message: string) => never;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** @internal */
export function validateQuery(
  input: unknown,
  hasColumn: (id: string) => boolean,
  fail: QueryFail,
  maxSortKeys?: number,
): QueryDescriptor {
  if (!isRecord(input)) return fail('query', 'expected an object');
  if (input.version !== QUERY_VERSION)
    return fail(
      'query.version',
      `unsupported version ${JSON.stringify(input.version) ?? 'undefined'}, expected ${QUERY_VERSION}`,
    );
  const column = (id: unknown, path: string): string => {
    if (typeof id !== 'string' || !id)
      return fail(path, 'expected a non-empty string');
    if (!hasColumn(id)) return fail(path, `unknown column "${id}"`);
    return id;
  };
  const rawSort: unknown = input.sort ?? [];
  if (!Array.isArray(rawSort)) return fail('query.sort', 'expected an array');
  if (maxSortKeys !== undefined && rawSort.length > maxSortKeys)
    return fail(
      'query.sort',
      `expected at most ${maxSortKeys} sort keys, got ${rawSort.length}`,
    );
  const seen = new Set<string>();
  const sort: GridSort[] = (rawSort as unknown[]).map((item, i) => {
    const path = `query.sort[${i}]`;
    if (!isRecord(item)) return fail(path, 'expected an object');
    const columnId = column(item.columnId, `${path}.columnId`);
    if (seen.has(columnId))
      return fail(`${path}.columnId`, `duplicate sort column "${columnId}"`);
    seen.add(columnId);
    if (item.direction !== 'asc' && item.direction !== 'desc')
      return fail(`${path}.direction`, 'expected "asc" or "desc"');
    const nulls = item.nulls;
    let nodeNulls: 'first' | 'last' | undefined;
    if (nulls === 'first' || nulls === 'last') nodeNulls = nulls;
    else if (nulls !== undefined)
      return fail(`${path}.nulls`, 'expected "first" or "last"');
    return {
      columnId,
      direction: item.direction,
      ...(nodeNulls && { nulls: nodeNulls }),
    };
  });
  let filter: { columnId: string; text: string } | undefined;
  if (input.filter !== undefined) {
    if (!isRecord(input.filter))
      return fail('query.filter', 'expected an object');
    const columnId = column(input.filter.columnId, 'query.filter.columnId');
    if (typeof input.filter.text !== 'string')
      return fail('query.filter.text', 'expected a string');
    filter = { columnId, text: input.filter.text };
  }
  let groupBy: string | undefined;
  if (input.groupBy !== undefined)
    groupBy = column(input.groupBy, 'query.groupBy');
  let page: { index: number; size: number } | undefined;
  if (input.page !== undefined) {
    if (!isRecord(input.page)) return fail('query.page', 'expected an object');
    const { index, size } = input.page;
    if (typeof index !== 'number' || !Number.isSafeInteger(index) || index < 0)
      return fail('query.page.index', 'expected a non-negative safe integer');
    if (typeof size !== 'number' || !Number.isSafeInteger(size) || size <= 0)
      return fail('query.page.size', 'expected a positive safe integer');
    page = { index, size };
  }
  return {
    version: QUERY_VERSION,
    sort,
    ...(filter && { filter }),
    ...(groupBy !== undefined && { groupBy }),
    ...(page && { page }),
  };
}

/** @internal */
export function mergeQuery(
  current: QueryDescriptor,
  patch: QueryPatch,
  fail: QueryFail,
): Record<string, unknown> {
  if (!isRecord(patch)) return fail('query', 'expected an object');
  if (patch.version !== undefined && patch.version !== QUERY_VERSION)
    return fail(
      'query.version',
      `unsupported version ${JSON.stringify(patch.version)}, expected ${QUERY_VERSION}`,
    );
  const merged: Record<string, unknown> = { ...current };
  for (const key of ['sort', 'filter', 'groupBy', 'page'] as const) {
    if (!(key in patch)) continue;
    const value = patch[key];
    if (value === null || value === undefined) {
      if (key === 'sort') merged.sort = [];
      else delete merged[key];
    } else merged[key] = value;
  }
  return merged;
}

/** @internal */
export function descriptorFromState(
  sort: readonly GridSort[],
  pipeline: GridPipelineDescriptor,
): QueryDescriptor {
  return {
    version: QUERY_VERSION,
    sort: sort.map(({ columnId, direction, nulls }) => ({
      columnId,
      direction,
      ...(nulls && { nulls }),
    })),
    ...(pipeline.filterText && {
      filter: {
        columnId: pipeline.filterText.columnId,
        text: pipeline.filterText.text,
      },
    }),
    ...(pipeline.groupColumn !== undefined && {
      groupBy: pipeline.groupColumn,
    }),
    ...(pipeline.pageSize !== undefined && {
      page: { index: pipeline.pageIndex ?? 0, size: pipeline.pageSize },
    }),
  };
}

/** @internal */
export function pipelineFromQuery(
  query: QueryDescriptor,
): GridPipelineDescriptor {
  return {
    ...(query.filter && { filterText: { ...query.filter } }),
    ...(query.groupBy !== undefined && { groupColumn: query.groupBy }),
    ...(query.page && {
      pageIndex: query.page.index,
      pageSize: query.page.size,
    }),
  };
}

/**
 * Evaluates a descriptor against rows. The same code can run in the browser
 * or behind a server, and yields the same rows as the grid pipeline.
 * Strings compare by code unit, never by locale.
 */
export class QueryEngine<TRow extends object> {
  constructor(
    private readonly value: (row: TRow, columnId: string) => unknown,
  ) {}

  /** Returns the requested page and the filtered total before paging. */
  evaluate(
    rows: readonly TRow[],
    query: QueryDescriptor,
  ): { readonly rows: readonly TRow[]; readonly total: number } {
    let result = rows;
    const filter = query.filter;
    const text = filter?.text.toLowerCase();
    if (filter && text) {
      result = result.filter((row) => {
        const data = this.value(row, filter.columnId);
        return (
          (typeof data === 'string' || typeof data === 'number') &&
          String(data).toLowerCase().includes(text)
        );
      });
    }
    const total = result.length;
    result = sortRows(result, query.sort, this.value);
    const groupBy = query.groupBy;
    if (groupBy !== undefined) {
      result = groupRows(result, (row) => {
        const data = this.value(row, groupBy);
        return typeof data === 'string' || typeof data === 'number'
          ? String(data)
          : '';
      });
    }
    if (query.page) {
      const start = query.page.index * query.page.size;
      result = result.slice(start, start + query.page.size);
    }
    return { rows: result, total };
  }
}
