import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F20',
  title: '100k+ performance stress harness',
  expected:
    'The DOM node count stays constant as the dataset grows, transactions update rows by key, sorting a million rows does not hold the page, and the local HUD makes no network requests.',
  controls: [choice('size', 'Rows', '100000', ['10000', '100000', '1000000']), choice('sort', 'Sort by name', 'none', ['none', 'asc', 'desc'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.virtualization = { enabled: true, itemHeight: 32, overscan: 5 };
    element.data = Array.from({ length: Number(values.size) }, (_, id) => ({
      id,
      name: `Row ${id + 1}`,
    }));
    element.sortDescriptors =
      values.sort === 'none' ? [] : [{ field: 'name', direction: values.sort as 'asc' | 'desc' }];
    queueMicrotask(() => {
      element.applyTransaction({
        update: [{ id: 0, name: 'Row 1 (updated)' }],
      });
    });
  },
});
