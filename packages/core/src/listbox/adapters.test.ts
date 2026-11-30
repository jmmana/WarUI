import { describe, expect, test, vi } from 'vitest';
import {
  AsyncSource,
  FilterIndex,
  HttpError,
  ODataAdapter,
  OptionModel,
  RestAdapter,
  adapterDataSource,
  adapterResolveValue,
  checkAdapterConformance,
  escapeODataString,
  searchOptions,
  type AdapterRequest,
  type DataAdapter,
  type FetchLike,
} from './index.js';

const json = (body: unknown, status = 200): ReturnType<FetchLike> =>
  Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Err',
    json: () => Promise.resolve(body),
  });

describe('A02-F17 large datasets', () => {
  const data = Array.from({ length: 5000 }, (_, i) => `Item ${i}`);

  test('maxResults caps the list and reports the hidden count', () => {
    const m = new OptionModel(data);
    const result = searchOptions(m, 'item 1', {
      filterMode: 'client',
      maxResults: 10,
    });
    expect(result.options).toHaveLength(10);
    expect(result.total).toBe(1111);
    expect(result.hidden).toBe(1101);
  });

  test('a precomputed index gives the same matches without folding again', () => {
    const accessor = vi.fn((s: string) => s);
    const m = new OptionModel(data, { textAccessor: accessor });
    const index = new FilterIndex(m, { ignoreCase: true });
    const config = { filterMode: 'client' as const };
    const plain = searchOptions(m, 'ITEM 49', config);
    const indexed = searchOptions(m, 'ITEM 49', { ...config, index });
    expect(indexed.options.map((o) => o.id)).toEqual(
      plain.options.map((o) => o.id),
    );
    expect(index.size).toBe(5000);
    searchOptions(m, 'item 1', { ...config, index });
    searchOptions(m, 'item 2', { ...config, index });
    expect(accessor).toHaveBeenCalledTimes(5000);
  });

  test('the index can match from the start and be rebuilt after a data change', () => {
    const m = new OptionModel(['alpha', 'beta']);
    const index = new FilterIndex(m);
    const config = {
      filterMode: 'client' as const,
      matchMode: 'startsWith' as const,
      index,
    };
    expect(searchOptions(m, 'be', config).options).toHaveLength(1);
    m.update(['gamma']);
    index.rebuild();
    expect(searchOptions(m, 'ga', config).options).toHaveLength(1);
  });

  test('without a cap everything is returned; a zero cap hides everything', () => {
    const m = new OptionModel(['a', 'b']);
    expect(searchOptions(m, '', { filterMode: 'client' }).hidden).toBe(0);
    expect(
      searchOptions(m, '', { filterMode: 'client', maxResults: 0 }),
    ).toMatchObject({
      options: [],
      hidden: 2,
    });
  });
});

describe('A02-F18 adapter contract', () => {
  const memory = (caps: DataAdapter<string>['capabilities']) => {
    const seen: AdapterRequest[] = [];
    const resolve = vi.fn((key: unknown) =>
      Promise.resolve(key === 'k' ? 'Known' : null),
    );
    const adapter: DataAdapter<string> = {
      capabilities: caps,
      fetch: (request) => {
        seen.push(request);
        return Promise.resolve({
          items: ['a', 'b'],
          ...(caps.total ? { total: 2 } : {}),
        });
      },
      ...(caps.resolve ? { resolve } : {}),
    };
    return { adapter, seen, resolve };
  };

  test('fetch receives the request; undeclared capabilities are not passed', async () => {
    const plain = memory({});
    const source = new AsyncSource<string>({
      debounceMs: 0,
      pageSize: 5,
      dataSource: adapterDataSource(plain.adapter, {
        sort: { field: 'n', direction: 'asc' },
        extraParams: { x: 1 },
      }),
    });
    source.input('q');
    await Promise.resolve();
    await Promise.resolve();
    const request = plain.seen[0]!;
    expect(request).toMatchObject({
      query: 'q',
      offset: 0,
      extraParams: { x: 1 },
    });
    expect(request.pageSize).toBeUndefined();
    expect(request.sort).toBeUndefined();
    const full = memory({ paging: true, sort: true });
    adapterDataSource(full.adapter, () => ({
      sort: { field: 'n', direction: 'desc' },
    }))({
      query: 'q',
      offset: 0,
      pageSize: 5,
      cursor: 'c',
      reason: 'loadMore',
      signal: new AbortController().signal,
    });
    expect(full.seen[0]).toMatchObject({
      cursor: 'c',
      pageSize: 5,
      sort: { direction: 'desc' },
    });
  });

  test('resolve is only exposed when declared', async () => {
    expect(adapterResolveValue(memory({}).adapter, String)).toBeUndefined();
    const { adapter } = memory({ resolve: true });
    const lookup = adapterResolveValue(adapter, (s) => s.toUpperCase());
    expect(await lookup?.('k', new AbortController().signal)).toBe('KNOWN');
    expect(await lookup?.('zzz', new AbortController().signal)).toBeNull();
  });

  test('the conformance suite passes for a correct adapter and fails a broken one', async () => {
    const good = await checkAdapterConformance(
      memory({ total: true, resolve: true }).adapter,
      {
        query: 'q',
        knownKey: 'k',
      },
    );
    expect(good.every((c) => c.ok)).toBe(true);
    const broken: DataAdapter<string> = {
      capabilities: { total: true },
      fetch: () => Promise.resolve({ items: ['a'] }),
    };
    const bad = await checkAdapterConformance(broken, { query: 'q' });
    expect(bad.some((c) => !c.ok)).toBe(true);
    const throwing: DataAdapter<string> = {
      capabilities: {},
      fetch: () => Promise.reject(new Error('x')),
    };
    expect(
      (await checkAdapterConformance(throwing, { query: 'q' })).some(
        (c) => !c.ok,
      ),
    ).toBe(true);
  });
});

