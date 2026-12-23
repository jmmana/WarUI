import type {
  WarDataListProvider,
  WarDataListRequest,
  WarDataListResponse,
} from './types.js';

export interface WarDataListRestConfig {
  url: string;
  /** Query parameter names. */
  paramMap?: {
    start?: string;
    count?: string;
    page?: string;
    size?: string;
    sort?: string;
    filter?: string;
    cursor?: string;
  };
  /** Dotted paths into the JSON body. */
  responseMap?: { items?: string; total?: string; nextCursor?: string };
  headers?: Record<string, string> | (() => Record<string, string>);
  fetchImpl?: typeof fetch;
}
export interface WarDataListGraphQLConfig {
  endpoint: string;
  query: string;
  /** Dotted path to the connection (or plain list) in `data`. */
  connectionPath: string;
  variablesMap?: {
    first?: string;
    after?: string;
    orderBy?: string;
    filter?: string;
  };
  headers?: Record<string, string>;
  /** `keep` surfaces partial data with the error; `drop` discards it. */
  partialDataPolicy?: 'keep' | 'drop';
  fetchImpl?: typeof fetch;
}
export class WarDataListHttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'WarDataListHttpError';
  }
}
export class WarDataListMappingError extends Error {
  constructor(readonly path: string) {
    super(`Response is missing the mapped path "${path}"`);
    this.name = 'WarDataListMappingError';
  }
}

const read = (value: unknown, path: string): unknown => {
  let current = value;
  for (const part of path.split('.').filter(Boolean)) {
    if (current === null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
};
const sortParts = (sort: unknown): string[] => {
  const list = Array.isArray(sort) ? sort : sort ? [sort] : [];
  return list
    .map((entry) => entry as { field?: string; direction?: string })
    .filter((entry) => entry.field)
    .map((entry) => `${entry.direction === 'desc' ? '-' : ''}${entry.field}`);
};

/** Builds the request URL; exported so demos can display it. */
export function buildRestUrl(
  config: WarDataListRestConfig,
  request: WarDataListRequest,
): string {
  const map = {
    start: 'offset',
    count: 'limit',
    sort: 'sort',
    filter: 'q',
    cursor: 'cursor',
    ...config.paramMap,
  };
  const params: [string, string][] = [];
  if (map.page && config.paramMap?.page) {
    params.push([
      map.page,
      String(Math.floor(request.start / Math.max(1, request.count)) + 1),
    ]);
    params.push([config.paramMap.size ?? 'size', String(request.count)]);
  } else {
    params.push([map.start, String(request.start)]);
    params.push([map.count, String(request.count)]);
  }
  const sorts = sortParts(request.sort);
  if (sorts.length) params.push([map.sort, sorts.join(',')]);
  if (request.filter !== undefined && request.filter !== '')
    params.push([
      map.filter,
      typeof request.filter === 'string'
        ? request.filter
        : JSON.stringify(request.filter),
    ]);
  if (request.cursor !== undefined && request.cursor !== null)
    params.push([
      map.cursor,
      typeof request.cursor === 'string'
        ? request.cursor
        : JSON.stringify(request.cursor),
    ]);
  const query = params
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(value)}`,
    )
    .join('&');
  const [base, hash] = config.url.split('#');
  return `${base}${base!.includes('?') ? '&' : '?'}${query}${hash ? `#${hash}` : ''}`;
}

export function createRestAdapter(
  config: WarDataListRestConfig,
): WarDataListProvider {
  const map = {
    items: 'items',
    total: 'total',
    nextCursor: 'nextCursor',
    ...config.responseMap,
  };
  return async (request): Promise<WarDataListResponse> => {
    const doFetch = config.fetchImpl ?? fetch;
    const headers =
      typeof config.headers === 'function' ? config.headers() : config.headers;
    const response = await doFetch(buildRestUrl(config, request), {
      signal: request.signal,
      headers: { accept: 'application/json', ...headers },
    });
    if (!response.ok)
      throw new WarDataListHttpError(
        response.status,
        `Request failed with status ${response.status}`,
      );
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      throw new TypeError('Response is not valid JSON');
    }
    const items = read(body, map.items);
    if (!Array.isArray(items)) throw new WarDataListMappingError(map.items);
    const total = read(body, map.total);
    const nextCursor = read(body, map.nextCursor);
    return {
      items,
      ...(typeof total === 'number' ? { total } : {}),
      ...(nextCursor !== undefined && nextCursor !== null
        ? { nextCursor }
        : {}),
      hasMore:
        nextCursor !== undefined && nextCursor !== null
          ? true
          : typeof total === 'number'
            ? request.start + items.length < total
            : items.length >= request.count,
    };
  };
}

type GraphQLNames = { first: string; after: string; orderBy: string; filter: string };
type GraphQLNode =
  | {
      edges?: ({ node?: unknown } | null)[];
      pageInfo?: { endCursor?: unknown; hasNextPage?: boolean };
    }
  | unknown[]
  | undefined;

/** Builds the GraphQL variables from the data request. */
function buildGraphQLVariables(names: GraphQLNames, request: WarDataListRequest) {
  const variables: Record<string, unknown> = { [names.first]: request.count };
  if (request.cursor !== undefined && request.cursor !== null)
    variables[names.after] = request.cursor;
  const sorts = sortParts(request.sort);
  if (sorts.length) variables[names.orderBy] = request.sort;
  if (request.filter !== undefined && request.filter !== '')
    variables[names.filter] = request.filter;
  return variables;
}

/** Converts a GraphQL connection node into a provider response. */
function readGraphQLConnection(node: GraphQLNode, count: number, connectionPath: WarDataListGraphQLConfig['connectionPath']): WarDataListResponse {
  if (Array.isArray(node))
    return { items: node, hasMore: node.length >= count };
  if (!node || !Array.isArray(node.edges))
    throw new WarDataListMappingError(connectionPath);
  const items = node.edges
    .map((edge) => edge?.node)
    .filter((entry) => entry !== null && entry !== undefined);
  const info = node.pageInfo;
  return {
    items,
    nextCursor: info?.endCursor,
    hasMore: info?.hasNextPage ?? items.length >= count,
  };
}

export function createGraphQLAdapter(
  config: WarDataListGraphQLConfig,
): WarDataListProvider {
  const names: GraphQLNames = {
    first: 'first',
    after: 'after',
    orderBy: 'orderBy',
    filter: 'filter',
    ...config.variablesMap,
  };
  return async (request): Promise<WarDataListResponse> => {
    const variables = buildGraphQLVariables(names, request);
    const doFetch = config.fetchImpl ?? fetch;
    const response = await doFetch(config.endpoint, {
      method: 'POST',
      signal: request.signal,
      headers: { 'content-type': 'application/json', ...config.headers },
      body: JSON.stringify({ query: config.query, variables }),
    });
    if (!response.ok)
      throw new WarDataListHttpError(
        response.status,
        `Request failed with status ${response.status}`,
      );
    const body = (await response.json()) as {
      data?: unknown;
      errors?: { message?: string }[];
    };
    const node = read(body.data, config.connectionPath) as GraphQLNode;
    if (body.errors?.length) {
      const error = new Error(
        body.errors.map((entry) => entry.message ?? 'GraphQL error').join('; '),
      ) as Error & {
        partial?: unknown;
      };
      if (config.partialDataPolicy === 'keep') error.partial = node;
      throw error;
    }
    return readGraphQLConnection(node, request.count, config.connectionPath);
  };
}
