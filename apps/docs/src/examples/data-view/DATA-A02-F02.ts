import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F02',
  title: 'Card grid layout',
  expected:
    'Items flow into the chosen number of columns as cards; equal-height rows stretch cards in a row.',
  controls: [
    choice('columns', 'Columns', '3', ['1', '2', '3', '4']),
    check('equal', 'Equal height rows', true),
  ],
  attributes: (values) => [
    ['layout', 'grid'],
    ['grid-columns', String(values.columns)],
    ...(values.equal === true
      ? ([['equal-height-rows', true]] as const)
      : []),
  ],
  setup(element, _values, log) {
    element.keyField = 'id';
    element.data = products(12);
    element.cardTemplate = (item) => String(item.name) as never;
    element.onItemClick = (item) => log(`Opened ${String(item.name)}`);
  },
});
