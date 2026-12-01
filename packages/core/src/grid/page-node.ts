import { GridConfigError } from './create-grid.js';
import type { GridSort } from './state.js';

/** Default upper bound of `limit`. */
export const defaultMaxPageSize = 1000;

export interface OffsetPageNode {
  readonly mode: 'offset';
  readonly limit: number;
  readonly offset: number;
}

/** Cursor (keyset) page. Tokens are opaque strings issued by the server. */
export interface CursorPageNode {
  readonly mode: 'cursor';
  readonly limit: number;
  readonly after?: string;
  readonly before?: string;
}

export type PageNode = OffsetPageNode | CursorPageNode;

export interface PageNodeOptions {
  /** Largest accepted limit. Defaults to 1000. */
  readonly maxPageSize?: number;
  /** Unique field appended to the sort in cursor mode. Required for cursor mode. */
  readonly tiebreakerField?: string;
}

/** A cursor that the server rejects. */
export class CursorError extends Error {
  override name = 'CursorError';

  constructor(
    readonly code: 'invalid' | 'expired',
    message?: string,
  ) {
    super(message ?? `The cursor is ${code}.`);
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Validates a page node. A limit above `maxPageSize` is an error, never clamped.
 * Offset and cursor fields are mutually exclusive. In cursor mode the
 * tiebreaker is appended to `sort` when missing. Tokens are never parsed.
 */
export function validatePageNode(
  input: unknown,
  options: PageNodeOptions = {},
  sort: readonly GridSort[] = [],
): { readonly page: PageNode; readonly sort: readonly GridSort[] } {
  const max = options.maxPageSize ?? defaultMaxPageSize;
  if (!Number.isSafeInteger(max) || max < 1)
    throw new GridConfigError(
      'maxPageSize',
      'expected a positive safe integer',
    );
  if (!isRecord(input)) throw new GridConfigError('page', 'expected an object');
  const has = (key: string) => input[key] !== undefined;
  const limit = input.limit;
  if (typeof limit !== 'number' || !Number.isSafeInteger(limit) || limit < 1)
    throw new GridConfigError('page.limit', 'expected a positive integer');
  if (limit > max)
    throw new GridConfigError(
      'page.limit',
      `${limit} exceeds maxPageSize ${max}`,
    );
  if (input.mode === 'offset') {
    if (has('after') || has('before'))
      throw new GridConfigError(
        'page',
        'offset mode cannot have after or before',
      );
    const offset = input.offset ?? 0;
    if (
      typeof offset !== 'number' ||
      !Number.isSafeInteger(offset) ||
      offset < 0
    )
      throw new GridConfigError(
        'page.offset',
        'expected a non-negative integer',
      );
    return { page: { mode: 'offset', limit, offset }, sort };
  }
  if (input.mode !== 'cursor')
    throw new GridConfigError('page.mode', 'expected "offset" or "cursor"');
  if (has('offset'))
    throw new GridConfigError('page', 'cursor mode cannot have offset');
  if (has('after') && has('before'))
    throw new GridConfigError('page', 'after and before are exclusive');
  for (const key of ['after', 'before'] as const) {
    const token = input[key];
    if (token !== undefined && (typeof token !== 'string' || !token))
      throw new GridConfigError(`page.${key}`, 'expected a non-empty string');
  }
  const tiebreaker = options.tiebreakerField;
  if (typeof tiebreaker !== 'string' || !tiebreaker)
    throw new GridConfigError(
      'tiebreakerField',
      'cursor mode requires a tiebreaker field',
    );
  const nextSort = sort.some((key) => key.columnId === tiebreaker)
    ? sort
    : [...sort, { columnId: tiebreaker, direction: 'asc' as const }];
  const after = input.after as string | undefined;
  const before = input.before as string | undefined;
  return {
    page: {
      mode: 'cursor',
      limit,
      ...(after !== undefined && { after }),
      ...(before !== undefined && { before }),
    },
    sort: nextSort,
  };
}

export interface CursorRequest {
  readonly limit: number;
  readonly sort: readonly GridSort[];
  readonly after?: string;
  readonly before?: string;
}

export interface CursorPageResult<TRow> {
  readonly rows: readonly TRow[];
  readonly nextCursor?: string;
  readonly prevCursor?: string;
}

export interface CursorPageState<TRow> {
  readonly rows: readonly TRow[];
  readonly sort: readonly GridSort[];
  readonly page: CursorPageNode;
  readonly nextCursor?: string;
  readonly prevCursor?: string;
}

export interface CursorPagerOptions<TRow> {
  readonly limit: number;
  readonly sort: readonly GridSort[];
  readonly tiebreakerField: string;
  readonly maxPageSize?: number;
  /** May throw a `CursorError` for an invalid or expired token. */
  readonly fetchPage: (
    request: CursorRequest,
  ) => CursorPageResult<TRow> | PromiseLike<CursorPageResult<TRow>>;
}

export interface CursorPager<TRow> {
  first(): Promise<CursorPageState<TRow>>;
  next(): Promise<CursorPageState<TRow>>;
  previous(): Promise<CursorPageState<TRow>>;
  /** Changing the sort resets the cursor and loads the first page. */
  setSort(sort: readonly GridSort[]): Promise<CursorPageState<TRow>>;
  getState(): CursorPageState<TRow> | undefined;
}

/** Pages through a server with opaque tokens. Tokens are passed through untouched. */
export function createCursorPager<TRow>(
  options: CursorPagerOptions<TRow>,
): CursorPager<TRow> {
  const config: PageNodeOptions = {
    tiebreakerField: options.tiebreakerField,
    ...(options.maxPageSize !== undefined && {
      maxPageSize: options.maxPageSize,
    }),
  };
  const prepare = (sort: readonly GridSort[]) =>
    validatePageNode({ mode: 'cursor', limit: options.limit }, config, sort)
      .sort;
  let sort = prepare(options.sort);
  let state: CursorPageState<TRow> | undefined;

  async function run(request: {
    after?: string;
    before?: string;
  }): Promise<CursorPageState<TRow>> {
    const { page } = validatePageNode(
      { mode: 'cursor', limit: options.limit, ...request },
      config,
      sort,
    );
    try {
      const result = await options.fetchPage({
        limit: options.limit,
        sort,
        ...request,
      });
      state = {
        rows: result.rows,
        sort,
        page: page as CursorPageNode,
        ...(result.nextCursor !== undefined && {
          nextCursor: result.nextCursor,
        }),
        ...(result.prevCursor !== undefined && {
          prevCursor: result.prevCursor,
        }),
      };
      return state;
    } catch (error) {
      state = undefined;
      throw error;
    }
  }

  return {
    first: () => run({}),
    async next() {
      if (!state) return run({});
      const after = state.nextCursor;
      return after === undefined ? state : run({ after });
    },
    async previous() {
      if (!state) return run({});
      const before = state.prevCursor;
      return before === undefined ? state : run({ before });
    },
    setSort(next) {
      sort = prepare(next);
      state = undefined;
      return run({});
    },
    getState: () => state,
  };
}
