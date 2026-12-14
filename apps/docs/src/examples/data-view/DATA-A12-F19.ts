import { dataviewExample } from '../../lib/data-view-example.js';
import { createDataBus } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A12-F19',
  title: 'Linked Chart Panel (Cross-Filtering)',
  expected:
    'view:aggregates publishes grouped measures. cmd:setFilter with an origin filters the view, cmd:clearFilter removes it.',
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
