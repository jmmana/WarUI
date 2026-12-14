import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F15',
  title: 'Table row reflow to stacked cards on narrow widths',
  expected:
    'Above the threshold a row table is shown; below it each row becomes a labelled stack and low-priority columns hide first.',
  controls: [choice('strategy', 'Strategy', 'stack', ['stack', 'scroll'])],
  attributes: (values) => [
    ['layout', 'table'],
    ['table-reflow', String(values.strategy ?? 'stack')],
    ['reflow-below', '640'],
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.tableReflow = (values.strategy ?? 'stack') as 'stack' | 'scroll';
    element.reflowBelow = 640;
    element.rowColumns = [
      { field: 'name', header: 'Product', priority: 1 },
      { field: 'price', header: 'Price', align: 'end', priority: 2 },
      { field: 'id', header: 'Id', hideBelow: 500, priority: 3 },
    ];
    element.data = products(10);
  },
});
