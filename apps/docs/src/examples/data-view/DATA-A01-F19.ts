import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F19',
  title: 'Server-side sort and filter forwarding',
  expected:
    'Each sort or filter change sends one query with a normalized sort array and filter tree; typing is debounced and the page resets to 0.',
  controls: [
    choice('direction', 'Sort direction', 'asc', ['asc', 'desc']),
    choice('text', 'Filter text', '', ['', '1', '2']),
    check('debounce', 'Debounce filter (300 ms)', true),
  ],
  setup(element, values, log, button) {
    element.keyField = 'id';
    element.remoteOperations = { sort: true, filter: true, paging: true };
    element.filterDebounce = values.debounce === true ? 300 : 0;
    element.onQueryChange = (query) => log(JSON.stringify(query));
    element.dataProvider = {
      load: ({ query }) => {
        const sort = query.sort as { direction: string }[] | undefined;
        const rows = products(30);
        return Promise.resolve(
          sort?.[0]?.direction === 'desc' ? rows.reverse() : rows,
        );
      },
    };
    element.sortDescriptors = [
      {
        field: 'name',
        direction: values.direction === 'desc' ? 'desc' : 'asc',
      },
    ];
    if (values.text)
      element.filterExpression = {
        field: 'name',
        operator: 'contains',
        value: String(values.text),
      };
    button('Go to page 3', () => element.goToPage(2));
    button('Filter: Product 2', () => {
      element.filterExpression = {
        field: 'name',
        operator: 'contains',
        value: 'Product 2',
      };
    });
  },
});
