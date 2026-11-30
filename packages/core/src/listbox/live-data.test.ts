import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
  ActiveTracker,
  AsyncSource,
  DataWatcher,
  GraphQLAdapter,
  GraphQLError,
  OptionModel,
  adapterDataSource,
  cacheKeyWith,
  scrollAdjustment,
  withHooks,
  type AdapterRequest,
  type DataAdapter,
  type FetchContext,
  type GraphQLRequest,
} from './index.js';

const request = (extra: Partial<AdapterRequest> = {}): AdapterRequest => ({
  query: 'ad',
  offset: 0,
  signal: new AbortController().signal,
  ...extra,
});

describe('A02-F21 GraphQL adapter', () => {
  const doc =
    'query($query:String,$first:Int,$after:String){users(q:$query,first:$first,after:$after){edges{node{id name}} pageInfo{hasNextPage endCursor}}}';
  const connection = (names: string[], next?: string) => ({
    data: {
      users: {
        edges: names.map((name) => ({ node: { name } })),
        pageInfo: { hasNextPage: next !== undefined, endCursor: next ?? null },
        totalCount: 9,
      },
    },
  });

  test('sends variables separately and never interpolates them into the document', async () => {
    const seen: GraphQLRequest[] = [];
    const adapter = new GraphQLAdapter<{ name: string }>({
      endpoint: '/graphql',
      document: doc,
      itemsPath: 'users',
      totalPath: 'users.totalCount',
      transport: (req) => {
        seen.push(req);
        return Promise.resolve(connection(['Ada'], 'c1'));
      },
    });
    const page = await adapter.fetch(
      request({ query: '"; drop', pageSize: 5, cursor: 'c0' }),
    );
    expect(seen[0]?.document).toBe(doc);
    expect(seen[0]?.document).not.toContain('drop');
    expect(seen[0]?.variables).toEqual({
      query: '"; drop',
      first: 5,
      after: 'c0',
    });
    expect(page).toEqual({
      items: [{ name: 'Ada' }],
      nextCursor: 'c1',
      total: 9,
    });
  });

  test('supports a plain list shape and a custom variables function', async () => {
    const adapter = new GraphQLAdapter<string>({
      endpoint: '/g',
      document: 'q',
      itemsPath: 'names',
      variables: (r) => ({ term: r.query }),
      transport: (req) =>
        Promise.resolve({ data: { names: [String(req.variables['term'])] } }),
    });
    expect((await adapter.fetch(request())).items).toEqual(['ad']);
  });

  test('partial data with errors is returned with warnings; no data throws GraphQLError', async () => {
    const partial = new GraphQLAdapter<{ name: string }>({
      endpoint: '/g',
      document: 'q',
      itemsPath: 'users',
      transport: () =>
        Promise.resolve({
          ...connection(['Ada']),
          errors: [{ message: 'field x failed' }],
        }),
    });
    const page = await partial.fetch(request());
    expect(page.items).toHaveLength(1);
    expect(page.warnings).toEqual([{ message: 'field x failed' }]);
    const source = new AsyncSource<{ name: string }>({
      debounceMs: 0,
      dataSource: adapterDataSource(partial),
    });
    source.input('q');
    await new Promise((r) => setTimeout(r, 0));
    expect(source.state).toBe('ready');
    expect(source.warnings).toHaveLength(1);
    const failing = new GraphQLAdapter<string>({
      endpoint: '/g',
      document: 'q',
      itemsPath: 'x',
      transport: () => Promise.resolve({ errors: [{ message: 'nope' }] }),
    });
    await expect(failing.fetch(request())).rejects.toBeInstanceOf(GraphQLError);
  });

  test('a response with neither list nor connection is a TypeError', async () => {
    const adapter = new GraphQLAdapter<string>({
      endpoint: '/g',
      document: 'q',
      itemsPath: 'x',
      transport: () => Promise.resolve({ data: { x: { other: 1 } } }),
    });
    await expect(adapter.fetch(request())).rejects.toBeInstanceOf(TypeError);
  });

  test('the default transport posts JSON through fetch and surfaces HTTP errors', async () => {
    const fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        statusText: 'OK',
        json: () => Promise.resolve(connection(['A'])),
      }),
    );
    const adapter = new GraphQLAdapter<{ name: string }>({
      endpoint: '/g',
      document: 'q',
      itemsPath: 'users',
      headers: { Authorization: 't' },
      fetch,
    });
    await adapter.fetch(request());
    const [url, init] = fetch.mock.calls[0] as unknown as [
      string,
      { method: string; body: string; headers: Record<string, string> },
    ];
    expect(url).toBe('/g');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toMatchObject({
      query: 'q',
      variables: { query: 'ad' },
    });
    expect(init.headers['Authorization']).toBe('t');
    const bad = new GraphQLAdapter<string>({
      endpoint: '/g',
      document: 'q',
      itemsPath: 'x',
      fetch: () =>
        Promise.resolve({
          ok: false,
          status: 500,
          statusText: 'x',
          json: () => Promise.resolve({}),
        }),
    });
    await expect(bad.fetch(request())).rejects.toMatchObject({ status: 500 });
  });

  test('resolve uses its own document and path; absent without resolveDocument', async () => {
    const adapter = new GraphQLAdapter<{ name: string }>({
      endpoint: '/g',
      document: 'q',
      itemsPath: 'users',
      resolveDocument: 'query($id:ID!){node(id:$id){name}}',
      transport: (req) =>
        Promise.resolve({
          data: { node: { name: String(req.variables['id']) } },
        }),
    });
    expect(adapter.capabilities.resolve).toBe(true);
    expect(await adapter.resolve('7', request().signal)).toEqual({ name: '7' });
    const none = new GraphQLAdapter<string>({
      endpoint: '/g',
      document: 'q',
      itemsPath: 'x',
    });
    expect(none.capabilities.resolve).toBe(false);
    expect(await none.resolve('7', request().signal)).toBeNull();
  });
});

