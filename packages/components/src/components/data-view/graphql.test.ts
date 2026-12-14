import { describe, expect, it, vi } from 'vitest';
import { createGraphQLProvider } from './graphql.js';

const reply = (body: unknown) =>
  Promise.resolve(new Response(JSON.stringify(body)));
const ask = (query: Record<string, unknown>) => ({
  signal: new AbortController().signal,
  query,
});
const sent = (fetcher: ReturnType<typeof vi.fn>, call: number) =>
  JSON.parse((fetcher.mock.calls[call]![1] as { body: string }).body) as {
    variables: Record<string, unknown>;
  };

describe('WarDataView DATA-A01-F17 GraphQL adapter', () => {
  it('DATA-A01-F17 tracks cursors in both directions', async () => {
    let page = 0;
    const fetcher = vi.fn(() =>
      reply({
        data: { items: [{ id: page }], end: `c${++page}`, count: 30 },
      }),
    );
    const provider = createGraphQLProvider({
      endpoint: '/graphql',
      document: 'query { items }',
      paginationStyle: 'cursor',
      selectCursor: (data) => (data as { end: string }).end,
      selectTotal: (data) => (data as { count: number }).count,
      fetch: fetcher,
    });
    const ctx = { reason: 'page' as const };
    await provider.load(ask({ pageIndex: 0, pageSize: 10 }), ctx);
    await provider.load(ask({ pageIndex: 1, pageSize: 10 }), ctx);
    const back = await provider.load(ask({ pageIndex: 0, pageSize: 10 }), ctx);
    expect(sent(fetcher, 0).variables).toMatchObject({
      first: 10,
      after: null,
    });
    expect(sent(fetcher, 1).variables).toMatchObject({ after: 'c1' });
    expect(sent(fetcher, 2).variables).toMatchObject({ after: null });
    expect((back as { total?: number }).total).toBe(30);
  });
  it('DATA-A01-F17 maps offset variables, warns on partial errors and fails on full errors', async () => {
    const warn = vi.fn();
    const ok = createGraphQLProvider({
      endpoint: '/graphql',
      document: 'q',
      onWarning: warn,
      fetch: () =>
        reply({
          data: { items: [{ id: 1 }] },
          errors: [{ message: 'partial' }],
        }),
    });
    const result = await ok.load(ask({ pageIndex: 2, pageSize: 5 }), {
      reason: 'page',
    });
    expect((result as { items: unknown[] }).items).toHaveLength(1);
    expect(warn).toHaveBeenCalledWith([{ message: 'partial' }]);
    const bad = createGraphQLProvider({
      endpoint: '/graphql',
      document: 'q',
      fetch: () => reply({ data: null, errors: [{ message: 'boom' }] }),
    });
    await expect(bad.load(ask({}), { reason: 'initial' })).rejects.toThrow(
      'boom',
    );
  });
});
