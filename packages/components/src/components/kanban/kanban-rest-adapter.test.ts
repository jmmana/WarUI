/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/unbound-method */
import { expect, it, vi } from 'vitest';
import { createRestAdapter } from './rest-adapter.js';

const context = { signal: new AbortController().signal };
const answer = (body: unknown, status = 200): Response =>
  new Response(body === undefined ? null : JSON.stringify(body), { status });

it('KANB-A15-F12 makes no request until called and encodes the URL', async () => {
  const fetchImpl = vi.fn(async () => answer([{ id: 'a', title: 'A' }]));
  const adapter = createRestAdapter({
    baseUrl: '/api',
    endpoints: { items: '/columns/:columnId/cards' },
    getHeaders: () => ({ authorization: 'Bearer x' }),
    fetchImpl,
  });
  expect(fetchImpl).not.toHaveBeenCalled();
  expect(adapter.createItem).toBeUndefined();
  await adapter.loadItems!(
    { columnId: 'in progress/2', page: 3 },
    context,
  );
  const [url, init] = fetchImpl.mock.calls[0] as unknown as [
    string,
    RequestInit,
  ];
  expect(url).toBe('/api/columns/in%20progress%2F2/cards?page=3');
  expect(init.method).toBe('GET');
  expect(init.signal).toBe(context.signal);
  expect(new Headers(init.headers).get('authorization')).toBe('Bearer x');
});

it('KANB-A15-F12 sends changes through the transforms and reads an envelope', async () => {
  const fetchImpl = vi.fn(async () => answer({ data: [{ id: 'a' }] }));
  const plain = createRestAdapter({ endpoints: { columns: '/c' }, fetchImpl });
  await expect(plain.loadColumns!(context)).rejects.toThrow(
    'transformResponse',
  );
  const adapter = createRestAdapter({
    endpoints: { columns: '/c', update: 'PATCH /cards/:id' },
    transformRequest: (card) => ({ card }),
    transformResponse: (body) => (body as { data: unknown }).data,
    fetchImpl,
  });
  await expect(adapter.loadColumns!(context)).resolves.toEqual([{ id: 'a' }]);
  await adapter.updateItem!({ id: 'a', title: 'New' }, context);
  const [url, init] = fetchImpl.mock.calls.at(-1) as unknown as [
    string,
    RequestInit,
  ];
  expect([url, init.method, init.body]).toEqual([
    '/cards/a',
    'PATCH',
    '{"card":{"id":"a","title":"New"}}',
  ]);
});

it('KANB-A15-F12 rejects a failed status with status and retryable', async () => {
  const adapter = createRestAdapter({
    endpoints: { delete: '/cards/:id' },
    fetchImpl: async () => answer({ message: 'Busy' }, 503),
  });
  await expect(adapter.deleteItem!('a', context)).rejects.toMatchObject({
    message: 'Busy',
    status: 503,
    retryable: true,
  });
});
