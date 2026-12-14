import { createRestProvider } from '@warlockcode/warui';
import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F16',
  title: 'REST adapter',
  expected:
    'The request URL changes with the paging style; the response is read through the configured paths and HTTP errors become the normalized error shape.',
  controls: [
    choice('paging', 'Paging style', 'page', ['page', 'offset']),
    check('failure', 'Mock failure'),
  ],
  setup(element, values, log) {
    element.keyField = 'id';
    const mock = (url: string) => {
      log(`GET ${url}`);
      if (values.failure === true)
        return Promise.resolve(new Response('{}', { status: 503 }));
      return Promise.resolve(
        new Response(
          JSON.stringify({ data: { rows: products(5) }, total: 95 }),
        ),
      );
    };
    element.dataProvider = createRestProvider({
      url: '/api/products',
      paging: values.paging === 'offset' ? 'offset' : 'page',
      itemsPath: 'data.rows',
      totalPath: 'total',
      fetch: mock,
    });
    element.query = { pageIndex: 1, pageSize: 5 };
  },
});
