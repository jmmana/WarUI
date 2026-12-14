import { createGraphQLProvider } from '@warlockcode/warui';
import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F17',
  title: 'GraphQL adapter',
  expected:
    'Each interaction sends updated variables. Cursor mode remembers cursors for next and previous; a partial error renders data plus a warning.',
  controls: [
    choice('style', 'Pagination style', 'offset', ['offset', 'cursor']),
    check('partial', 'Inject a partial error'),
  ],
  setup(element, values, log, button) {
    element.keyField = 'id';
    const document = 'query Items($first: Int, $after: String) { items }';
    element.dataProvider = createGraphQLProvider({
      endpoint: '/graphql',
      document,
      paginationStyle: values.style === 'cursor' ? 'cursor' : 'offset',
      selectCursor: (data) => (data as { end: string }).end,
      onVariables: (variables) => log(`variables ${JSON.stringify(variables)}`),
      onWarning: (errors) => log(`Warning: ${errors[0]?.message}`),
      fetch: (_url, init) => {
        const page = Number(JSON.parse(init.body).variables.offset ?? 0);
        return Promise.resolve(
          new Response(
            JSON.stringify({
              data: { items: products(5, page), end: `cursor-${page}` },
              ...(values.partial === true
                ? { errors: [{ message: 'Field "owner" is unavailable' }] }
                : {}),
            }),
          ),
        );
      },
    });
    let pageIndex = 0;
    element.query = { pageIndex, pageSize: 5 };
    button('Next page', () => {
      element.query = { pageIndex: ++pageIndex, pageSize: 5 };
    });
    button('Previous page', () => {
      element.query = {
        pageIndex: (pageIndex = Math.max(0, pageIndex - 1)),
        pageSize: 5,
      };
    });
  },
});
