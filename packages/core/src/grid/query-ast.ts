import type { QueryDescriptor } from './query.js';

/** Version written to the `v` field of every query AST. */
export const astVersion = 1;

const DEFAULT_LIMIT = 25;

/** Placement of null and undefined values in a sort node. */
export type NullsOrder = 'first' | 'last';

/** One sort key. `nulls` is always explicit in an AST. */
export interface SortNode {
  readonly columnId: string;
  readonly direction: 'asc' | 'desc';
  readonly nulls: NullsOrder;
}

/** A typed, versioned, JSON-serialisable tree of sort, filter, group and page state. */
export interface WarQueryAst {
  readonly v: 1;
  readonly sort: readonly SortNode[];
  readonly filter: {
    readonly columnId: string;
    readonly text: string;
  } | null;
  readonly group?: string;
  readonly page: {
    readonly mode: 'offset';
    readonly offset: number;
    readonly limit: number;
  };
}

/** @internal */
export function astFromDescriptor(
  query: QueryDescriptor,
  defaultNulls: (direction: 'asc' | 'desc') => NullsOrder = (direction) =>
    direction === 'asc' ? 'last' : 'first',
): WarQueryAst {
  const size = query.page?.size ?? DEFAULT_LIMIT;
  return {
    v: astVersion,
    sort: query.sort.map(({ columnId, direction, nulls }) => ({
      columnId,
      direction,
      nulls: nulls ?? defaultNulls(direction),
    })),
    filter: query.filter
      ? { columnId: query.filter.columnId, text: query.filter.text }
      : null,
    ...(query.groupBy !== undefined && { group: query.groupBy }),
    page: {
      mode: 'offset',
      offset: (query.page?.index ?? 0) * size,
      limit: size,
    },
  };
}

/** @internal */
export function deepFreeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const item of Object.values(value)) deepFreeze(item);
  }
  return value;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** @internal Converts an AST to the query descriptor shape. Column checks happen later. */
export function descriptorFromAst(
  input: unknown,
  fail: (path: string, message: string) => never,
): Record<string, unknown> {
  if (!isRecord(input)) return fail('ast', 'expected an object');
  if (input.v !== astVersion)
    return fail(
      'ast.v',
      `unsupported version ${JSON.stringify(input.v) ?? 'undefined'}, expected ${astVersion}`,
    );
  if (!Array.isArray(input.sort)) return fail('ast.sort', 'expected an array');
  const result: Record<string, unknown> = {
    version: 1,
    sort: input.sort as unknown[],
  };
  if (input.filter !== null && input.filter !== undefined)
    result.filter = input.filter;
  if (input.group !== null && input.group !== undefined)
    result.groupBy = input.group;
  const page = input.page;
  if (page !== null && page !== undefined) {
    if (!isRecord(page)) return fail('ast.page', 'expected an object');
    if (page.mode !== 'offset')
      return fail('ast.page.mode', 'expected "offset"');
    const { offset, limit } = page;
    if (typeof limit !== 'number' || !Number.isSafeInteger(limit) || limit <= 0)
      return fail('ast.page.limit', 'expected a positive safe integer');
    if (
      typeof offset !== 'number' ||
      !Number.isSafeInteger(offset) ||
      offset < 0 ||
      offset % limit !== 0
    )
      return fail(
        'ast.page.offset',
        'expected a non-negative multiple of limit',
      );
    result.page = { index: offset / limit, size: limit };
  }
  return result;
}
