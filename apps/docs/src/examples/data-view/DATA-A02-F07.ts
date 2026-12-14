import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';
import { products } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A02-F07',
  title: 'Configurable gaps',
  expected:
    'The gap token sets both axes; rowGap and columnGap override it on their axis.',
  controls: [
    choice('gap', 'Gap token', 'md', ['none', 'xs', 'sm', 'md', 'lg', 'xl']),
    choice('columnGap', 'Column gap', 'inherit', ['inherit', '4px', '2rem']),
  ],
  attributes: (values) => [
    ['layout', 'grid'],
    ['gap', String(values.gap ?? 'md')],
    ...(values.columnGap && values.columnGap !== 'inherit'
      ? ([['column-gap', String(values.columnGap)]] as const)
      : []),
  ],
  setup(element, values) {
    element.keyField = 'id';
    element.gap = String(values.gap ?? 'md');
    element.columnGap =
      values.columnGap && values.columnGap !== 'inherit'
        ? String(values.columnGap)
        : undefined;
    element.data = products(12);
  },
});
