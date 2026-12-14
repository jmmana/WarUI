import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A04-F02',
  title: 'Multi-field sort orders',
  expected:
    'The sort panel lists numbered levels. Reordering re-sorts immediately, a field is used once, and Add level is disabled at maxSortLevels.',
  controls: [
    check('multi', 'multiSort enabled', true),
    choice('max', 'maxSortLevels', '3', ['1', '2', '3', '4', '5']),
  ],
  attributes: (values) => [
    ['layout', 'list'],
    ...(values.multi === false
      ? []
      : ([['multi-sort', '']] as [string, string][])),
    ['max-sort-levels', String(values.max ?? 3)],
  ],
  setup(element, values) {
    element.multiSort = values.multi !== false;
    element.maxSortLevels = Number(values.max ?? 3);
    element.sortOptions = [
      { field: 'warehouse', label: 'Warehouse' },
      { field: 'stock', label: 'Stock' },
      { field: 'sku', label: 'SKU' },
      { field: 'category', label: 'Category' },
    ];
    element.fieldMap = { title: 'sku', subtitle: 'warehouse' };
    element.sortDescriptors = [
      { field: 'warehouse', direction: 'asc' },
      { field: 'stock', direction: 'desc' },
    ];
    element.data = Array.from({ length: 60 }, (_, id) => ({
      id,
      sku: `SKU-${String(id).padStart(3, '0')}`,
      warehouse: ['North', 'South', 'East'][id % 3],
      category: ['Tools', 'Toys', 'Food', 'Books'][id % 4],
      stock: (id * 13) % 50,
    }));
  },
});
