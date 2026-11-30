import type { GridSort } from './state.js';

/** The query descriptor the core sends to a data source. It carries no transport detail. */
export interface DataRequest {
  /** Identifies the request. Later requests have larger numbers. */
  readonly requestId: number;
  /** Aborted when a newer request, a source swap or disposal supersedes this request. */
  readonly signal: AbortSignal;
  /** Zero-based index of the first row wanted. */
  readonly startRow: number;
  /** Rows wanted per page, when the source declares a page size. */
  readonly pageSize?: number;
  readonly sort: readonly GridSort[];
  readonly filterText?: { readonly columnId: string; readonly text: string };
}

export interface DataResponse<TRow extends object> {
  readonly rows: readonly TRow[];
  /** Total rows on the server. Omit it when unknown (infinite). */
  readonly totalCount?: number;
}

export interface DataSource<TRow extends object> {
  readonly kind: 'client' | 'async';
  readonly pageSize?: number;
  getRows(
    request: DataRequest,
  ): DataResponse<TRow> | PromiseLike<DataResponse<TRow>>;
}

export interface DataTransaction<TRow extends object> {
  readonly add?: readonly TRow[];
  readonly update?: readonly TRow[];
  /** Row IDs to remove. */
  readonly remove?: readonly string[];
}

export interface GridDataState {
  readonly loading: boolean;
  readonly error: unknown;
  readonly hasMore: boolean;
  readonly totalCount: number | undefined;
}

/** An in-memory source. It returns every row synchronously. */
export class ClientDataSource<TRow extends object> implements DataSource<TRow> {
  readonly kind = 'client' as const;
  private current: readonly TRow[];

  constructor(rows: readonly TRow[]) {
    this.current = [...rows];
  }

  getRows(): DataResponse<TRow> {
    return { rows: this.current, totalCount: this.current.length };
  }

  /** Returns the rows after a transaction (remove, then update, then add) without storing them. */
  withTransaction(
    transaction: DataTransaction<TRow>,
    getId: (row: TRow, index: number) => string | number | bigint | boolean,
  ): readonly TRow[] {
    let next = this.current;
    if (transaction.remove) {
      const ids = new Set(transaction.remove);
      next = next.filter((row, i) => !ids.has(String(getId(row, i))));
    }
    if (transaction.update) {
      const updates = new Map(
        transaction.update.map((row) => [String(getId(row, 0)), row] as const),
      );
      next = next.map((row, i) => updates.get(String(getId(row, i))) ?? row);
    }
    if (transaction.add) next = [...next, ...transaction.add];
    return next;
  }

  replaceRows(rows: readonly TRow[]): void {
    this.current = [...rows];
  }
}

/** A source that fetches rows through a caller-supplied function, for example a REST call. */
export class AsyncDataSource<TRow extends object> implements DataSource<TRow> {
  readonly kind = 'async' as const;
  readonly pageSize?: number;

  constructor(
    private readonly fetchRows: (
      request: DataRequest,
    ) => DataResponse<TRow> | PromiseLike<DataResponse<TRow>>,
    options: { readonly pageSize?: number } = {},
  ) {
    if (options.pageSize !== undefined) this.pageSize = options.pageSize;
  }

  getRows(request: DataRequest) {
    return this.fetchRows(request);
  }
}

/** @internal */
export function isThenable<T>(
  value: T | PromiseLike<T>,
): value is PromiseLike<T> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}
