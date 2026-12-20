import type {
  WarDataViewDataProvider,
  WarDataViewItem,
  WarDataViewRestOptions,
  WarDataViewRestRequest,
} from './types.js';

const read = (source: unknown, path: string | undefined): unknown => {
  if (!path) return source;
  let value = source;
  for (const part of path.split('.')) {
    if (value === null || typeof value !== 'object') return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return value;
};

/** Builds a data provider that talks to a REST endpoint with fetch. */
export function createRestProvider(
  options: WarDataViewRestOptions,
): WarDataViewDataProvider {
  const names = {
    page: 'page',
    size: 'size',
    offset: 'offset',
    limit: 'limit',
    sort: 'sort',
    filter: 'filter',
    ...options.paramMap,
  };
  const serialize =
    options.serializeQuery ??
    ((params: Readonly<Record<string, string>>) =>
      new URLSearchParams(params).toString());
  return {
    async load({ signal, query }) {
      const params: Record<string, string> = {};
      const size = Number(query.pageSize);
      const index = Number(query.pageIndex);
      const { response, body, items }: { response: Response; body: unknown; items: unknown; } = await computeTextForLoad(size, options, params, names, index, query, serialize, signal);
      const header = options.totalHeader
        ? response.headers.get(options.totalHeader)
        : null;
      const raw = header ?? read(body, options.totalPath);
      const total = raw === null || raw === undefined ? NaN : Number(raw);
      return {
        items: items as WarDataViewItem[],
        total: Number.isFinite(total) ? total : null,
      };
    },
  };
}

/** Computes text for load for load. */
async function computeTextForLoad(size: number, options: WarDataViewRestOptions, params: Record<string, string>, names: { page: string; size: string; offset: string; limit: string; sort: string; filter: string; }, index: number, query: Readonly<Record<string, unknown>>, serialize: (params: Readonly<Record<string, string>>) => string, signal: AbortSignal) {
  if (Number.isFinite(size) && size > 0) {
    if (options.paging === 'offset') {
      params[names.offset] = String(
        (Number.isFinite(index) ? index : 0) * size
      );
      params[names.limit] = String(size);
    } else {
      params[names.page] = String(
        (Number.isFinite(index) ? index : 0) + (options.pageBase ?? 1)
      );
      params[names.size] = String(size);
    }
  }
  if (query.sort !== undefined)
    params[names.sort] = JSON.stringify(query.sort);
  if (query.filter !== undefined)
    params[names.filter] = JSON.stringify(query.filter);
  const text = serialize(params);
  const url = text
    ? `${options.url}${options.url.includes('?') ? '&' : '?'}${text}`
    : options.url;
  let request: WarDataViewRestRequest = {
    url,
    headers: { Accept: 'application/json', ...options.headers },
    signal,
  };
  request = (await options.beforeRequest?.(request)) ?? request;
  const response = await (options.fetch ?? fetch)(request.url, {
    headers: request.headers,
    signal,
  });
  await options.afterResponse?.(response);
  if (!response.ok)
    throw Object.assign(
      new Error(`HTTP ${response.status} ${response.statusText}`.trim()),
      { status: response.status, headers: response.headers }
    );
  const body: unknown = await response.json();
  const items = read(body, options.itemsPath);
  if (!Array.isArray(items))
    throw Object.assign(
      new Error(`No items array at "${options.itemsPath ?? ''}"`),
      { code: 'schema' }
    );
  return { response, body, items };
}
