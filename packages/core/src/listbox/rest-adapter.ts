import { getPath } from './options.js';
import type {
  AdapterCapabilities,
  AdapterRequest,
  AdapterResponse,
  DataAdapter,
} from './adapter.js';

export interface HttpResponse {
  ok: boolean;
  status: number;
  statusText: string;
  json(): Promise<unknown>;
}

export type FetchLike = (
  url: string,
  init: {
    method: string;
    headers: Record<string, string>;
    body?: string;
    signal: AbortSignal;
  },
) => Promise<HttpResponse>;

/** A non-2xx response. `status` reaches `requestError` handlers. */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly statusText: string,
    readonly url: string,
  ) {
    super(`HTTP ${status} ${statusText} for ${url}`);
    this.name = 'HttpError';
  }
}

export interface RestAdapterOptions {
  url: string;
  /** Query-string (or JSON body) parameter for the search text. Default `q`. */
  queryParam?: string;
  method?: 'GET' | 'POST';
  headers?: Record<string, string>;
  /** Parameter names for paging. Each is sent only when set. */
  pagingParams?: { cursor?: string; offset?: string; pageSize?: string };
  /** Path to the items in the response. Omit when the response is the array itself. */
  itemsPath?: string;
  totalPath?: string;
  nextCursorPath?: string;
  /** Template for resolving one item. `{value}` is URL-encoded. */
  resolveUrl?: string;
  /** Defaults to the global `fetch`. */
  fetch?: FetchLike;
}

/** A configurable adapter for JSON REST endpoints. */
export class RestAdapter<T> implements DataAdapter<T> {
  readonly capabilities: AdapterCapabilities;

  constructor(private readonly options: RestAdapterOptions) {
    this.capabilities = {
      paging: options.pagingParams !== undefined,
      resolve: options.resolveUrl !== undefined,
      total: options.totalPath !== undefined,
    };
  }

  async fetch(request: AdapterRequest): Promise<AdapterResponse<T>> {
    const { options } = this;
    const params = new URLSearchParams();
    const body: Record<string, unknown> = {};
    const put = (name: string, value: unknown): void => {
      if (value === undefined || value === null) return;
      if (options.method === 'POST') body[name] = value;
      else
        params.set(
          name,
          typeof value === 'string'
            ? value
            : typeof value === 'number' || typeof value === 'boolean'
              ? String(value)
              : JSON.stringify(value),
        );
    };
    put(options.queryParam ?? 'q', request.query);
    const paging = options.pagingParams;
    if (paging?.cursor && request.cursor !== undefined)
      put(paging.cursor, request.cursor);
    if (paging?.offset && request.cursor === undefined)
      put(paging.offset, request.offset);
    if (paging?.pageSize && request.pageSize !== undefined)
      put(paging.pageSize, request.pageSize);
    for (const [name, value] of Object.entries(request.extraParams ?? {}))
      put(name, value);
    const query = params.toString();
    const url =
      options.method === 'POST' || query === ''
        ? options.url
        : `${options.url}${options.url.includes('?') ? '&' : '?'}${query}`;
    const data = await this.send(
      url,
      request.signal,
      options.method === 'POST' ? JSON.stringify(body) : undefined,
    );
    const items =
      options.itemsPath === undefined ? data : getPath(data, options.itemsPath);
    if (!Array.isArray(items)) {
      throw new TypeError('The REST response does not contain an items array.');
    }
    const page: AdapterResponse<T> = { items: items as T[] };
    const total =
      options.totalPath === undefined
        ? undefined
        : getPath(data, options.totalPath);
    if (typeof total === 'number') page.total = total;
    const next =
      options.nextCursorPath === undefined
        ? undefined
        : getPath(data, options.nextCursorPath);
    if (typeof next === 'string' || typeof next === 'number')
      page.nextCursor = next;
    return page;
  }

  async resolve(key: unknown, signal: AbortSignal): Promise<T | null> {
    const template = this.options.resolveUrl;
    if (!template) return null;
    const url = template.replace('{value}', encodeURIComponent(String(key)));
    const data = await this.send(url, signal);
    return (data ?? null) as T | null;
  }

  private async send(
    url: string,
    signal: AbortSignal,
    body?: string,
  ): Promise<unknown> {
    const doFetch = this.options.fetch ?? globalThis.fetch;
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...this.options.headers,
    };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const init: Parameters<FetchLike>[1] = {
      method: this.options.method ?? 'GET',
      headers,
      signal,
    };
    if (body !== undefined) init.body = body;
    const response = await doFetch(url, init);
    if (!response.ok)
      throw new HttpError(response.status, response.statusText, url);
    return response.json();
  }
}
