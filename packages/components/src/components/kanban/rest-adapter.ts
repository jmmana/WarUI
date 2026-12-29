/**
 * A `dataAdapter` over plain HTTP endpoints. It is its own entry
 * (`components/kanban/rest-adapter.js`): a board without it downloads none of this.
 */
import type {
  KanbanAdapterContext,
  KanbanDataAdapter,
  KanbanItemsPage,
} from './data-types.js';
import type { KanbanCard, KanbanColumn } from './kanban-types.js';

/** Where each call goes: `/path/:name`, optionally with a method in front (`PUT /cards/:id`). */
export interface KanbanRestEndpoints {
  readonly columns?: string;
  readonly items?: string;
  readonly move?: string;
  readonly create?: string;
  readonly update?: string;
  readonly delete?: string;
}

/** The call a transform hook is working on. */
export interface KanbanRestCall {
  readonly method: keyof KanbanDataAdapter;
  readonly url: string;
  readonly httpMethod: string;
}

export interface KanbanRestAdapterOptions {
  /** Only the endpoints given become adapter methods; the board hides the controls of the rest. */
  readonly endpoints: KanbanRestEndpoints;
  /** Prefix of every endpoint. */
  readonly baseUrl?: string;
  /** Sent with every request; `headers` here are merged under those of `getHeaders`. */
  readonly requestInit?: RequestInit;
  /** Asked before each request, for tokens that change. */
  readonly getHeaders?: () => HeadersInit | Promise<HeadersInit>;
  /** Replaces the global `fetch`. */
  readonly fetchImpl?: typeof fetch;
  /** Changes the body before it is sent. */
  readonly transformRequest?: (body: unknown, call: KanbanRestCall) => unknown;
  /** Changes the parsed answer before the board reads it, for envelopes such as `{ data }`. */
  readonly transformResponse?: (data: unknown, call: KanbanRestCall) => unknown;
}

/** What a failed request rejects with; the board passes it on in `war-error`. */
export interface KanbanRestError extends Error {
  readonly status: number;
  /** True for timeouts, rate limits and server faults. */
  readonly retryable: boolean;
  /** The parsed body of the answer. */
  readonly body: unknown;
}

type Params = Record<string, unknown>;

const httpMethods: Record<keyof KanbanDataAdapter, string> = {
  loadColumns: 'GET',
  loadItems: 'GET',
  moveItem: 'PATCH',
  createItem: 'POST',
  updateItem: 'PUT',
  deleteItem: 'DELETE',
};

/** Returns a value as it is written in a URL; objects go as JSON. */
function formatParam(value: unknown): string {
  return typeof value === 'object'
    ? JSON.stringify(value)
    : // eslint-disable-next-line @typescript-eslint/no-base-to-string
      String(value);
}

/** Fills the `:name` parts of a template; for a read, what is left becomes the query. */
function formatUrl(template: string, params: Params, isRead: boolean): string {
  const used = new Set<string>();
  const path = template.replace(/:([A-Za-z]\w*)/g, (_, name: string) => {
    used.add(name);
    if (params[name] === undefined)
      throw new Error(
        `createRestAdapter: no value for ":${name}" in "${template}"`,
      );
    return encodeURIComponent(formatParam(params[name]));
  });
  if (!isRead) return path;
  const rest = Object.entries(params)
    .filter(([name, value]) => !used.has(name) && value !== undefined)
    .map(
      ([name, value]) =>
        `${encodeURIComponent(name)}=${encodeURIComponent(formatParam(value))}`,
    );
  return rest.length
    ? `${path}${path.includes('?') ? '&' : '?'}${rest.join('&')}`
    : path;
}