describe('A02-F22 interceptors and transforms', () => {
  const base = (): DataAdapter<{ n: number }> => ({
    capabilities: { paging: true },
    fetch: vi.fn((r: AdapterRequest) =>
      Promise.resolve({ items: [{ n: r.query.length }, { n: 2 }] }),
    ),
  });

  test('hooks can be async, see the signal, and rewrite request, response and items', async () => {
    const inner = base();
    const signals: AbortSignal[] = [];
    const adapter = withHooks(inner, {
      beforeRequest: async (r) => {
        await Promise.resolve();
        signals.push(r.signal);
        return { ...r, query: 'rewritten' };
      },
      afterResponse: (response) => ({ ...response, total: 2 }),
      transformItems: (items) => items.map((i) => ({ n: i.n * 10 })),
    });
    const r = request();
    const page = await adapter.fetch(r);
    expect(signals[0]).toBe(r.signal);
    // eslint-disable-next-line @typescript-eslint/unbound-method
    expect(inner.fetch).toHaveBeenCalledWith(
      expect.objectContaining({ query: 'rewritten' }),
    );
    expect(page).toEqual({ items: [{ n: 90 }, { n: 20 }], total: 2 });
  });

  test('a throwing or rejecting hook becomes a requestError without crashing', async () => {
    const errors: unknown[] = [];
    const adapter = withHooks(base(), {
      beforeRequest: () => {
        throw new Error('hook');
      },
    });
    const source = new AsyncSource<{ n: number }>({
      debounceMs: 0,
      dataSource: adapterDataSource(adapter),
      onRequestError: ({ error }) => errors.push(error),
    });
    source.input('q');
    await new Promise((r) => setTimeout(r, 0));
    expect(errors).toHaveLength(1);
    expect(source.state).toBe('error');
    const rejecting = withHooks(base(), {
      afterResponse: () => Promise.reject(new Error('late')),
    });
    await expect(rejecting.fetch(request())).rejects.toThrow('late');
  });

  test('transformItems runs before the option accessors see the items', async () => {
    const adapter = withHooks(base(), {
      transformItems: (items) => items.map((i) => ({ n: i.n + 100 })),
    });
    const page = await adapter.fetch(request());
    const model = new OptionModel(page.items, {
      textAccessor: (i) => `#${i.n}`,
    });
    expect(model.options.map((o) => o.label)).toEqual(['#102', '#102']);
  });

  test('resolve and capabilities pass through', async () => {
    const inner: DataAdapter<string> = {
      capabilities: { resolve: true },
      fetch: () => Promise.resolve({ items: [] }),
      resolve: () => Promise.resolve('x'),
    };
    const wrapped = withHooks(inner, {});
    expect(wrapped.capabilities).toBe(inner.capabilities);
    expect(await wrapped.resolve?.('k', request().signal)).toBe('x');
    expect(
      // eslint-disable-next-line @typescript-eslint/unbound-method
      withHooks({ capabilities: {}, fetch: inner.fetch }, {}).resolve,
    ).toBeUndefined();
  });

  test('changing extraParams invalidates the related cache entries', async () => {
    let params: Record<string, unknown> = { team: 'a' };
    const fetch = vi.fn((r: AdapterRequest) =>
      Promise.resolve({ items: [String(r.extraParams?.['team'])] }),
    );
    const adapter: DataAdapter<string> = { capabilities: {}, fetch };
    const source = new AsyncSource<string>({
      debounceMs: 0,
      cache: true,
      cacheKey: cacheKeyWith(() => params),
      dataSource: adapterDataSource(adapter, () => ({ extraParams: params })),
    });
    source.input('q');
    await new Promise((r) => setTimeout(r, 0));
    source.input('Q');
    await new Promise((r) => setTimeout(r, 0));
    expect(fetch).toHaveBeenCalledTimes(1);
    params = { team: 'b' };
    source.input('q');
    await new Promise((r) => setTimeout(r, 0));
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(source.results).toEqual(['b']);
    const key = cacheKeyWith(() => ({ b: 1, a: { y: 1, x: 2 } }));
    expect(key(' Q ', {} as FetchContext)).toBe('q|{"a":{"x":2,"y":1},"b":1}');
  });
});

