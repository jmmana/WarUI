import { dataviewExample } from '../../lib/data-view-example.js';
import { check } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F04',
  title: 'Table-like row layout',
  expected:
    'Each item renders as one aligned row of cells with widths from rowColumns; the header row can be toggled.',
  controls: [check('header', 'Show row header', true)],
  attributes: (values) => [
    ['layout', 'table'],
    ...(values.header === true
      ? ([['show-row-header', true]] as const)
      : []),
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.showRowHeader = values.header === true;
    element.rowColumns = [
      { field: 'name', header: 'Product', width: '3fr' },
      { field: 'price', header: 'Price', width: '1fr', align: 'end' },
    ];
    element.data = products(10);
  },
});
