import { describe, expect, it, vi } from 'vitest';
import { createRestProvider } from './rest.js';

const json = (body: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(body), init);
const request = (query: Record<string, unknown>) => ({
  signal: new AbortController().signal,
  query,
});

describe('WarDataView DATA-A01-F16 REST adapter', () => {
  it('DATA-A01-F16 maps paging styles, paths, headers and hooks', async () => {
    const fetcher = vi.fn((...args: [string, unknown]) =>
      Promise.resolve(
        json({
          data: { rows: [{ id: 1 }] },
          meta: { count: args.length + 7 },
        }),
      ),
    );
    const afterResponse = vi.fn();
    const provider = createRestProvider({
      url: '/api/items',
      itemsPath: 'data.rows',
      totalPath: 'meta.count',
      headers: { Authorization: 'Bearer token' },
      beforeRequest: (req) => ({
        ...req,
        headers: { ...req.headers, 'X-Trace': '1' },
      }),
      afterResponse,
      fetch: fetcher,
    });
    const result = await provider.load(
      request({ pageIndex: 2, pageSize: 25 }),
      {
        reason: 'page',
      },
    );
    expect(result).toEqual({ items: [{ id: 1 }], total: 9 });
    expect(fetcher.mock.calls[0]![0]).toBe('/api/items?page=3&size=25');
    expect(fetcher.mock.calls[0]![1]).toMatchObject({
      headers: { Authorization: 'Bearer token', 'X-Trace': '1' },
    });
    expect(afterResponse).toHaveBeenCalledTimes(1);
    const offset = createRestProvider({
      url: '/api?x=1',
      paging: 'offset',
      paramMap: { limit: 'take' },
      fetch: fetcher,
      itemsPath: 'data.rows',
    });
    await offset.load(request({ pageIndex: 2, pageSize: 25 }), {
      reason: 'page',
    });
    expect(fetcher.mock.calls[1]![0]).toBe('/api?x=1&offset=50&take=25');
  });
  it('DATA-A01-F16 reads the total from a header and normalizes HTTP errors', async () => {
    const provider = createRestProvider({
      url: '/api',
      totalHeader: 'X-Total',
      fetch: () =>
        Promise.resolve(json([{ id: 1 }], { headers: { 'X-Total': '77' } })),
    });
    expect(
      (
        (await provider.load(request({}), { reason: 'initial' })) as {
          total?: number;
        }
      ).total,
    ).toBe(77);
    const failing = createRestProvider({
      url: '/api',
      fetch: () => Promise.resolve(json({}, { status: 503 })),
    });
    await expect(
      failing.load(request({}), { reason: 'initial' }),
    ).rejects.toMatchObject({ status: 503 });
  });
});