describe('A02-F23 refresh and change detection', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const settle = () => vi.advanceTimersByTimeAsync(0);

  test('dataChange fires once per detected change, by reference by default', () => {
    const onDataChange = vi.fn();
    const a = [1];
    const watcher = new DataWatcher<number>(a, { onDataChange });
    expect(watcher.set(a)).toBe(false);
    expect(watcher.set([1])).toBe(true);
    expect(onDataChange).toHaveBeenCalledTimes(1);
    expect(watcher.items).toEqual([1]);
  });

  test('shallow detection ignores equal content in a new array', () => {
    const onDataChange = vi.fn();
    const item = { id: 1 };
    const watcher = new DataWatcher([item], {
      changeDetection: 'shallow',
      onDataChange,
    });
    expect(watcher.set([item])).toBe(false);
    expect(watcher.set([{ id: 1 }])).toBe(true);
    expect(onDataChange).toHaveBeenCalledTimes(1);
  });

  test('manual mode only updates on refresh()', () => {
    const onDataChange = vi.fn();
    const watcher = new DataWatcher<number>([1], {
      changeDetection: 'manual',
      onDataChange,
    });
    expect(watcher.set([2])).toBe(false);
    expect(watcher.items).toEqual([1]);
    expect(watcher.refresh()).toBe(true);
    expect(watcher.items).toEqual([2]);
    expect(watcher.refresh()).toBe(false);
    expect(onDataChange).toHaveBeenCalledTimes(1);
  });

  test('refresh() refetches the typed query, bypasses the cache and keeps the selection by trackBy', async () => {
    let version = 1;
    const dataSource = vi.fn((ctx: FetchContext) =>
      Promise.resolve([{ id: 2, name: `${ctx.query} v${version}` }]),
    );
    const changes: unknown[] = [];
    const source = new AsyncSource<{ id: number; name: string }>({
      debounceMs: 0,
      cache: true,
      dataSource,
      onDataChange: (items) => changes.push(items.length),
    });
    source.input('ann');
    await settle();
    const model = new OptionModel(source.results, {
      textField: 'name',
      valuePrimitive: false,
      trackBy: 'id',
    });
    const selected = { id: 2, name: 'old label' };
    version = 2;
    source.refresh();
    await settle();
    model.update(source.results);
    expect(dataSource).toHaveBeenCalledTimes(2);
    expect(dataSource).toHaveBeenLastCalledWith(
      expect.objectContaining({ query: 'ann' }),
    );
    expect(model.find(selected)?.label).toBe('ann v2');
    expect(changes).toEqual([1, 1]);
  });

  test('invalidate() clears the cache without fetching', async () => {
    const dataSource = vi.fn(() => ['x']);
    const source = new AsyncSource<string>({
      debounceMs: 0,
      cache: true,
      dataSource,
    });
    source.input('q');
    await settle();
    source.invalidate();
    expect(dataSource).toHaveBeenCalledTimes(1);
    source.input('q');
    await settle();
    expect(dataSource).toHaveBeenCalledTimes(2);
  });

  test('identical content does not count as a data change', async () => {
    const onDataChange = vi.fn();
    const items = ['a'];
    const source = new AsyncSource<string>({
      debounceMs: 0,
      dataSource: () => items,
      onDataChange,
    });
    source.input('q');
    await settle();
    source.refresh();
    await settle();
    expect(onDataChange).toHaveBeenCalledTimes(1);
  });
});

