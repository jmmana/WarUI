import { dataviewExample } from '../../lib/data-view-example.js';
import { createDataBus } from '@warlockcode/warui';

export default dataviewExample({
  id: 'DATA-A12-F20',
  title: 'External Detail Panel Sync',
  expected:
    'view:activeItem follows focus or selection with a debounce. cmd:navigate moves to next, previous or a key.',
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
