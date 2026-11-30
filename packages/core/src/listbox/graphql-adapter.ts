import type {
  AdapterCapabilities,
  AdapterRequest,
  AdapterResponse,
  DataAdapter,
} from './adapter.js';
import { getPath } from './options.js';
import { HttpError, type FetchLike } from './rest-adapter.js';

export interface GraphQLRequest {
  endpoint: string;
  /** The document is sent as written. Variables travel separately and are never interpolated. */
  document: string;
  variables: Record<string, unknown>;
}

export interface GraphQLResponse {
  data?: unknown;
  errors?: readonly unknown[];
}

/** An operation failed and returned no usable data. */
export class GraphQLError extends Error {
  constructor(readonly errors: readonly unknown[]) {
    super('The GraphQL operation returned errors and no data.');
    this.name = 'GraphQLError';
  }
}

export interface GraphQLAdapterOptions {
  endpoint: string;
  document: string;
  /** Builds the variables. Defaults to `{ query, first, after }`. */
  variables?: (request: AdapterRequest) => Record<string, unknown>;
  /** Path to the list or connection in `data`, for example `users`. */
  itemsPath: string;
  /** Path to `{ hasNextPage, endCursor }`. Defaults to `<itemsPath>.pageInfo`. */
  pageInfoPath?: string;
  totalPath?: string;
  /** Document to resolve one item. Receives `{ id }` as variables. */
  resolveDocument?: string;
  /** Path to the resolved item in `data`. */
  resolveItemPath?: string;
  /** Replaces `fetch`: receives the request and the signal, returns the response body. */
  transport?: (
    request: GraphQLRequest,
    signal: AbortSignal,
  ) => Promise<GraphQLResponse>;
  headers?: Record<string, string>;
  fetch?: FetchLike;
}

/**
 * A GraphQL adapter. It supports both the connection shape (`edges[].node` with `pageInfo`) and a
 * plain list. Partial data with errors is returned with `warnings` instead of failing.
 */
export class GraphQLAdapter<T> implements DataAdapter<T> {
  readonly capabilities: AdapterCapabilities;

  constructor(private readonly options: GraphQLAdapterOptions) {
    this.capabilities = {
      paging: true,
      resolve: options.resolveDocument !== undefined,
      total: options.totalPath !== undefined,
    };
  }

  async fetch(request: AdapterRequest): Promise<AdapterResponse<T>> {
    const { options } = this;
    const variables = options.variables
      ? options.variables(request)
      : this.defaultVariables(request);
    const response = await this.send(
      { endpoint: options.endpoint, document: options.document, variables },
      request.signal,
    );
    const data = response.data;
    if (data === null || data === undefined) {
      throw new GraphQLError(response.errors ?? []);
    }
    const list = getPath(data, options.itemsPath);
    const items = this.toItems(list);
    const page: AdapterResponse<T> = { items };
    const info = getPath(
      data,
      options.pageInfoPath ?? `${options.itemsPath}.pageInfo`,
    ) as { hasNextPage?: boolean; endCursor?: string | null } | undefined;
    if (info?.hasNextPage && typeof info.endCursor === 'string') {
      page.nextCursor = info.endCursor;
    }
    const total =
      options.totalPath === undefined
        ? undefined
        : getPath(data, options.totalPath);
    if (typeof total === 'number') page.total = total;
    if (response.errors?.length) page.warnings = response.errors;
    return page;
  }

  async resolve(key: unknown, signal: AbortSignal): Promise<T | null> {
    const { options } = this;
    if (!options.resolveDocument) return null;
    const response = await this.send(
      {
        endpoint: options.endpoint,
        document: options.resolveDocument,
        variables: { id: key },
      },
      signal,
    );
    const item = getPath(response.data, options.resolveItemPath ?? 'node');
    return (item ?? null) as T | null;
  }

  private defaultVariables(request: AdapterRequest): Record<string, unknown> {
    const variables: Record<string, unknown> = { query: request.query };
    if (request.pageSize !== undefined) variables['first'] = request.pageSize;
    if (request.cursor !== undefined) variables['after'] = request.cursor;
    return { ...variables, ...request.extraParams };
  }

  private toItems(list: unknown): T[] {
    if (Array.isArray(list)) return list as T[];
    const edges = (list as { edges?: unknown } | null | undefined)?.edges;
    if (Array.isArray(edges)) {
      return edges.map((edge: { node: T }) => edge.node);
    }
    throw new TypeError(
      'The GraphQL response has neither a list nor a connection at itemsPath.',
    );
  }

  private async send(
    request: GraphQLRequest,
    signal: AbortSignal,
  ): Promise<GraphQLResponse> {
    const { transport } = this.options;
    if (transport) return transport(request, signal);
    const doFetch = this.options.fetch ?? globalThis.fetch;
    const response = await doFetch(request.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...this.options.headers,
      },
      body: JSON.stringify({
        query: request.document,
        variables: request.variables,
      }),
      signal,
    });
    if (!response.ok)
      throw new HttpError(
        response.status,
        response.statusText,
        request.endpoint,
      );
    return (await response.json()) as GraphQLResponse;
  }
}