/** Returns the body of an answer: JSON when it parses, the text when not, nothing when empty. */
async function parseAnswer(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

/** Builds the error of an answer outside 200-299. */
function createRestError(
  response: Response,
  call: KanbanRestCall,
  body: unknown,
): KanbanRestError {
  const { status } = response;
  const message = (body as { message?: unknown } | undefined)?.message;
  return Object.assign(
    new Error(
      typeof message === 'string'
        ? message
        : `${call.httpMethod} ${call.url} answered ${status}`,
    ),
    {
      status,
      retryable: status === 408 || status === 429 || status >= 500,
      body,
    },
  );
}

/** Sends one request and returns the parsed, transformed answer. */
async function handleRequest(
  options: KanbanRestAdapterOptions,
  method: keyof KanbanDataAdapter,
  template: string,
  params: Params,
  body: unknown,
  { signal }: KanbanAdapterContext,
): Promise<unknown> {
  const [, verb, path] = /^(?:([A-Z]+) +)?(.*)$/.exec(template)!;
  const httpMethod = verb ?? httpMethods[method];
  const isRead = httpMethod === 'GET' || httpMethod === 'DELETE';
  const url = (options.baseUrl ?? '') + formatUrl(path!, params, isRead);
  const call: KanbanRestCall = { method, url, httpMethod };
  const headers = new Headers(options.requestInit?.headers);
  if (options.getHeaders)
    new Headers(await options.getHeaders()).forEach((value, name) =>
      headers.set(name, value),
    );
  const init: RequestInit = {
    ...options.requestInit,
    method: httpMethod,
    headers,
    signal,
  };
  if (!isRead) {
    const sent = options.transformRequest
      ? options.transformRequest(body, call)
      : body;
    if (!headers.has('content-type'))
      headers.set('content-type', 'application/json');
    init.body = JSON.stringify(sent);
  }
  const send = options.fetchImpl ?? globalThis.fetch.bind(globalThis);
  const response = await send(url, init);
  const data = await parseAnswer(response);
  if (!response.ok) throw createRestError(response, call, data);
  return options.transformResponse
    ? options.transformResponse(data, call)
    : data;
}

/** Returns a list, or says which answer was not one. */
function parseList<T>(data: unknown, method: string): T[] {
  if (Array.isArray(data)) return data as T[];
  throw new Error(
    `createRestAdapter: ${method} expected a list; map an envelope with transformResponse`,
  );
}

/** Adds a method for each change endpoint that was given. */
function setSaveMethods(
  adapter: KanbanDataAdapter,
  options: KanbanRestAdapterOptions,
): void {
  const { move, create, update } = options.endpoints;
  const remove = options.endpoints.delete;
  if (move)
    adapter.moveItem = (request, context) =>
      handleRequest(
        options,
        'moveItem',
        move,
        { ...request },
        request,
        context,
      );
  if (create)
    adapter.createItem = (card, context) =>
      handleRequest(options, 'createItem', create, { ...card }, card, context);
  if (update)
    adapter.updateItem = (card, context) =>
      handleRequest(options, 'updateItem', update, { ...card }, card, context);
  if (remove)
    adapter.deleteItem = (id, context) =>
      handleRequest(options, 'deleteItem', remove, { id }, undefined, context);
}

/** Returns a data adapter over HTTP endpoints. Nothing is requested until the board calls it. */
export function createRestAdapter(
  options: KanbanRestAdapterOptions,
): KanbanDataAdapter {
  const { columns, items } = options.endpoints;
  const adapter: KanbanDataAdapter = {};
  if (columns)
    adapter.loadColumns = async (context) =>
      parseList<KanbanColumn>(
        await handleRequest(
          options,
          'loadColumns',
          columns,
          {},
          undefined,
          context,
        ),
        'loadColumns',
      );
  if (items)
    adapter.loadItems = async (query, context) => {
      const data = await handleRequest(
        options,
        'loadItems',
        items,
        { ...query },
        undefined,
        context,
      );
      // A column read in parts answers `{ items, ... }` instead of a list.
      return Array.isArray((data as KanbanItemsPage | undefined)?.items)
        ? (data as KanbanItemsPage)
        : parseList<KanbanCard>(data, 'loadItems');
    };
  setSaveMethods(adapter, options);
  return adapter;
}