describe('A02-F19 REST adapter', () => {
  const request = (extra: Partial<AdapterRequest> = {}): AdapterRequest => ({
    query: 'a&b=c',
    offset: 0,
    signal: new AbortController().signal,
    ...extra,
  });

  test('URL-encodes query values and passes the AbortSignal', async () => {
    const fetch = vi.fn<FetchLike>(() => json([{ n: 1 }]));
    const adapter = new RestAdapter<{ n: number }>({
      url: '/api/users',
      fetch,
    });
    const signal = new AbortController().signal;
    const page = await adapter.fetch(request({ signal }));
    expect(fetch.mock.calls[0]?.[0]).toBe('/api/users?q=a%26b%3Dc');
    expect(fetch.mock.calls[0]?.[1].signal).toBe(signal);
    expect(page.items).toEqual([{ n: 1 }]);
  });

  test('maps paging, items, total and next cursor', async () => {
    const fetch = vi.fn<FetchLike>(() =>
      json({ data: { rows: [1, 2] }, meta: { count: 9, next: 'c2' } }),
    );
    const adapter = new RestAdapter<number>({
      url: '/api?x=1',
      queryParam: 'search',
      itemsPath: 'data.rows',
      totalPath: 'meta.count',
      nextCursorPath: 'meta.next',
      pagingParams: { cursor: 'after', offset: 'skip', pageSize: 'limit' },
      fetch,
    });
    expect(adapter.capabilities).toMatchObject({
      paging: true,
      total: true,
      resolve: false,
    });
    const page = await adapter.fetch(
      request({ query: 'z', cursor: 'c1', pageSize: 2 }),
    );
    expect(fetch.mock.calls[0]?.[0]).toBe('/api?x=1&search=z&after=c1&limit=2');
    expect(page).toEqual({ items: [1, 2], total: 9, nextCursor: 'c2' });
    await adapter.fetch(
      request({
        query: '',
        offset: 4,
        pageSize: 2,
        extraParams: { tag: 'a b' },
      }),
    );
    expect(fetch.mock.calls[1]?.[0]).toContain('skip=4');
    expect(fetch.mock.calls[1]?.[0]).toContain('tag=a+b');
  });

  test('POST sends a JSON body', async () => {
    const fetch = vi.fn<FetchLike>(() => json([]));
    await new RestAdapter<string>({
      url: '/s',
      method: 'POST',
      headers: { Authorization: 'x' },
      fetch,
    }).fetch(request({ query: 'q', extraParams: { k: { a: 1 } } }));
    const init = fetch.mock.calls[0]?.[1];
    expect(init?.method).toBe('POST');
    expect(JSON.parse(init?.body ?? '{}')).toEqual({ q: 'q', k: { a: 1 } });
    expect(init?.headers).toMatchObject({
      Authorization: 'x',
      'Content-Type': 'application/json',
    });
  });

  test('resolveUrl supports {value} with encoding', async () => {
    const fetch = vi.fn<FetchLike>(() => json({ id: 'a/b' }));
    const adapter = new RestAdapter<{ id: string }>({
      url: '/u',
      resolveUrl: '/api/users/{value}',
      fetch,
    });
    expect(await adapter.resolve('a/b', new AbortController().signal)).toEqual({
      id: 'a/b',
    });
    expect(fetch.mock.calls[0]?.[0]).toBe('/api/users/a%2Fb');
  });

  test('non-2xx responses surface as HttpError with the status through requestError', async () => {
    const fetch = vi.fn<FetchLike>(() => json({}, 503));
    const adapter = new RestAdapter<string>({ url: '/x', fetch });
    const errors: unknown[] = [];
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: adapterDataSource(adapter),
      onRequestError: ({ error }) => errors.push(error),
    });
    source.input('q');
    await new Promise((r) => setTimeout(r, 0));
    expect(errors[0]).toBeInstanceOf(HttpError);
    expect((errors[0] as HttpError).status).toBe(503);
    expect(source.state).toBe('error');
  });

  test('a response without an items array is an error', async () => {
    const adapter = new RestAdapter<string>({
      url: '/x',
      itemsPath: 'rows',
      fetch: () => json({}),
    });
    await expect(adapter.fetch(request())).rejects.toBeInstanceOf(TypeError);
  });
});

