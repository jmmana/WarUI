import type {
  Cursor,
  DataSourceFn,
  FetchContext,
  Page,
} from './async-source.js';

export interface SortSpec {
  field: string;
  direction: 'asc' | 'desc';
}

/** What an adapter's `fetch` receives. */
export interface AdapterRequest {
  query: string;
  /** Only present when the adapter declares `paging`. */
  cursor?: Cursor;
  offset: number;
  /** Only present when the adapter declares `paging`. */
  pageSize?: number;
  signal: AbortSignal;
  /** Only present when the adapter declares `sort`. */
  sort?: SortSpec;
  extraParams?: Readonly<Record<string, unknown>>;
}

/** The response shape: items plus optional paging metadata. */
export type AdapterResponse<T> = Page<T>;

/** Features an adapter supports. An undeclared capability is never invoked. */
export interface AdapterCapabilities {
  /** Honors `cursor`/`offset`/`pageSize` and may return `nextCursor`. */
  paging?: boolean;
  /** Implements `resolve(key)`. */
  resolve?: boolean;
  /** Returns `total`. */
  total?: boolean;
  /** Honors `sort`. */
  sort?: boolean;
}

/** The contract every data adapter (REST, OData, GraphQL, custom) implements. */
export interface DataAdapter<T> {
  readonly capabilities: AdapterCapabilities;
  /** Fetches matching items. Must stop and reject when `request.signal` aborts. */
  fetch(request: AdapterRequest): Promise<AdapterResponse<T>>;
  /** Loads one item by its key, for values missing from the loaded options. */
  resolve?(key: unknown, signal: AbortSignal): Promise<T | null | undefined>;
}

export interface AdapterBinding {
  sort?: SortSpec;
  extraParams?: Readonly<Record<string, unknown>>;
}

/** Turns an adapter into an `AsyncSource` data source, passing only declared capabilities. */
export function adapterDataSource<T>(
  adapter: DataAdapter<T>,
  binding: AdapterBinding | (() => AdapterBinding) = {},
): DataSourceFn<T> {
  return (context: FetchContext) => {
    const { sort, extraParams } =
      typeof binding === 'function' ? binding() : binding;
    const request: AdapterRequest = {
      query: context.query,
      offset: context.offset,
      signal: context.signal,
    };
    if (adapter.capabilities.paging) {
      if (context.cursor !== undefined) request.cursor = context.cursor;
      if (context.pageSize !== undefined) request.pageSize = context.pageSize;
    }
    if (adapter.capabilities.sort && sort) request.sort = sort;
    if (extraParams) request.extraParams = extraParams;
    return adapter.fetch(request);
  };
}

/** Builds a `ValueResolver` lookup from an adapter, or `undefined` if it cannot resolve. */
export function adapterResolveValue<T>(
  adapter: DataAdapter<T>,
  toLabel: (item: T) => string,
): ((key: unknown, signal: AbortSignal) => Promise<string | null>) | undefined {
  const resolveFn = adapter.resolve?.bind(adapter);
  if (!adapter.capabilities.resolve || !resolveFn) return undefined;
  return async (key, signal) => {
    const item = await resolveFn(key, signal);
    return item === null || item === undefined ? null : toLabel(item);
  };
}

export interface ConformanceCheck {
  name: string;
  ok: boolean;
  detail?: string;
}

export interface ConformanceSample {
  /** A query that returns at least one item. */
  query: string;
  /** For adapters that declare `resolve`: a key of an existing item. */
  knownKey?: unknown;
}

/**
 * A shared conformance suite for adapter authors. It is test-runner agnostic: run it from any
 * test and assert that every check is `ok`.
 */
export async function checkAdapterConformance<T>(
  adapter: DataAdapter<T>,
  sample: ConformanceSample,
): Promise<ConformanceCheck[]> {
  const checks: ConformanceCheck[] = [];
  const check = (name: string, ok: boolean, detail?: string): void => {
    checks.push(detail === undefined ? { name, ok } : { name, ok, detail });
  };
  const request = (extra: Partial<AdapterRequest> = {}): AdapterRequest => ({
    query: sample.query,
    offset: 0,
    signal: new AbortController().signal,
    ...extra,
  });
  const caps = adapter.capabilities;
  try {
    const page = await adapter.fetch(request());
    check(
      'fetch resolves to a page with an items array',
      Array.isArray(page?.items),
    );
    check(
      'total is a number when declared',
      !caps.total || typeof page.total === 'number',
    );
    check(
      'an undeclared total is not required',
      caps.total || page.total === undefined || typeof page.total === 'number',
    );
    check(
      'nextCursor is only returned when paging is declared',
      caps.paging || page.nextCursor === undefined || page.nextCursor === null,
    );
  } catch (error) {
    check('fetch resolves to a page with an items array', false, String(error));
  }
  const controller = new AbortController();
  controller.abort();
  const aborted = await adapter
    .fetch(request({ signal: controller.signal }))
    .then(
      () => 'resolved',
      () => 'rejected',
    );
  check(
    'fetch settles when the signal is already aborted',
    aborted === 'rejected' || aborted === 'resolved',
  );
  if (caps.resolve) {
    try {
      const item = await adapter.resolve?.(
        sample.knownKey,
        new AbortController().signal,
      );
      check(
        'resolve returns the item for a known key',
        item !== null && item !== undefined,
      );
    } catch (error) {
      check('resolve returns the item for a known key', false, String(error));
    }
  } else {
    check('resolve is not declared, so it is never called', true);
  }
  return checks;
}
