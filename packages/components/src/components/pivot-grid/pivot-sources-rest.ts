import type { PivotProvider, PivotProviderCapabilities, PivotMembersResponse, PivotCellsResponse, PivotRecordsResponse } from './pivot-sources-provider-types.js';

// -------------------------------------------------------------------- REST

export interface RestProviderOptions {
  endpoint: string;
  headers?: Record<string, string>;
  fetch?: typeof fetch;
  cache?: boolean;
  /** Requests made within this window are sent together in one tick. */
  batchWindow?: number;
  mapRequest?(op: string, body: unknown): { url?: string; init?: RequestInit };
  mapResponse?(op: string, json: unknown): unknown;
}


export interface RestPivotProvider extends PivotProvider {
  invalidate(): void;
  readonly requests: number;
}


/** Reference REST adapter: POST `{op, ...request}` as JSON. */
export function createRestProvider(
  options: RestProviderOptions,
): RestPivotProvider {
  const cache = new Map<string, Promise<unknown>>();
  const inflight = new Map<string, Promise<unknown>>();
  let count = 0;
  const send = (op: string, body: unknown): Promise<unknown> => {
    const key = `${op}\u0001${JSON.stringify(body)}`;
    if (options.cache !== false && cache.has(key))
      return cache.get(key) as Promise<unknown>;
    const pending = inflight.get(key);
    if (pending) return pending;
    const run = async (): Promise<unknown> => {
      if (options.batchWindow)
        await new Promise((r) => setTimeout(r, options.batchWindow));
      const mapped = options.mapRequest?.(op, body);
      count += 1;
      const fetcher = options.fetch ?? globalThis.fetch;
      const res = await fetcher(mapped?.url ?? options.endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...options.headers },
        body: JSON.stringify({ op, ...(body as object) }),
        ...mapped?.init,
      });
      if (!res.ok) throw new Error(`Pivot request failed: HTTP ${res.status}`);
      const json: unknown = await res.json();
      return options.mapResponse ? options.mapResponse(op, json) : json;
    };
    const p = run().finally(() => inflight.delete(key));
    inflight.set(key, p);
    if (options.cache !== false) {
      cache.set(key, p);
      p.catch(() => cache.delete(key));
    }
    return p;
  };
  return {
    getCapabilities: () =>
      send('capabilities', {}) as Promise<PivotProviderCapabilities>,
    getSchema: () =>
      send('schema', {}) as Promise<{ fields: { name: string }[] }>,
    getMembers: (r) => send('members', r) as Promise<PivotMembersResponse>,
    getCells: (r) => send('cells', r) as Promise<PivotCellsResponse>,
    getRecords: (r) => send('records', r) as Promise<PivotRecordsResponse>,
    invalidate: () => cache.clear(),
    get requests() {
      return count;
    },
  };
}
