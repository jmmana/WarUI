import { check, choice } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';
import { buildRestUrl, createRestAdapter } from '@warlockcode/warui';

export default datalistExample({
  id: 'DATA-A01-F16',
  title: 'REST adapter',
  expected:
    'The constructed URL is shown live. Changing the paging style alters the query params. A wrong response mapping produces an error naming the missing path.',
  controls: [
    choice('paging', 'Paging style', 'offset', ['offset', 'page']),
    check('auth', 'Send auth header', false),
    check('broken', 'Break the mapping', false),
  ],
  setup(list, values, log, button) {
    const rows = Array.from({ length: 100 }, (_, id) => ({
      id,
      name: `User ${id + 1}`,
    }));
    const config = {
      url: '/api/users?active=1',
      paramMap: values.paging === 'page' ? { page: 'page', size: 'size' } : {},
      responseMap: {
        items: values.broken ? 'data.rows' : 'data',
        total: 'meta.total',
      },
      headers: (values.auth ? { authorization: 'Bearer demo' } : {}) as Record<
        string,
        string
      >,
      // In-page mock server: no network access is needed.
      fetchImpl: ((input: string) => {
        const params = new URL(input, 'http://mock.local').searchParams;
        const size = Number(params.get('limit') ?? params.get('size'));
        const start = params.has('page')
          ? (Number(params.get('page')) - 1) * size
          : Number(params.get('offset'));
        return Promise.resolve(
          new Response(
            JSON.stringify({
              data: rows.slice(start, start + size),
              meta: { total: rows.length },
            }),
          ),
        );
      }) as unknown as typeof fetch,
    };
    list.itemKey = 'id';
    list.textField = 'name';
    list.count = 10;
    list.dataProvider = createRestAdapter(config);
    list.addEventListener('dataError', (event) =>
      log(`Error: ${((event as CustomEvent).detail.error as Error).message}`),
    );
    list.addEventListener('dataRequest', (event) =>
      log(`GET ${buildRestUrl(config, (event as CustomEvent).detail.request)}`),
    );
    button('Next page', () => {
      list.start += list.count;
    });
  },
});