describe('A02-F20 OData adapter', () => {
  const request = (extra: Partial<AdapterRequest> = {}): AdapterRequest => ({
    query: "O'Neil",
    offset: 0,
    signal: new AbortController().signal,
    ...extra,
  });
  const make = (fetch: FetchLike, extra = {}) =>
    new ODataAdapter<{ Id: number }>({
      serviceUrl: 'https://svc/odata/',
      entitySet: 'People',
      filterTemplate: "contains(LastName,'{query}')",
      fetch,
      ...extra,
    });

  test('doubles single quotes and builds $filter, $top, $skip, $select, $orderby', async () => {
    expect(escapeODataString("O'Neil")).toBe("O''Neil");
    const fetch = vi.fn<FetchLike>(() => json({ value: [{ Id: 1 }] }));
    await make(fetch, {
      select: ['Id', 'LastName'],
      orderBy: 'LastName desc',
    }).fetch(request({ pageSize: 10, offset: 20 }));
    const url = decodeURIComponent(fetch.mock.calls[0]?.[0] ?? '');
    expect(url).toContain("$filter=contains(LastName,'O''Neil')");
    expect(url).toContain('$top=10');
    expect(url).toContain('$skip=20');
    expect(url).toContain('$select=Id,LastName');
    expect(url).toContain('$orderby=LastName desc');
    expect(url.startsWith('https://svc/odata/People?')).toBe(true);
  });

  test('uses @odata.nextLink as the cursor and @odata.count as the total', async () => {
    const fetch = vi
      .fn<FetchLike>()
      .mockReturnValueOnce(
        json({
          value: [{ Id: 1 }],
          '@odata.nextLink': 'https://svc/next',
          '@odata.count': 7,
        }),
      )
      .mockReturnValueOnce(json({ value: [{ Id: 2 }] }));
    const adapter = make(fetch, { countMode: 'inline' });
    expect(adapter.capabilities).toMatchObject({
      paging: true,
      resolve: true,
      total: true,
    });
    const first = await adapter.fetch(request({ query: '' }));
    expect(first).toMatchObject({ nextCursor: 'https://svc/next', total: 7 });
    expect(fetch.mock.calls[0]?.[0]).toContain('$count=true');
    const second = await adapter.fetch(request({ cursor: 'https://svc/next' }));
    expect(fetch.mock.calls[1]?.[0]).toBe('https://svc/next');
    expect(second.nextCursor).toBeUndefined();
  });

  test('resolves by string and numeric keys', async () => {
    const fetch = vi.fn<FetchLike>(() => json({ Id: 12 }));
    const signal = new AbortController().signal;
    await make(fetch).resolve("a'b", signal);
    expect(decodeURIComponent(fetch.mock.calls[0]?.[0] ?? '')).toBe(
      "https://svc/odata/People('a''b')",
    );
    await make(fetch, { keyFormat: 'number' }).resolve('12', signal);
    expect(fetch.mock.calls[1]?.[0]).toBe('https://svc/odata/People(12)');
  });

  test('errors carry the HTTP status and a bad body is a TypeError', async () => {
    await expect(
      make(() => json({}, 401)).fetch(request()),
    ).rejects.toMatchObject({ status: 401 });
    await expect(
      make(() => json({ nope: 1 })).fetch(request()),
    ).rejects.toBeInstanceOf(TypeError);
  });
});
