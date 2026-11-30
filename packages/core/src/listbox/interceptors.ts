import type {
  AdapterRequest,
  AdapterResponse,
  DataAdapter,
} from './adapter.js';
import type { FetchContext } from './async-source.js';

export interface AdapterHooks<T> {
  /** May return a modified request. Async, and it receives the abort signal through the request. */
  beforeRequest?: (
    request: AdapterRequest,
  ) => AdapterRequest | void | Promise<AdapterRequest | void>;
  /** May return a modified response. */
  afterResponse?: (
    response: AdapterResponse<T>,
    request: AdapterRequest,
  ) => AdapterResponse<T> | void | Promise<AdapterResponse<T> | void>;
  /**
   * Maps the items right after the response, before dedupe, `trackBy` and the option accessors
   * see them.
   */
  transformItems?: (
    items: readonly T[],
  ) => readonly T[] | Promise<readonly T[]>;
}

/**
 * Wraps an adapter with request and response hooks. A hook that throws or rejects rejects the
 * fetch, so the error reaches `requestError` instead of crashing the control.
 */
export function withHooks<T>(
  adapter: DataAdapter<T>,
  hooks: AdapterHooks<T>,
): DataAdapter<T> {
  const wrapped: DataAdapter<T> = {
    capabilities: adapter.capabilities,
    fetch: async (request) => {
      const outgoing = (await hooks.beforeRequest?.(request)) ?? request;
      let response = await adapter.fetch(outgoing);
      response = (await hooks.afterResponse?.(response, outgoing)) ?? response;
      if (hooks.transformItems) {
        response = {
          ...response,
          items: await hooks.transformItems(response.items),
        };
      }
      return response;
    },
  };
  const resolve = adapter.resolve?.bind(adapter);
  if (resolve) wrapped.resolve = resolve;
  return wrapped;
}

function stable(value: unknown): string {
  if (value === null || typeof value !== 'object')
    return JSON.stringify(value) ?? 'undefined';
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  const entries = Object.entries(value as Record<string, unknown>)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, item]) => `${JSON.stringify(key)}:${stable(item)}`);
  return `{${entries.join(',')}}`;
}

/**
 * A `cacheKey` for `AsyncSource` that includes `extraParams`, so changing them invalidates the
 * related cache entries. Pass a getter so the current values are read on every request.
 */
export function cacheKeyWith(
  extraParams: () => Readonly<Record<string, unknown>> | undefined,
): (query: string, context: FetchContext) => string {
  return (query) =>
    `${query.trim().toLowerCase()}|${stable(extraParams() ?? {})}`;
}
