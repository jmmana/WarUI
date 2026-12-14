import { dataviewExample } from '../../lib/data-view-example.js';
import { createDataBus } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A12-F17',
  title: 'Integration Event Bus',
  expected:
    'createDataBus gives publish, subscribe and request. The view publishes selection, data, count and state topics and handles cmd topics. Handler errors never break the view.',
  controls: [],
  attributes: () => [['layout', 'table']],
  setup(element, _values, log, button) {
    element.keyField = 'id';
    element.rowColumns = [
      { field: 'id', header: 'ID' },
      { field: 'name', header: 'Name' },
    ];
    element.data = Array.from({ length: 10 }, (_, id) => ({
      id,
      name: `Row ${id}`,
    }));
    const bus = createDataBus();
  },
});
