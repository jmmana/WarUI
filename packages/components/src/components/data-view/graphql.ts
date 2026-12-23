import type {
  WarDataViewDataProvider,
  WarDataViewGraphQLError,
  WarDataViewGraphQLOptions,
  WarDataViewItem,
} from './types.js';

const walk = (source: unknown, path: string): unknown => {
  let value = source;
  for (const part of path.split('.')) {
    if (value === null || typeof value !== 'object') return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return value;
};

/** Builds a data provider for a GraphQL endpoint with offset or cursor paging. */
export function createGraphQLProvider(
  options: WarDataViewGraphQLOptions,
): WarDataViewDataProvider {
  const cursors = new Map<number, string | null>([[0, null]]);
  const style = options.paginationStyle ?? 'offset';
  return {
    async load({ signal, query }) {
      const size = Number(query.pageSize) || 20;
      const index = Math.max(0, Number(query.pageIndex) || 0);
      const base: Record<string, unknown> = {
        sort: query.sort,
        filter: query.filter,
      };
      if (style === 'cursor') {
        base.first = size;
        base.after = cursors.get(index) ?? null;
      } else {
        base.offset = index * size;
        base.limit = size;
      }
      const { items, total } = await computeVariables(options, base, query, signal, style, cursors, index);
      return {
        items: items as WarDataViewItem[],
        total: typeof total === 'number' ? total : null,
      };
    },
  };
}

/** Computes variables for createGraphQLProvider. */
async function computeVariables(options: WarDataViewGraphQLOptions, base: Record<string, unknown>, query: Readonly<Record<string, unknown>>, signal: AbortSignal, style: string, cursors: Map<number, string | null>, index: number) {
  const variables = options.mapVariables?.(base, query) ?? base;
  options.onVariables?.(variables);
  const response = await (options.fetch ?? fetch)(options.endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    body: JSON.stringify({ query: options.document, variables }),
    signal,
  });
  if (!response.ok)
    throw Object.assign(new Error(`HTTP ${response.status}`), {
      status: response.status,
    });
  const body = (await response.json()) as {
    data?: unknown;
    errors?: WarDataViewGraphQLError[];
  };
  const errors = body.errors ?? [];
  if (body.data === null || body.data === undefined)
    throw Object.assign(
      new Error(errors[0]?.message ?? 'GraphQL request failed'),
      { code: 'graphql' }
    );
  if (errors.length) options.onWarning?.(errors);
  const items = (options.selectItems ?? ((data) => walk(data, 'items')))(
    body.data
  );
  if (!Array.isArray(items))
    throw Object.assign(
      new Error('GraphQL selectItems must return an array'),
      {
        code: 'schema',
      }
    );
  if (style === 'cursor') {
    const end = options.selectCursor?.(body.data);
    if (typeof end === 'string') cursors.set(index + 1, end);
  }
  const total = options.selectTotal?.(body.data);
  return { items, total };
}