describe('A02-F24 stable live updates', () => {
  const items = (...ids: number[]) =>
    new OptionModel(
      ids.map((id) => ({ id, n: `n${id}` })),
      { textField: 'n', valuePrimitive: false, trackBy: 'id' },
    );
  const tracker = (m: OptionModel<{ id: number; n: string }>, extra = {}) =>
    new ActiveTracker<{ id: number; n: string }>({
      same: (a, b) => m.sameOption(a, b),
      ...extra,
    });

  test('the active option is followed by identity, not by index', () => {
    const before = items(1, 2, 3);
    const t = tracker(before);
    t.reset(before.options, 1);
    const after = items(9, 1, 2, 3);
    const update = t.update(after.options);
    expect(update).toMatchObject({ index: 2, removed: false });
    expect(t.active?.item.id).toBe(2);
  });

  test('removing the active item activates the next one, or the previous if it was last', () => {
    const removed: number[] = [];
    const before = items(1, 2, 3);
    const t = tracker(before, {
      onActiveRemoved: (o: { item: { id: number } }) => removed.push(o.item.id),
    });
    t.reset(before.options, 1);
    expect(t.update(items(1, 3).options)).toMatchObject({
      index: 1,
      removed: true,
    });
    expect(t.active?.item.id).toBe(3);
    expect(removed).toEqual([2]);
    t.reset(before.options, 2);
    t.update(items(1, 2).options);
    expect(t.active?.item.id).toBe(2);
    t.reset(before.options, 0);
    t.update(items(2, 3).options);
    expect(t.active?.item.id).toBe(2);
  });

  test('removing every item leaves nothing active; no active item stays inactive', () => {
    const before = items(1);
    const t = tracker(before);
    t.reset(before.options, 0);
    expect(t.update([])).toMatchObject({ index: -1, removed: true });
    t.reset(before.options);
    expect(t.update(items(1, 2).options)).toMatchObject({
      index: -1,
      removed: false,
    });
  });

  test('disabling preservation falls back to the index', () => {
    const before = items(1, 2, 3);
    const t = tracker(before, { preserveActiveOnUpdate: false });
    t.reset(before.options, 1);
    t.update(items(9, 1, 2, 3).options);
    expect(t.index).toBe(1);
    expect(t.active?.item.id).toBe(1);
    t.update(items(5).options);
    expect(t.index).toBe(0);
  });

  test('scrollAdjustment keeps the active row where it was, within one row', () => {
    expect(scrollAdjustment(1, 2, 32)).toBe(32);
    expect(scrollAdjustment(3, 1, 32)).toBe(-64);
    expect(scrollAdjustment(-1, 2, 32)).toBe(0);
  });

  test('setActiveIndex ignores out-of-range values', () => {
    const m = items(1, 2);
    const t = tracker(m);
    t.reset(m.options);
    t.setActiveIndex(5);
    expect(t.index).toBe(-1);
    t.setActiveIndex(1);
    expect(t.active?.item.id).toBe(2);
  });
});
