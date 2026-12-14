import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A07-F16',
  title: 'Contextual bulk-action bar',
  expected:
    'Selecting items shows a toolbar with the count, the actions, a More menu and Clear. Delete asks for confirmation and Close is disabled with a reason.',
  controls: [
    choice('bulkBarPosition', 'Position', 'top', [
      'top',
      'bottom-floating',
      'replace-header',
    ]),
    choice('overflowAfter', 'Overflow after', '3', ['2', '3', '4']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.selectionMode = 'checkbox';
    element.selectionOptions = {
      bulkBarPosition: values.bulkBarPosition as 'top',
      overflowAfter: Number(values.overflowAfter),
      bulkActions: [
        { id: 'assign', label: 'Assign' },
        {
          id: 'close',
          label: 'Close',
          isEnabled: (keys) =>
            keys.includes(2) ? 'Ticket 3 is already closed' : true,
        },
        { id: 'export', label: 'Export' },
        { id: 'delete', label: 'Delete', destructive: true },
      ],
      onBulkAction: (action, keys) => {
        log(`${action.id}: ${keys.length} tickets`);
      },
    };
    element.data = Array.from({ length: 30 }, (_, id) => ({
      id,
      name: `Ticket ${id + 1}`,
    }));
  },
});
