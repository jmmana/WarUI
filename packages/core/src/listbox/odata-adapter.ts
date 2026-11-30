import type {
  AdapterCapabilities,
  AdapterRequest,
  AdapterResponse,
  DataAdapter,
} from './adapter.js';
import { HttpError, type FetchLike } from './rest-adapter.js';

export interface ODataAdapterOptions {
  serviceUrl: string;
  entitySet: string;
  /** `$filter` template. `{query}` is replaced by the escaped query. Default `contains(Name,'{query}')`. */
  filterTemplate?: string;
  select?: readonly string[];
  orderBy?: string;
  /** `inline` adds `$count=true` so the response carries `@odata.count`. */
  countMode?: 'none' | 'inline';
  /** How keys are written when resolving: `'1'` (string) or `1` (number). */
  keyFormat?: 'string' | 'number';
  headers?: Record<string, string>;
  /** Defaults to the global `fetch`. */
  fetch?: FetchLike;
}

/** Escapes a value for an OData string literal: single quotes are doubled. */
export function escapeODataString(value: string): string {
  return value.replace(/'/g, "''");
}

/** An adapter for OData v4 services. `@odata.nextLink` is used as the cursor. */
export class ODataAdapter<T> implements DataAdapter<T> {
  readonly capabilities: AdapterCapabilities;

  constructor(private readonly options: ODataAdapterOptions) {
    this.capabilities = {
      paging: true,
      resolve: true,
      total: options.countMode === 'inline',
      sort: false,
    };
  }

  async fetch(request: AdapterRequest): Promise<AdapterResponse<T>> {
    const { options } = this;
    // A next link is a complete URL; follow it as-is.
    const url =
      typeof request.cursor === 'string'
        ? request.cursor
        : this.buildUrl(request);
    const data = (await this.send(url, request.signal)) as Record<
      string,
      unknown
    >;
    const items = data['value'];
    if (!Array.isArray(items)) {
      throw new TypeError('The OData response does not contain a value array.');
    }
    const page: AdapterResponse<T> = { items: items as T[] };
    const next = data['@odata.nextLink'];
    if (typeof next === 'string') page.nextCursor = next;
    const count = data['@odata.count'];
    if (options.countMode === 'inline' && typeof count === 'number')
      page.total = count;
    return page;
  }

  async resolve(key: unknown, signal: AbortSignal): Promise<T | null> {
    const { options } = this;
    const literal =
      options.keyFormat === 'number'
        ? String(Number(key))
        : `'${escapeODataString(String(key))}'`;
    const url = `${this.base()}/${options.entitySet}(${encodeURIComponent(literal)})`;
    return ((await this.send(url, signal)) ?? null) as T | null;
  }

  private base(): string {
    return this.options.serviceUrl.replace(/\/+$/, '');
  }

  private buildUrl(request: AdapterRequest): string {
    const { options } = this;
    const parts: string[] = [];
    const query = request.query.trim();
    if (query !== '') {
      const template = options.filterTemplate ?? "contains(Name,'{query}')";
      const filter = template.replace('{query}', escapeODataString(query));
      parts.push(`$filter=${encodeURIComponent(filter)}`);
    }
    if (options.select?.length)
      parts.push(`$select=${options.select.map(encodeURIComponent).join(',')}`);
    if (options.orderBy)
      parts.push(`$orderby=${encodeURIComponent(options.orderBy)}`);
    if (request.pageSize !== undefined) {
      parts.push(`$top=${request.pageSize}`);
      if (request.offset > 0) parts.push(`$skip=${request.offset}`);
    }
    if (options.countMode === 'inline') parts.push('$count=true');
    const search = parts.length ? `?${parts.join('&')}` : '';
    return `${this.base()}/${options.entitySet}${search}`;
  }

  private async send(url: string, signal: AbortSignal): Promise<unknown> {
    const doFetch = this.options.fetch ?? globalThis.fetch;
    const response = await doFetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json', ...this.options.headers },
      signal,
    });
    if (!response.ok)
      throw new HttpError(response.status, response.statusText, url);
    return response.json();
  }
}
